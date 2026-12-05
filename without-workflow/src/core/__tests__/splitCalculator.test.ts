import test from 'node:test';
import assert from 'node:assert/strict';
import type { Bill } from '../../types/bill.ts';
import {
  allocateIntegerLargestRemainder,
  calculateBillSplit,
} from '../splitCalculator.ts';

function makeBaseBill(overrides: Partial<Bill> = {}): Bill {
  return {
    id: 'bill-1',
    title: 'Makan Bareng',
    date: '2026-12-05',
    payerId: 'p1',
    paymentNote: 'BCA 1234567890 a.n. Budi',
    mode: 'itemized',
    equalTotalAmount: 0,
    equalParticipantIds: ['p1', 'p2', 'p3'],
    participants: [
      { id: 'p1', name: 'Budi', isPaid: true },
      { id: 'p2', name: 'Sari', isPaid: false },
      { id: 'p3', name: 'Andi', isPaid: false },
    ],
    items: [],
    tax: { type: 'percent', value: 0 },
    serviceCharge: { type: 'percent', value: 0 },
    extraFee: 0,
    discount: { type: 'amount', value: 0 },
    updatedAt: '2026-12-05T12:00:00.000Z',
    ...overrides,
  };
}

test('Rp 100.000 divided evenly by 3 gives 33.334, 33.333, 33.333 with non-payer tie-breaker', () => {
  const bill = makeBaseBill({
    mode: 'equal',
    equalTotalAmount: 100_000,
    equalParticipantIds: ['p1', 'p2', 'p3'],
  });

  const calc = calculateBillSplit(bill);
  assert.equal(calc.grandTotal, 100_000);
  const sum = calc.breakdowns.reduce((acc, b) => acc + b.finalShare, 0);
  assert.equal(sum, calc.grandTotal);

  // p1 is payer, so p2 (first non-payer) gets the +1 remainder
  assert.equal(calc.breakdowns[0].finalShare, 33_333);
  assert.equal(calc.breakdowns[1].finalShare, 33_334);
  assert.equal(calc.breakdowns[2].finalShare, 33_333);
});

test('Shared item among 2 of 5 participants splits proportionally with tax, service, extraFee, and discount', () => {
  const bill = makeBaseBill({
    payerId: 'p1',
    participants: [
      { id: 'p1', name: 'Budi', isPaid: true },
      { id: 'p2', name: 'Sari', isPaid: false },
      { id: 'p3', name: 'Andi', isPaid: false },
      { id: 'p4', name: 'Dina', isPaid: false },
      { id: 'p5', name: 'Eko', isPaid: false },
    ],
    items: [
      {
        id: 'i1',
        name: 'Ayam Bakar',
        unitPrice: 45_000,
        quantity: 1,
        assignedTo: ['p1'],
      },
      {
        id: 'i2',
        name: 'Pizza Sharing',
        unitPrice: 100_001,
        quantity: 1,
        assignedTo: ['p2', 'p3'],
      },
      {
        id: 'i3',
        name: 'Es Teh',
        unitPrice: 8_000,
        quantity: 2,
        assignedTo: ['p4', 'p5'],
      },
    ],
    tax: { type: 'percent', value: 10 },
    serviceCharge: { type: 'percent', value: 5 },
    extraFee: 12_000,
    discount: { type: 'percent', value: 15 },
  });

  const calc = calculateBillSplit(bill);
  const sum = calc.breakdowns.reduce((acc, b) => acc + b.finalShare, 0);
  assert.equal(sum, calc.grandTotal);
  assert.equal(calc.subtotal, 161_001);
  assert.equal(calc.taxAmount, 16_100);
  assert.equal(calc.serviceChargeAmount, 8_050);
  assert.equal(calc.extraFeeAmount, 12_000);
  assert.equal(calc.discountAmount, 24_150);
  assert.equal(calc.grandTotal, 161_001 + 16_100 + 8_050 + 12_000 - 24_150);
});

test('Rp 0 bill produces all zero shares and invariant holds', () => {
  const bill = makeBaseBill({
    items: [
      {
        id: 'i1',
        name: 'Air Putih',
        unitPrice: 0,
        quantity: 2,
        assignedTo: ['p1', 'p2'],
      },
    ],
  });

  const calc = calculateBillSplit(bill);
  assert.equal(calc.grandTotal, 0);
  assert.deepEqual(
    calc.breakdowns.map((b) => b.finalShare),
    [0, 0, 0],
  );
});

test('Unassigned items are flagged and excluded from assignedSubtotal while invariant holds', () => {
  const bill = makeBaseBill({
    items: [
      {
        id: 'i1',
        name: 'Nasi Goreng',
        unitPrice: 30_000,
        quantity: 1,
        assignedTo: ['p1', 'p2'],
      },
      {
        id: 'i2',
        name: 'Kerupuk Misterius',
        unitPrice: 5_000,
        quantity: 1,
        assignedTo: [],
      },
    ],
  });

  const calc = calculateBillSplit(bill);
  assert.equal(calc.assignedSubtotal, 30_000);
  assert.equal(calc.unassignedSubtotal, 5_000);
  assert.deepEqual(calc.unassignedItemIds, ['i2']);
  assert.ok(calc.warnings.some((w) => w.code === 'UNASSIGNED_ITEMS'));
  const sum = calc.breakdowns.reduce((acc, b) => acc + b.finalShare, 0);
  assert.equal(sum, calc.grandTotal);
});

test('Discount exceeding grossTotal is capped at grossTotal and emits warning', () => {
  const bill = makeBaseBill({
    mode: 'equal',
    equalTotalAmount: 50_000,
    equalParticipantIds: ['p1', 'p2'],
    tax: { type: 'amount', value: 5_000 },
    discount: { type: 'amount', value: 100_000 },
  });

  const calc = calculateBillSplit(bill);
  assert.equal(calc.grossTotal, 55_000);
  assert.equal(calc.discountAmount, 55_000);
  assert.equal(calc.isDiscountCapped, true);
  assert.equal(calc.grandTotal, 0);
  assert.ok(calc.warnings.some((w) => w.code === 'DISCOUNT_CAPPED'));
  const sum = calc.breakdowns.reduce((acc, b) => acc + b.finalShare, 0);
  assert.equal(sum, 0);
});

test('Equal mode with no active participants emits NO_EQUAL_PARTICIPANTS warning', () => {
  const bill = makeBaseBill({
    mode: 'equal',
    equalTotalAmount: 100_000,
    equalParticipantIds: [],
  });

  const calc = calculateBillSplit(bill);
  assert.ok(calc.warnings.some((w) => w.code === 'NO_EQUAL_PARTICIPANTS'));
  assert.equal(calc.grandTotal, 0);
  assert.deepEqual(
    calc.breakdowns.map((b) => b.finalShare),
    [0, 0, 0],
  );
});

test('allocateIntegerLargestRemainder preserves exact sum across awkward primes', () => {
  const alloc = allocateIntegerLargestRemainder([10, 20, 30, 40, 50, 60, 70], 100_003);
  assert.equal(
    alloc.reduce((a, b) => a + b, 0),
    100_003,
  );
});
