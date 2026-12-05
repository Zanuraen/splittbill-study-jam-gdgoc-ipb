import type {
  Bill,
  BillCalculation,
  BillValidationWarning,
  ParticipantBreakdown,
  ParticipantItemDetail,
} from '../types/bill.ts';
import { sanitizeNonNegativeInt, sanitizeQuantity } from './currency.ts';
import {
  allocateIntegerLargestRemainder,
  computeFeeAmount,
} from './largestRemainder.ts';

export { allocateIntegerLargestRemainder, computeFeeAmount };

function collectItemizedSubtotals(
  bill: Bill,
  participantIds: Set<string>,
  exactItemSubtotals: Map<string, number>,
  itemDetailsByParticipant: Map<string, ParticipantItemDetail[]>,
) {
  let assignedSubtotal = 0;
  let unassignedSubtotal = 0;
  const unassignedItemIds: string[] = [];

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

  return { assignedSubtotal, unassignedSubtotal, unassignedItemIds };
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

  if (participants.length > 0 && !participantIds.has(bill.payerId)) {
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

  let assignedSubtotal: number;
  let unassignedSubtotal = 0;
  let unassignedItemIds: string[] = [];

  const equalActiveIds = bill.equalParticipantIds.filter((id) =>
    participantIds.has(id),
  );

  if (bill.mode === 'itemized') {
    const collected = collectItemizedSubtotals(
      bill,
      participantIds,
      exactItemSubtotals,
      itemDetailsByParticipant,
    );
    assignedSubtotal = collected.assignedSubtotal;
    unassignedSubtotal = collected.unassignedSubtotal;
    unassignedItemIds = collected.unassignedItemIds;

    if (unassignedItemIds.length > 0) {
      warnings.push({
        code: 'UNASSIGNED_ITEMS',
        message: `${unassignedItemIds.length} item belum di-assign ke peserta mana pun.`,
      });
    }
  } else {
    assignedSubtotal = sanitizeNonNegativeInt(bill.equalTotalAmount);
    if (equalActiveIds.length === 0 && participants.length > 0) {
      warnings.push({
        code: 'NO_EQUAL_PARTICIPANTS',
        message: 'Pilih minimal 1 peserta yang ikut menanggung tagihan bagi rata.',
      });
    } else if (equalActiveIds.length > 0) {
      const exactEqualBase = assignedSubtotal / equalActiveIds.length;
      for (const pid of equalActiveIds) {
        exactItemSubtotals.set(pid, exactEqualBase);
      }
    }
  }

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
      message:
        'Diskon melebihi total tagihan kotor dan otomatis dibatasi maksimal sebesar tagihan.',
    });
  }

  const activeWeightSum = Array.from(exactItemSubtotals.values()).reduce(
    (acc, val) => acc + val,
    0,
  );
  const equalActiveSet = new Set(equalActiveIds);
  const weights = participants.map((p) => {
    if (activeWeightSum > 0) return exactItemSubtotals.get(p.id) ?? 0;
    if (bill.mode === 'equal' && equalActiveSet.has(p.id)) return 1;
    return 0;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const canFallbackEvenly =
    bill.mode === 'itemized' && participants.length > 0 && grandTotal > 0;
  const effectiveWeights =
    totalWeight > 0
      ? weights
      : canFallbackEvenly
        ? participants.map(() => 1)
        : weights;
  const effectiveWeightSum = effectiveWeights.reduce((acc, w) => acc + w, 0);
  const ratios = effectiveWeights.map((w) =>
    effectiveWeightSum > 0 ? w / effectiveWeightSum : 0,
  );

  const tieBreakerPriority = participants.map((p, idx) =>
    p.id === bill.payerId ? participants.length + idx : idx,
  );

  const exactSubtotals = ratios.map((r) => r * subtotal);
  const exactTaxes = ratios.map((r) => r * taxAmount);
  const exactServices = ratios.map((r) => r * serviceChargeAmount);
  const exactExtras = ratios.map((r) => r * extraFeeAmount);
  const exactDiscounts = ratios.map((r) => r * discountAmount);
  const exactFinals = ratios.map((_, idx) =>
    Math.max(
      0,
      exactSubtotals[idx] +
        exactTaxes[idx] +
        exactServices[idx] +
        exactExtras[idx] -
        exactDiscounts[idx],
    ),
  );

  const allocatedSubtotals = allocateIntegerLargestRemainder(exactSubtotals, subtotal, tieBreakerPriority);
  const allocatedTaxes = allocateIntegerLargestRemainder(exactTaxes, taxAmount, tieBreakerPriority);
  const allocatedServices = allocateIntegerLargestRemainder(exactServices, serviceChargeAmount, tieBreakerPriority);
  const allocatedExtras = allocateIntegerLargestRemainder(exactExtras, extraFeeAmount, tieBreakerPriority);
  const allocatedDiscounts = allocateIntegerLargestRemainder(exactDiscounts, discountAmount, tieBreakerPriority);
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
