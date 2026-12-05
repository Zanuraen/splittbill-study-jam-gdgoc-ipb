import type { Bill } from '../../types/bill.ts';
import { Card, CardHeader } from '../ui/Card.tsx';
import { ReceiptIcon } from '../ui/Icons.tsx';
import { TextField } from '../ui/Input.tsx';

interface BillHeaderFormProps {
  bill: Bill;
  readOnly: boolean;
  onUpdate: (updater: (prev: Bill) => Bill) => void;
}

export function BillHeaderForm({
  bill,
  readOnly,
  onUpdate,
}: BillHeaderFormProps) {
  return (
    <Card>
      <CardHeader
        icon={<ReceiptIcon className="h-5 w-5" />}
        title="Informasi Tagihan"
        subtitle="Nama acara, tanggal struk, dan info tujuan transfer"
      />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          id="bill-title"
          label="Judul Acara"
          value={bill.title}
          disabled={readOnly}
          placeholder="Mis. Makan Malam Ramen"
          onChange={(e) =>
            onUpdate((prev) => ({ ...prev, title: e.target.value }))
          }
        />
        <TextField
          id="bill-date"
          label="Tanggal"
          type="date"
          value={bill.date}
          disabled={readOnly}
          onChange={(e) =>
            onUpdate((prev) => ({ ...prev, date: e.target.value }))
          }
        />
        <div className="sm:col-span-2">
          <TextField
            id="bill-payment-note"
            label="Info Rekening / E-Wallet Payer (Opsional)"
            value={bill.paymentNote}
            disabled={readOnly}
            placeholder="Mis. BCA 1234567890 a.n. Budi / GoPay 0812xxx"
            hint="Ditampilkan di ringkasan tagihan dan pesan WhatsApp."
            onChange={(e) =>
              onUpdate((prev) => ({ ...prev, paymentNote: e.target.value }))
            }
          />
        </div>
      </div>
    </Card>
  );
}
