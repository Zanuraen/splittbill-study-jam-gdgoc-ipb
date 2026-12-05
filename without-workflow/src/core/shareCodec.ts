import type {
  Bill,
  BillItem,
  FeeConfig,
  FeeInputType,
  Participant,
  SplitMode,
} from '../types/bill.ts';
import { sanitizeNonNegativeInt, sanitizePercent, sanitizeQuantity } from './currency.ts';

const SHARE_HASH_PREFIX = 'bill=';
const MAX_ENCODED_LENGTH = 32_768;

function encodeBytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64UrlToBytes(input: string): Uint8Array {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeFeeConfig(raw: unknown, maxPercent: number = 1000): FeeConfig {
  if (!isRecord(raw)) {
    return { type: 'percent', value: 0 };
  }
  const type: FeeInputType = raw.type === 'amount' ? 'amount' : 'percent';
  const rawVal = typeof raw.value === 'number' ? raw.value : 0;
  return {
    type,
    value:
      type === 'percent'
        ? sanitizePercent(rawVal, maxPercent)
        : sanitizeNonNegativeInt(rawVal),
  };
}

function sanitizeParticipants(raw: unknown): Participant[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: Participant[] = [];
  const seenIds = new Set<string>();
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : '';
    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    if (!id || !name || seenIds.has(id)) continue;
    seenIds.add(id);
    result.push({
      id,
      name,
      isPaid: Boolean(entry.isPaid),
    });
  }
  return result;
}

function sanitizeItems(raw: unknown, validParticipantIds: Set<string>): BillItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: BillItem[] = [];
  const seenIds = new Set<string>();
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const id = typeof entry.id === 'string' && entry.id.trim() ? entry.id.trim() : '';
    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);
    const assignedTo = Array.isArray(entry.assignedTo)
      ? Array.from(
          new Set(
            entry.assignedTo.filter(
              (pid): pid is string =>
                typeof pid === 'string' && validParticipantIds.has(pid),
            ),
          ),
        )
      : [];
    result.push({
      id,
      name: name || 'Item',
      unitPrice: sanitizeNonNegativeInt(entry.unitPrice),
      quantity: sanitizeQuantity(entry.quantity),
      assignedTo,
    });
  }
  return result;
}

/**
 * Validates and repairs an unknown decoded payload into a safe Bill object.
 * Returns null if the payload is fundamentally malformed.
 */
export function validateAndSanitizeBill(raw: unknown): Bill | null {
  if (!isRecord(raw)) {
    return null;
  }

  const participants = sanitizeParticipants(raw.participants);
  if (participants.length === 0) {
    return null;
  }

  const validIds = new Set(participants.map((p) => p.id));
  const mode: SplitMode = raw.mode === 'equal' ? 'equal' : 'itemized';
  const payerId =
    typeof raw.payerId === 'string' && validIds.has(raw.payerId)
      ? raw.payerId
      : participants[0].id;

  const equalParticipantIds = Array.isArray(raw.equalParticipantIds)
    ? Array.from(
        new Set(
          raw.equalParticipantIds.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id),
          ),
        ),
      )
    : participants.map((p) => p.id);

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : 'shared-bill',
    title:
      typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : 'Patungan Tagihan',
    date: typeof raw.date === 'string' ? raw.date : '',
    payerId,
    paymentNote: typeof raw.paymentNote === 'string' ? raw.paymentNote : '',
    mode,
    equalTotalAmount: sanitizeNonNegativeInt(raw.equalTotalAmount),
    equalParticipantIds,
    participants,
    items: sanitizeItems(raw.items, validIds),
    tax: sanitizeFeeConfig(raw.tax),
    serviceCharge: sanitizeFeeConfig(raw.serviceCharge),
    extraFee: sanitizeNonNegativeInt(raw.extraFee),
    discount: sanitizeFeeConfig(raw.discount, 100),
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

/**
 * Encodes a Bill into a URL hash fragment (`#bill=<base64url>`).
 */
export function encodeBillToShareHash(bill: Bill): string {
  const json = JSON.stringify(bill);
  const bytes = new TextEncoder().encode(json);
  const encoded = encodeBytesToBase64Url(bytes);
  return `#${SHARE_HASH_PREFIX}${encoded}`;
}

/**
 * Extracts and decodes a Bill snapshot from a URL hash or query string.
 * Returns null gracefully if absent or corrupted.
 */
export function decodeBillFromShareHash(hashOrQuery: string): Bill | null {
  try {
    const trimmed = hashOrQuery.trim();
    if (!trimmed) {
      return null;
    }

    const stripped = trimmed.startsWith('#') || trimmed.startsWith('?')
      ? trimmed.slice(1)
      : trimmed;

    let payload = '';
    if (stripped.startsWith(SHARE_HASH_PREFIX)) {
      payload = stripped.slice(SHARE_HASH_PREFIX.length);
    } else {
      const params = new URLSearchParams(stripped);
      payload = params.get('bill') ?? '';
    }

    if (!payload || payload.length > MAX_ENCODED_LENGTH) {
      return null;
    }

    const bytes = decodeBase64UrlToBytes(payload);
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed: unknown = JSON.parse(json);
    return validateAndSanitizeBill(parsed);
  } catch {
    return null;
  }
}
