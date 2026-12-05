import test from 'node:test';
import assert from 'node:assert/strict';
import type { Bill } from '../../types/bill.ts';
import {
  decodeBillFromShareHash,
  encodeBillToShareHash,
} from '../shareCodec.ts';
import { calculateBillSplit } from '../splitCalculator.ts';
import { formatBillForWhatsApp } from '../whatsappFormatter.ts';

const sampleBill: Bill = {
  id: 'b-share',
  title: 'Ngopi Sore ☕',
  date: '2026-12-05',
  payerId: 'p1',
  paymentNote: 'GoPay 08123456789',
  mode: 'itemized',
  equalTotalAmount: 0,
  equalParticipantIds: ['p1', 'p2'],
  participants: [
    { id: 'p1', name: 'Raka', isPaid: true },
    { id: 'p2', name: 'Nadia', isPaid: false },
  ],
  items: [
    {
      id: 'i1',
      name: 'Kopi Susu Gula Aren',
      unitPrice: 24_000,
      quantity: 2,
      assignedTo: ['p1', 'p2'],
    },
  ],
  tax: { type: 'percent', value: 10 },
  serviceCharge: { type: 'percent', value: 0 },
  extraFee: 0,
  discount: { type: 'amount', value: 5_000 },
  updatedAt: '2026-12-05T15:00:00.000Z',
};

test('encodeBillToShareHash & decodeBillFromShareHash round-trip UTF-8 safely', () => {
  const hash = encodeBillToShareHash(sampleBill);
  assert.ok(hash.startsWith('#bill='));
  const decoded = decodeBillFromShareHash(hash);
  assert.ok(decoded !== null);
  assert.equal(decoded.title, sampleBill.title);
  assert.equal(decoded.items[0].unitPrice, 24_000);
});

test('decodeBillFromShareHash returns null gracefully on corrupted payloads', () => {
  assert.equal(decodeBillFromShareHash(''), null);
  assert.equal(decodeBillFromShareHash('#bill=%%%invalid%%%'), null);
  assert.equal(decodeBillFromShareHash('#other=123'), null);
  assert.equal(decodeBillFromShareHash('?bill=notvalidbase64!'), null);
});

test('formatBillForWhatsApp generates readable Indonesian summary', () => {
  const calc = calculateBillSplit(sampleBill);
  const text = formatBillForWhatsApp(sampleBill, calc);
  assert.match(text, /\*Ngopi Sore/);
  assert.match(text, /Raka.*\(Payer\)/);
  assert.match(text, /Nadia.*\[Belum\]/);
  assert.match(text, /GoPay 08123456789/);
});
