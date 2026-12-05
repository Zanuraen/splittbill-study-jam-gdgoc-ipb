import { formatIDR } from '../../core/currency.ts';
import type { Bill } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card, CardHeader } from '../ui/Card.tsx';
import { AlertIcon, CheckIcon, UsersIcon } from '../ui/Icons.tsx';
import { CurrencyInput } from '../ui/Input.tsx';

interface EqualSplitPanelProps {
  bill: Bill;
  readOnly: boolean;
  onUpdate: (updater: (prev: Bill) => Bill) => void;
}

export function EqualSplitPanel({
  bill,
  readOnly,
  onUpdate,
}: EqualSplitPanelProps) {
  const validIds = new Set(bill.participants.map((p) => p.id));
  const selectedIds = bill.equalParticipantIds.filter((id) =>
    validIds.has(id),
  );
  const allSelected =
    bill.participants.length > 0 &&
    bill.participants.every((p) => selectedIds.includes(p.id));

  const toggleParticipant = (pid: string) => {
    if (readOnly) return;
    onUpdate((prev) => {
      const current = prev.equalParticipantIds.filter((id) => validIds.has(id));
      const next = current.includes(pid)
        ? current.filter((id) => id !== pid)
        : [...current, pid];
      return { ...prev, equalParticipantIds: next };
    });
  };

  const toggleAll = () => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      equalParticipantIds: allSelected
        ? []
        : prev.participants.map((p) => p.id),
    }));
  };

  const perPersonBase =
    selectedIds.length > 0
      ? Math.round(bill.equalTotalAmount / selectedIds.length)
      : 0;

  return (
    <Card>
      <CardHeader
        icon={<UsersIcon className="h-5 w-5" />}
        title="Tagihan Bagi Rata"
        subtitle="Masukkan nominal dasar lalu pilih peserta yang ikut patungan"
        action={
          <Badge tone="accent">
            <span className="tabular-nums">
              ~{formatIDR(perPersonBase)}/org
            </span>
          </Badge>
        }
      />

      <CurrencyInput
        id="equal-total-amount"
        label="Total Tagihan Dasar (sebelum pajak, ongkir, & diskon)"
        value={bill.equalTotalAmount}
        disabled={readOnly}
        onChange={(val) =>
          onUpdate((prev) => ({ ...prev, equalTotalAmount: val }))
        }
      />

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
            Peserta yang ikut menanggung ({selectedIds.length}/
            {bill.participants.length})
          </span>
          {!readOnly && (
            <button
              type="button"
              onClick={toggleAll}
              className="min-h-[36px] rounded-lg px-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
            >
              {allSelected ? 'Kosongkan' : 'Pilih Semua'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {bill.participants.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={readOnly}
                aria-pressed={active}
                onClick={() => toggleParticipant(p.id)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                }`}
              >
                {active && <CheckIcon className="h-3.5 w-3.5" />}
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        {selectedIds.length === 0 && (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn-fg)]">
            <AlertIcon className="h-4 w-4 shrink-0" />
            <span>Pilih minimal 1 peserta untuk membagi tagihan ini.</span>
          </p>
        )}
      </div>
    </Card>
  );
}
