import { useState } from 'react';
import { formatIDR } from '../../core/currency.ts';
import type { ParticipantBreakdown, SplitMode } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { CheckIcon, ChevronDownIcon } from '../ui/Icons.tsx';

interface ParticipantShareCardProps {
  breakdown: ParticipantBreakdown;
  mode: SplitMode;
  payerName: string;
  readOnly: boolean;
  onTogglePaid: (participantId: string) => void;
}

export function ParticipantShareCard({
  breakdown,
  mode,
  payerName,
  readOnly,
  onTogglePaid,
}: ParticipantShareCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border transition-colors ${
        breakdown.isPayer
          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]/40'
          : breakdown.isPaid
            ? 'border-[var(--paid-border)] bg-[var(--paid-bg)]/35'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)]"
        >
          <ChevronDownIcon
            className={`h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                {breakdown.name}
              </span>
              {breakdown.isPayer ? (
                <Badge tone="accent">Payer</Badge>
              ) : breakdown.isPaid ? (
                <Badge tone="paid">Lunas</Badge>
              ) : (
                <Badge tone="neutral">Belum</Badge>
              )}
            </div>
            {!breakdown.isPayer && (
              <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                Bayar ke {payerName || 'Payer'}
              </p>
            )}
          </div>
          <span className="tabular-nums shrink-0 text-base font-extrabold text-[var(--ink-primary)]">
            {formatIDR(breakdown.finalShare)}
          </span>
        </button>

        {!breakdown.isPayer && (
          <button
            type="button"
            disabled={readOnly}
            onClick={() => onTogglePaid(breakdown.participantId)}
            aria-pressed={breakdown.isPaid}
            aria-label={
              breakdown.isPaid
                ? `Tandai ${breakdown.name} belum lunas`
                : `Tandai ${breakdown.name} lunas`
            }
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              breakdown.isPaid
                ? 'border-[var(--paid-border)] bg-[var(--paid-bg)] text-[var(--paid-fg)] hover:brightness-95'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
            }`}
          >
            <CheckIcon className="h-3.5 w-3.5" />
            <span>{breakdown.isPaid ? 'Lunas' : 'Tandai Lunas'}</span>
          </button>
        )}
      </div>

      {expanded && (
        <div className="border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
          {mode === 'itemized' && breakdown.items.length > 0 && (
            <ul className="mb-2 space-y-1">
              {breakdown.items.map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate">
                    {item.itemName} x{item.quantity}
                    {item.sharedCount > 1 && (
                      <span className="text-[var(--ink-muted)]">
                        {' '}
                        (÷{item.sharedCount} org)
                      </span>
                    )}
                  </span>
                  <span className="tabular-nums shrink-0 font-medium text-[var(--ink-primary)]">
                    {formatIDR(Math.round(item.exactShare))}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-1 border-t border-dashed border-[var(--border-strong)] pt-2">
            <div className="flex justify-between">
              <span>Subtotal Item</span>
              <span className="tabular-nums font-medium">
                {formatIDR(breakdown.itemsSubtotal)}
              </span>
            </div>
            {breakdown.taxShare > 0 && (
              <div className="flex justify-between">
                <span>Porsi Pajak</span>
                <span className="tabular-nums">
                  {formatIDR(breakdown.taxShare)}
                </span>
              </div>
            )}
            {breakdown.serviceShare > 0 && (
              <div className="flex justify-between">
                <span>Porsi Service Charge</span>
                <span className="tabular-nums">
                  {formatIDR(breakdown.serviceShare)}
                </span>
              </div>
            )}
            {breakdown.extraFeeShare > 0 && (
              <div className="flex justify-between">
                <span>Porsi Biaya Lain/Ongkir</span>
                <span className="tabular-nums">
                  {formatIDR(breakdown.extraFeeShare)}
                </span>
              </div>
            )}
            {breakdown.discountShare > 0 && (
              <div className="flex justify-between text-[var(--paid-fg)]">
                <span>Porsi Diskon</span>
                <span className="tabular-nums">
                  -{formatIDR(breakdown.discountShare)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
