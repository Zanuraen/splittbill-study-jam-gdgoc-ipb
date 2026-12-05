const MAX_SAFE_IDR = 1_000_000_000_000;

/**
 * Sanitizes an arbitrary numeric input into a non-negative integer Rupiah value.
 */
export function sanitizeNonNegativeInt(
  value: unknown,
  max: number = MAX_SAFE_IDR,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.min(max, Math.floor(value));
}

/**
 * Sanitizes a positive integer quantity (minimum 1).
 */
export function sanitizeQuantity(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 1) {
    return 1;
  }
  return Math.min(9999, Math.floor(value));
}

/**
 * Sanitizes a percentage value (clamped to [0, max], rounded to 2 decimal places).
 */
export function sanitizePercent(value: unknown, max: number = 1000): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  const clamped = Math.min(max, value);
  return Math.round(clamped * 100) / 100;
}

/**
 * Formats an integer Rupiah amount without decimals (e.g. "Rp 25.000").
 */
export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const abs = Math.abs(safe);
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return safe < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Parses a user-entered string containing Rupiah formatting into a non-negative integer.
 */
export function parseIDRInput(raw: string): number {
  const digitsOnly = raw.replace(/[^\d]/g, '');
  if (!digitsOnly) {
    return 0;
  }
  const parsed = Number.parseInt(digitsOnly, 10);
  return sanitizeNonNegativeInt(parsed);
}

/**
 * Parses a decimal/percentage text input safely.
 */
export function parsePercentInput(raw: string, max: number = 1000): number {
  const normalized = raw.replace(',', '.').replace(/[^\d.]/g, '');
  if (!normalized) {
    return 0;
  }
  const parsed = Number.parseFloat(normalized);
  return sanitizePercent(parsed, max);
}
