import type {
  Bill,
  BillCalculation,
  BillValidationWarning,
  FeeConfig,
  ParticipantBreakdown,
  ParticipantItemDetail,
} from '../types/bill.ts';
import {
  sanitizeNonNegativeInt,
  sanitizePercent,
  sanitizeQuantity,
} from './currency.ts';

/**
 * Computes an integer fee amount from either a percentage of base or a fixed IDR amount.
 */
export function computeFeeAmount(
  base: number,
  config: FeeConfig,
  maxPercent: number = 1000,
): number {
  const safeBase = sanitizeNonNegativeInt(base);
  if (config.type === 'percent') {
    const pct = sanitizePercent(config.value, maxPercent);
    return Math.round((safeBase * pct) / 100);
  }
  return sanitizeNonNegativeInt(config.value);
}

/**
 * Allocates an integer targetTotal across buckets proportionally to exactShares
 * using the Largest Remainder Method (Hamilton method).
 * Guarantees sum(result) === targetTotal whenever exactShares.length > 0.
 */
export function allocateIntegerLargestRemainder(
  exactShares: number[],
  targetTotal: number,
  tieBreakerPriority?: number[],
): number[] {
  const count = exactShares.length;
  if (count === 0) {
    return [];
  }

  const safeTarget = sanitizeNonNegativeInt(targetTotal);
  if (safeTarget === 0) {
    return new Array<number>(count).fill(0);
  }

  const sanitized = exactShares.map((val) =>
    Number.isFinite(val) && val > 0 ? val : 0,
  );
  const sumExact = sanitized.reduce((acc, v) => acc + v, 0);

  // Normalize exact shares to match safeTarget precisely so remainders stay consistent
  const normalized =
    sumExact > 0
      ? sanitized.map((v) => (v / sumExact) * safeTarget)
      : sanitized.map(() => safeTarget / count);

  const floors = normalized.map((v) => Math.floor(v));
  let currentSum = floors.reduce((acc, v) => acc + v, 0);

  const remainders = normalized.map((v, index) => ({
    index,
    remainder: v - floors[index],
    priority: tieBreakerPriority ? tieBreakerPriority[index] : index,
  }));

  if (currentSum < safeTarget) {
    const delta = safeTarget - currentSum;
    const sorted = [...remainders].sort((a, b) => {
      const diff = b.remainder - a.remainder;
      if (Math.abs(diff) > 1e-11) {
        return diff;
      }
      return a.priority - b.priority;
    });
    for (let i = 0; i < delta; i++) {
      floors[sorted[i % count].index] += 1;
    }
  } else if (currentSum > safeTarget) {
    // Guard against extreme floating-point edge cases where floor sum exceeds target
    const excess = currentSum - safeTarget;
    const sorted = [...remainders].sort((a, b) => {
      const diff = a.remainder - b.remainder;
      if (Math.abs(diff) > 1e-11) {
        return diff;
      }
      return b.priority - a.priority;
    });
    let remainingToTrim = excess;
    for (let i = 0; i < sorted.length && remainingToTrim > 0; i++) {
      const idx = sorted[i].index;
      if (floors[idx] > 0) {
        const deduct = Math.min(floors[idx], remainingToTrim);
        floors[idx] -= deduct;
        remainingToTrim -= deduct;
      }
    }
    currentSum = floors.reduce((acc, v) => acc + v, 0);
    if (currentSum !== safeTarget) {
      floors[0] += safeTarget - currentSum;
    }
  }

  return floors;
}

/**
 * Calculates full split-bill breakdown with proportional fees/discounts
 * and Largest Remainder integer rounding so sum(finalShare) === grandTotal.
 */
export function calculateBillSplit(bill: Bill): BillCalculation {
  const participants = bill.participants;
  const participantIds = new Set(participants.map((p) => p.id));
  const warnings: BillValidationWarning[] = [];

  if (participants.length < 2) {
    warnings.push({
      code: 'MIN_PARTICIPANTS',
      message: 'Tambahkan minimal 2 peserta agar tagihan bisa dibagi.',
    });
  }

  const payerExists = participantIds.has(bill.payerId);
  if (participants.length > 0 && !payerExists) {
    warnings.push({
      code: 'MISSING_PAYER',
      message: 'Pilih satu peserta sebagai Pembayar Utama (Payer).',
    });
  }

  const itemDetailsByParticipant = new Map<string, ParticipantItemDetail[]>();
  const exactItemSubtotals = new Map<string, number>();
  for (const p of participants) {
    itemDetailsByParticipant.set(p.id, []);
    exactItemSubtotals.set(p.id, 0);
  }

  let assignedSubtotal = 0;
  let unassignedSubtotal = 0;
  const unassignedItemIds: string[] = [];

  if (bill.mode === 'itemized') {
    for (const item of bill.items) {
      const unitPrice = sanitizeNonNegativeInt(item.unitPrice);
      const quantity = sanitizeQuantity(item.quantity);
      const lineTotal = unitPrice * quantity;
      const validAssignees = Array.from(
        new Set(item.assignedTo.filter((id) => participantIds.has(id))),
      );

      if (validAssignees.length === 0) {
        unassignedItemIds.push(item.id);
        unassignedSubtotal += lineTotal;
        continue;
      }

      assignedSubtotal += lineTotal;
      const exactPerPerson = lineTotal / validAssignees.length;

      for (const pid of validAssignees) {
        exactItemSubtotals.set(
          pid,
          (exactItemSubtotals.get(pid) ?? 0) + exactPerPerson,
        );
        itemDetailsByParticipant.get(pid)?.push({
          itemId: item.id,
          itemName: item.name,
          quantity,
          lineTotal,
          sharedCount: validAssignees.length,
          exactShare: exactPerPerson,
        });
      }
    }

    if (unassignedItemIds.length > 0) {
      warnings.push({
        code: 'UNASSIGNED_ITEMS',
        message: `${unassignedItemIds.length} item belum di-assign ke peserta mana pun.`,
      });
    }
  } else {
    assignedSubtotal = sanitizeNonNegativeInt(bill.equalTotalAmount);
    const activeIds =
      bill.equalParticipantIds.length > 0
        ? bill.equalParticipantIds.filter((id) => participantIds.has(id))
        : participants.map((p) => p.id);

    if (activeIds.length === 0 && participants.length > 0) {
      warnings.push({
        code: 'NO_EQUAL_PARTICIPANTS',
        message: 'Pilih minimal 1 peserta yang ikut menanggung tagihan bagi rata.',
      });
    } else if (activeIds.length > 0) {
      const exactEqualBase = assignedSubtotal / activeIds.length;
      for (const pid of activeIds) {
        exactItemSubtotals.set(pid, exactEqualBase);
      }
    }
  }

  const activeWeightSum = Array.from(exactItemSubtotals.values()).reduce(
    (acc, val) => acc + val,
    0,
  );

  // If itemized subtotal > 0 or equal mode has active participants, subtotal drives fees
  const subtotal = assignedSubtotal;
  const taxAmount = computeFeeAmount(subtotal, bill.tax);
  const serviceChargeAmount = computeFeeAmount(subtotal, bill.serviceCharge);
  const extraFeeAmount = sanitizeNonNegativeInt(bill.extraFee);
  const grossTotal =
    subtotal + taxAmount + serviceChargeAmount + extraFeeAmount;

  const rawDiscountAmount = computeFeeAmount(subtotal, bill.discount, 100);
  const isDiscountCapped = rawDiscountAmount > grossTotal;
  const discountAmount = Math.min(rawDiscountAmount, grossTotal);
  const grandTotal = Math.max(0, grossTotal - discountAmount);

  if (isDiscountCapped) {
    warnings.push({
      code: 'DISCOUNT_CAPPED',
      message: 'Diskon melebihi total tagihan kotor dan otomatis dibatasi maksimal sebesar tagihan.',
    });
  }

  // Deterministic tie-breaker: non-payers first (0..n-1), payer last (n+)
  const tieBreakerPriority = participants.map((p, idx) =>
    p.id === bill.payerId ? participants.length + idx : idx,
  );

  // Determine proportional weights for fees/discounts
  const equalActiveSet = new Set(
    bill.equalParticipantIds.length > 0
      ? bill.equalParticipantIds.filter((id) => participantIds.has(id))
      : participants.map((p) => p.id),
  );

  const weights = participants.map((p) => {
    if (activeWeightSum > 0) {
      return exactItemSubtotals.get(p.id) ?? 0;
    }
    if (bill.mode === 'equal' && equalActiveSet.has(p.id)) {
      return 1;
    }
    return 0;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  // If no one has weight yet (e.g. Rp 0 subtotal, or all items unassigned with extraFee > 0),
  // distribute extra fees evenly across all participants only if grandTotal > 0 and participants exist.
  const effectiveWeights =
    totalWeight > 0
      ? weights
      : participants.length > 0 && grandTotal > 0
        ? participants.map(() => 1)
        : weights;
  const effectiveWeightSum = effectiveWeights.reduce((acc, w) => acc + w, 0);

  const exactSubtotals = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? (w / effectiveWeightSum) * subtotal : 0,
  );
  const exactTaxes = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? (w / effectiveWeightSum) * taxAmount : 0,
  );
  const exactServices = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? (w / effectiveWeightSum) * serviceChargeAmount : 0,
  );
  const exactExtras = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? (w / effectiveWeightSum) * extraFeeAmount : 0,
  );
  const exactDiscounts = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? (w / effectiveWeightSum) * discountAmount : 0,
  );
  const exactFinals = effectiveWeights.map((_, idx) =>
    Math.max(
      0,
      exactSubtotals[idx] +
        exactTaxes[idx] +
        exactServices[idx] +
        exactExtras[idx] -
        exactDiscounts[idx],
    ),
  );

  const allocatedSubtotals = allocateIntegerLargestRemainder(
    exactSubtotals,
    subtotal,
    tieBreakerPriority,
  );
  const allocatedTaxes = allocateIntegerLargestRemainder(
    exactTaxes,
    taxAmount,
    tieBreakerPriority,
  );
  const allocatedServices = allocateIntegerLargestRemainder(
    exactServices,
    serviceChargeAmount,
    tieBreakerPriority,
  );
  const allocatedExtras = allocateIntegerLargestRemainder(
    exactExtras,
    extraFeeAmount,
    tieBreakerPriority,
  );
  const allocatedDiscounts = allocateIntegerLargestRemainder(
    exactDiscounts,
    discountAmount,
    tieBreakerPriority,
  );
  const allocatedFinals = allocateIntegerLargestRemainder(
    exactFinals,
    effectiveWeightSum > 0 ? grandTotal : 0,
    tieBreakerPriority,
  );

  const breakdowns: ParticipantBreakdown[] = participants.map((p, idx) => ({
    participantId: p.id,
    name: p.name,
    isPaid: p.isPaid,
    isPayer: p.id === bill.payerId,
    itemsSubtotal: allocatedSubtotals[idx] ?? 0,
    taxShare: allocatedTaxes[idx] ?? 0,
    serviceShare: allocatedServices[idx] ?? 0,
    extraFeeShare: allocatedExtras[idx] ?? 0,
    discountShare: allocatedDiscounts[idx] ?? 0,
    finalShare: allocatedFinals[idx] ?? 0,
    items: itemDetailsByParticipant.get(p.id) ?? [],
  }));

  const payerTotalOwedByOthers = breakdowns
    .filter((b) => !b.isPayer)
    .reduce((acc, b) => acc + b.finalShare, 0);

  const payerRemainingToCollect = breakdowns
    .filter((b) => !b.isPayer && !b.isPaid)
    .reduce((acc, b) => acc + b.finalShare, 0);

  return {
    assignedSubtotal,
    unassignedSubtotal,
    unassignedItemIds,
    subtotal,
    taxAmount,
    serviceChargeAmount,
    extraFeeAmount,
    grossTotal,
    rawDiscountAmount,
    discountAmount,
    isDiscountCapped,
    grandTotal: effectiveWeightSum > 0 ? grandTotal : 0,
    breakdowns,
    payerTotalOwedByOthers,
    payerRemainingToCollect,
    warnings,
  };
}
