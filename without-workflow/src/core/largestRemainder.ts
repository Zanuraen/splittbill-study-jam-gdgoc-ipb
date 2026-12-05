import type { FeeConfig } from '../types/bill.ts';
import { sanitizeNonNegativeInt, sanitizePercent } from './currency.ts';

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
