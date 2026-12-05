import { formatIDR } from '../../core/currency.ts';
import { encodeBillToShareHash } from '../../core/shareCodec.ts';
import { formatBillForWhatsApp } from '../../core/whatsappFormatter.ts';
import { useClipboard } from '../../hooks/useClipboard.ts';
import type { Bill, BillCalculation } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import {
  AlertIcon,
  CheckIcon,
  CopyIcon,
  ReceiptIcon,
  ShareIcon,
} from '../ui/Icons.tsx';
import { ParticipantShareCard } from './ParticipantShareCard.tsx';

interface SummaryPanelProps {
  bill: Bill;
  calculation: BillCalculation;
  readOnly: boolean;
  onTogglePaid: (participantId: string) => void;
}

export function SummaryPanel({
  bill,
  calculation,
  readOnly,
  onTogglePaid,
}: SummaryPanelProps) {
  const { copiedKey, copyText } = useClipboard();
  const payer = bill.participants.find((p) => p.id === bill.payerId);

  const handleCopyWhatsApp = () => {
    const text = formatBillForWhatsApp(bill, calculation);
    void copyText('wa', text);
  };

  const handleCopyShareLink = () => {
    const hash = encodeBillToShareHash(bill);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    void copyText('link', shareUrl);
  };

  return (
    <Card className="shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ReceiptIcon className="h-4 w-4 text-[var(--accent-primary)]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Ringkasan Struk
            </span>
          </div>
          <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[var(--ink-primary)]">
            {bill.title.trim() || 'Patungan Tagihan'}
          </h2>
          {bill.date && (
            <p className="text-xs text-[var(--ink-secondary)]">{bill.date}</p>
          )}
        </div>
        <Badge tone={bill.mode === 'itemized' ? 'accent' : 'neutral'}>
          {bill.mode === 'itemized' ? 'Per Item' : 'Bagi Rata'}
        </Badge>
      </div>

      {calculation.warnings.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {calculation.warnings.map((w) => (
            <li
              key={w.code}
              className="flex items-start gap-2 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2 text-xs font-medium text-[var(--warn-fg)]"
            >
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{w.message}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-1.5 rounded-xl bg-[var(--bg-canvas)]/70 p-3.5 text-sm">
        <div className="flex justify-between text-[var(--ink-secondary)]">
          <span>Subtotal</span>
          <span className="tabular-nums font-medium text-[var(--ink-primary)]">
            {formatIDR(calculation.subtotal)}
          </span>
        </div>
        {calculation.taxAmount > 0 && (
          <div className="flex justify-between text-[var(--ink-secondary)]">
            <span>Pajak</span>
            <span className="tabular-nums">
              {formatIDR(calculation.taxAmount)}
            </span>
          </div>
        )}
        {calculation.serviceChargeAmount > 0 && (
          <div className="flex justify-between text-[var(--ink-secondary)]">
            <span>Service Charge</span>
            <span className="tabular-nums">
              {formatIDR(calculation.serviceChargeAmount)}
            </span>
          </div>
        )}
        {calculation.extraFeeAmount > 0 && (
          <div className="flex justify-between text-[var(--ink-secondary)]">
            <span>Biaya Lain / Ongkir</span>
            <span className="tabular-nums">
              {formatIDR(calculation.extraFeeAmount)}
            </span>
          </div>
        )}
        {calculation.discountAmount > 0 && (
          <div className="flex justify-between text-[var(--paid-fg)]">
            <span>Diskon</span>
            <span className="tabular-nums font-medium">
              -{formatIDR(calculation.discountAmount)}
            </span>
          </div>
        )}

        <div className="receipt-divider my-2 pt-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-extrabold text-[var(--ink-primary)]">
              Grand Total
            </span>
            <span className="tabular-nums text-2xl font-extrabold text-[var(--accent-primary)]">
              {formatIDR(calculation.grandTotal)}
            </span>
          </div>
        </div>
      </div>

      {payer && (
        <div className="mt-3 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3 text-xs">
          <p className="font-bold text-[var(--ink-primary)]">
            Sudah dibayar oleh {payer.name}
          </p>
          <p className="mt-0.5 text-[var(--ink-secondary)]">
            Menalangi{' '}
            <strong className="tabular-nums text-[var(--ink-primary)]">
              {formatIDR(calculation.payerTotalOwedByOthers)}
            </strong>{' '}
            dari teman • Belum lunas:{' '}
            <strong className="tabular-nums text-[var(--accent-primary)]">
              {formatIDR(calculation.payerRemainingToCollect)}
            </strong>
          </p>
          {bill.paymentNote.trim() && (
            <p className="mt-1.5 rounded-lg bg-[var(--bg-surface)] px-2.5 py-1.5 font-medium text-[var(--ink-primary)]">
              Transfer ke: {bill.paymentNote.trim()}
            </p>
          )}
        </div>
      )}

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Rincian Per Orang
          </h3>
          <span className="text-[11px] text-[var(--ink-muted)]">
            Klik nama untuk detail
          </span>
        </div>
        <div className="space-y-2">
          {calculation.breakdowns.map((breakdown) => (
            <ParticipantShareCard
              key={breakdown.participantId}
              breakdown={breakdown}
              mode={bill.mode}
              payerName={payer?.name ?? 'Payer'}
              readOnly={readOnly}
              onTogglePaid={onTogglePaid}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button variant="primary" onClick={handleCopyWhatsApp}>
          {copiedKey === 'wa' ? (
            <>
              <CheckIcon className="h-4 w-4" />
              <span>Tersalin!</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-4 w-4" />
              <span>Salin WhatsApp</span>
            </>
          )}
        </Button>

        <Button variant="secondary" onClick={handleCopyShareLink}>
          {copiedKey === 'link' ? (
            <>
              <CheckIcon className="h-4 w-4 text-[var(--paid-fg)]" />
              <span>Link Tersalin!</span>
            </>
          ) : (
            <>
              <ShareIcon className="h-4 w-4" />
              <span>Bagikan Link</span>
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}
