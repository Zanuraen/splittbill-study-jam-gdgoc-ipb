import type { Bill, BillCalculation } from '../types/bill.ts';
import { formatIDR } from './currency.ts';

/**
 * Formats a bill and its calculated breakdown into a clean, ready-to-send WhatsApp message.
 */
export function formatBillForWhatsApp(
  bill: Bill,
  calc: BillCalculation,
): string {
  const title = bill.title.trim() || 'Patungan Tagihan';
  const payer = bill.participants.find((p) => p.id === bill.payerId);
  const lines: string[] = [];

  lines.push(`*${title}*`);
  if (bill.date) {
    lines.push(`Tanggal: ${bill.date}`);
  }
  if (payer) {
    lines.push(`Dibayar dulu oleh: *${payer.name}*`);
  }
  lines.push('');

  lines.push('*Ringkasan Struk*');
  lines.push(`Subtotal: ${formatIDR(calc.subtotal)}`);
  if (calc.taxAmount > 0) {
    lines.push(`Pajak: ${formatIDR(calc.taxAmount)}`);
  }
  if (calc.serviceChargeAmount > 0) {
    lines.push(`Service Charge: ${formatIDR(calc.serviceChargeAmount)}`);
  }
  if (calc.extraFeeAmount > 0) {
    lines.push(`Biaya Lain/Ongkir: ${formatIDR(calc.extraFeeAmount)}`);
  }
  if (calc.discountAmount > 0) {
    lines.push(`Diskon: -${formatIDR(calc.discountAmount)}`);
  }
  lines.push(`*Total Tagihan: ${formatIDR(calc.grandTotal)}*`);
  lines.push('');

  lines.push('*Rincian Per Orang*');
  for (const person of calc.breakdowns) {
    if (person.isPayer) {
      lines.push(`- *${person.name}* (Payer): ${formatIDR(person.finalShare)}`);
    } else {
      const status = person.isPaid ? '[Lunas]' : '[Belum]';
      lines.push(
        `- *${person.name}*: ${formatIDR(person.finalShare)} ${status}`,
      );
    }

    if (bill.mode === 'itemized' && person.items.length > 0) {
      for (const item of person.items) {
        const shareNote =
          item.sharedCount > 1 ? ` (patungan ${item.sharedCount} org)` : '';
        lines.push(`  • ${item.itemName} x${item.quantity}${shareNote}`);
      }
    }
  }

  if (payer) {
    lines.push('');
    lines.push(
      `Total transfer ke *${payer.name}*: ${formatIDR(calc.payerTotalOwedByOthers)}`,
    );
    if (bill.paymentNote.trim()) {
      lines.push(`Rekening / E-Wallet: ${bill.paymentNote.trim()}`);
    }
  }

  return lines.join('\n');
}
