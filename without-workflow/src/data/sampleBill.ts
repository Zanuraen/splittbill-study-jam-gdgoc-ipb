import type { Bill } from '../types/bill.ts';

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateId(prefix: string = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createEmptyBill(): Bill {
  const p1 = generateId('p');
  const p2 = generateId('p');
  return {
    id: generateId('bill'),
    title: 'Makan Bareng',
    date: getTodayISO(),
    payerId: p1,
    paymentNote: '',
    mode: 'itemized',
    equalTotalAmount: 0,
    equalParticipantIds: [p1, p2],
    participants: [
      { id: p1, name: 'Kamu (Payer)', isPaid: true },
      { id: p2, name: 'Teman 1', isPaid: false },
    ],
    items: [],
    tax: { type: 'percent', value: 10 },
    serviceCharge: { type: 'percent', value: 0 },
    extraFee: 0,
    discount: { type: 'amount', value: 0 },
    updatedAt: new Date().toISOString(),
  };
}

export function createSampleBill(): Bill {
  const p1 = generateId('p');
  const p2 = generateId('p');
  const p3 = generateId('p');
  const p4 = generateId('p');

  return {
    id: generateId('bill'),
    title: 'Makan Malam Ramen & Kopi',
    date: getTodayISO(),
    payerId: p1,
    paymentNote: 'BCA 8820194421 a.n. Raka / GoPay 0812-9000-1122',
    mode: 'itemized',
    equalTotalAmount: 0,
    equalParticipantIds: [p1, p2, p3, p4],
    participants: [
      { id: p1, name: 'Raka', isPaid: true },
      { id: p2, name: 'Nadia', isPaid: false },
      { id: p3, name: 'Dimas', isPaid: false },
      { id: p4, name: 'Sari', isPaid: true },
    ],
    items: [
      {
        id: generateId('item'),
        name: 'Tori Paitan Ramen',
        unitPrice: 58_000,
        quantity: 1,
        assignedTo: [p1],
      },
      {
        id: generateId('item'),
        name: 'Spicy Miso Ramen',
        unitPrice: 62_000,
        quantity: 2,
        assignedTo: [p2, p3],
      },
      {
        id: generateId('item'),
        name: 'Chicken Katsu Curry',
        unitPrice: 55_000,
        quantity: 1,
        assignedTo: [p4],
      },
      {
        id: generateId('item'),
        name: 'Gyoza Ayam (Sharing)',
        unitPrice: 36_000,
        quantity: 1,
        assignedTo: [p1, p2, p3, p4],
      },
      {
        id: generateId('item'),
        name: 'Ocha Dingin Pitcher',
        unitPrice: 28_000,
        quantity: 1,
        assignedTo: [p2, p4],
      },
    ],
    tax: { type: 'percent', value: 10 },
    serviceCharge: { type: 'percent', value: 5 },
    extraFee: 12_000,
    discount: { type: 'amount', value: 25_000 },
    updatedAt: new Date().toISOString(),
  };
}
