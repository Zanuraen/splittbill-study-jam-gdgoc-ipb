import { useEffect } from 'react';
import { formatIDR } from '../../core/currency.ts';
import { calculateBillSplit } from '../../core/splitCalculator.ts';
import type { Bill } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import {
  CopyIcon,
  HistoryIcon,
  PlusIcon,
  SparkleReceiptIcon,
  TrashIcon,
} from '../ui/Icons.tsx';

interface HistoryModalProps {
  open: boolean;
  bills: Bill[];
  activeBillId: string;
  onClose: () => void;
  onSelect: (billId: string) => void;
  onDuplicate: (bill: Bill) => void;
  onDelete: (billId: string) => void;
  onCreateNew: () => void;
  onLoadSample: () => void;
}

export function HistoryModal({
  open,
  bills,
  activeBillId,
  onClose,
  onSelect,
  onDuplicate,
  onDelete,
  onCreateNew,
  onLoadSample,
}: HistoryModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <HistoryIcon className="h-5 w-5 text-[var(--accent-primary)]" />
            <h2
              id="history-modal-title"
              className="text-base font-extrabold text-[var(--ink-primary)]"
            >
              Riwayat Tagihan ({bills.length})
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Tutup
          </Button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {bills.map((b) => {
            const calc = calculateBillSplit(b);
            const isActive = b.id === activeBillId;
            return (
              <div
                key={b.id}
                className={`rounded-xl border p-3 transition-colors ${
                  isActive
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]/50'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[var(--ink-primary)]">
                        {b.title.trim() || 'Patungan Tagihan'}
                      </span>
                      {isActive && <Badge tone="accent">Aktif</Badge>}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                      {b.date || 'Tanpa tanggal'} • {b.participants.length}{' '}
                      peserta
                    </p>
                  </div>
                  <span className="tabular-nums shrink-0 text-sm font-extrabold text-[var(--accent-primary)]">
                    {formatIDR(calc.grandTotal)}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Button
                    variant={isActive ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => {
                      onSelect(b.id);
                      onClose();
                    }}
                  >
                    {isActive ? 'Sedang Dibuka' : 'Buka'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onDuplicate(b);
                      onClose();
                    }}
                  >
                    <CopyIcon className="h-3.5 w-3.5" />
                    <span>Duplikasi</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Hapus riwayat ${b.title}`}
                    onClick={() => onDelete(b.id)}
                    className="ml-auto text-[var(--danger-fg)] hover:bg-[var(--danger-bg)]"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-4 py-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onLoadSample();
              onClose();
            }}
          >
            <SparkleReceiptIcon className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>Contoh Struk</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              onCreateNew();
              onClose();
            }}
          >
            <PlusIcon className="h-4 w-4" />
            <span>Tagihan Baru</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
