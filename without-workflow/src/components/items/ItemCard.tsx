import { formatIDR, sanitizeQuantity } from '../../core/currency.ts';
import type { BillItem, Participant } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { AlertIcon, CheckIcon, TrashIcon } from '../ui/Icons.tsx';
import { CurrencyInput } from '../ui/Input.tsx';

interface ItemCardProps {
  item: BillItem;
  participants: Participant[];
  readOnly: boolean;
  onChange: (updated: BillItem) => void;
  onDelete: () => void;
}

export function ItemCard({
  item,
  participants,
  readOnly,
  onChange,
  onDelete,
}: ItemCardProps) {
  const validParticipantIds = new Set(participants.map((p) => p.id));
  const activeAssignees = item.assignedTo.filter((id) =>
    validParticipantIds.has(id),
  );
  const isUnassigned = activeAssignees.length === 0;
  const lineTotal = item.unitPrice * item.quantity;
  const allAssigned =
    participants.length > 0 &&
    participants.every((p) => activeAssignees.includes(p.id));

  const toggleParticipant = (pid: string) => {
    if (readOnly) return;
    const exists = activeAssignees.includes(pid);
    onChange({
      ...item,
      assignedTo: exists
        ? activeAssignees.filter((id) => id !== pid)
        : [...activeAssignees, pid],
    });
  };

  const toggleAll = () => {
    if (readOnly) return;
    onChange({
      ...item,
      assignedTo: allAssigned ? [] : participants.map((p) => p.id),
    });
  };

  return (
    <div
      className={`rounded-xl border p-3.5 transition-colors ${
        isUnassigned
          ? 'border-[var(--warn-border)] bg-[var(--warn-bg)]/45'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
      }`}
    >
      <div className="flex flex-wrap items-start gap-2.5">
        <div className="min-w-0 flex-1">
          <input
            type="text"
            aria-label={`Nama item ${item.name}`}
            value={item.name}
            disabled={readOnly}
            onChange={(e) => onChange({ ...item, name: e.target.value })}
            onBlur={(e) => {
              if (!e.target.value.trim()) {
                onChange({ ...item, name: 'Item' });
              }
            }}
            className="min-h-[44px] w-full rounded-lg border border-transparent bg-transparent px-2 text-sm font-bold text-[var(--ink-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Badge tone={isUnassigned ? 'warn' : 'neutral'}>
            <span className="tabular-nums font-bold">
              {formatIDR(lineTotal)}
            </span>
          </Badge>
          {!readOnly && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Hapus item ${item.name}`}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-fg)]"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 grid gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-7">
          <CurrencyInput
            id={`item-price-${item.id}`}
            ariaLabel={`Harga satuan ${item.name}`}
            value={item.unitPrice}
            disabled={readOnly}
            onChange={(val) => onChange({ ...item, unitPrice: val })}
          />
        </div>

        <div className="sm:col-span-5">
          <div className="flex min-h-[44px] items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5">
            <button
              type="button"
              disabled={readOnly || item.quantity <= 1}
              aria-label={`Kurangi jumlah ${item.name}`}
              onClick={() =>
                onChange({
                  ...item,
                  quantity: sanitizeQuantity(item.quantity - 1),
                })
              }
              className="flex min-h-[40px] min-w-[36px] items-center justify-center rounded-lg text-base font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
            >
              −
            </button>
            <span className="tabular-nums text-xs font-semibold text-[var(--ink-secondary)]">
              Qty <strong className="text-sm text-[var(--ink-primary)]">{item.quantity}</strong>
            </span>
            <button
              type="button"
              disabled={readOnly}
              aria-label={`Tambah jumlah ${item.name}`}
              onClick={() =>
                onChange({
                  ...item,
                  quantity: sanitizeQuantity(item.quantity + 1),
                })
              }
              className="flex min-h-[40px] min-w-[36px] items-center justify-center rounded-lg text-base font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
            {isUnassigned
              ? 'Pilih pemesan item ini:'
              : `Dibagi ${activeAssignees.length} orang`}
          </span>
          {!readOnly && participants.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="min-h-[36px] rounded-lg px-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
            >
              {allAssigned ? 'Kosongkan' : 'Pilih Semua'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {participants.map((p) => {
            const assigned = activeAssignees.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                disabled={readOnly}
                aria-pressed={assigned}
                onClick={() => toggleParticipant(p.id)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  assigned
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]'
                }`}
              >
                {assigned && <CheckIcon className="h-3.5 w-3.5" />}
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        {isUnassigned && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--warn-fg)]">
            <AlertIcon className="h-4 w-4 shrink-0" />
            <span>
              Belum ada peserta dipilih — nominal item ini belum dihitung ke
              siapa pun.
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
