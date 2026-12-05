import { useState, type FormEvent } from 'react';
import { formatIDR, sanitizeQuantity } from '../../core/currency.ts';
import type { Participant } from '../../types/bill.ts';
import { Button } from '../ui/Button.tsx';
import { AlertIcon, CheckIcon, PlusIcon } from '../ui/Icons.tsx';
import { CurrencyInput } from '../ui/Input.tsx';

interface ItemFormProps {
  participants: Participant[];
  onAddItem: (data: {
    name: string;
    unitPrice: number;
    quantity: number;
    assignedTo: string[];
  }) => void;
}

export function ItemForm({ participants, onAddItem }: ItemFormProps) {
  const [name, setName] = useState('');
  const [unitPrice, setUnitPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [assignedTo, setAssignedTo] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleParticipant = (id: string) => {
    setAssignedTo((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const allSelected =
    participants.length > 0 &&
    participants.every((p) => assignedTo.includes(p.id));

  const toggleAll = () => {
    if (allSelected) {
      setAssignedTo([]);
    } else {
      setAssignedTo(participants.map((p) => p.id));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Nama item wajib diisi.');
      return;
    }
    const validIds = new Set(participants.map((p) => p.id));
    onAddItem({
      name: trimmed,
      unitPrice,
      quantity: sanitizeQuantity(quantity),
      assignedTo: assignedTo.filter((id) => validIds.has(id)),
    });
    setName('');
    setUnitPrice(0);
    setQuantity(1);
    setAssignedTo([]);
    setErrorMsg(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 p-3.5"
    >
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label
            htmlFor="new-item-name"
            className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Nama Item
          </label>
          <input
            id="new-item-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Mis. Nasi Goreng Spesial"
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--accent-soft)]"
          />
        </div>

        <div className="sm:col-span-4">
          <CurrencyInput
            id="new-item-price"
            label="Harga Satuan"
            value={unitPrice}
            onChange={setUnitPrice}
          />
        </div>

        <div className="sm:col-span-3">
          <span className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            Qty
          </span>
          <div className="flex min-h-[44px] items-center justify-between rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1">
            <button
              type="button"
              aria-label="Kurangi jumlah item"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex min-h-[40px] min-w-[36px] items-center justify-center rounded-lg text-base font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              −
            </button>
            <span className="tabular-nums text-sm font-bold">{quantity}</span>
            <button
              type="button"
              aria-label="Tambah jumlah item"
              onClick={() => setQuantity((q) => Math.min(9999, q + 1))}
              className="flex min-h-[40px] min-w-[36px] items-center justify-center rounded-lg text-base font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {participants.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">
              Ditanggung oleh (opsional sekarang):
            </span>
            <button
              type="button"
              onClick={toggleAll}
              className="min-h-[36px] rounded-lg px-2 text-xs font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
            >
              {allSelected ? 'Kosongkan' : 'Pilih Semua'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {participants.map((p) => {
              const selected = assignedTo.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleParticipant(p.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]'
                  }`}
                >
                  {selected && <CheckIcon className="h-3.5 w-3.5" />}
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[var(--danger-fg)]">
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <span className="text-xs text-[var(--ink-secondary)]">
          Subtotal item:{' '}
          <strong className="tabular-nums text-[var(--ink-primary)]">
            {formatIDR(unitPrice * quantity)}
          </strong>
        </span>
        <Button type="submit" variant="primary" size="sm">
          <PlusIcon className="h-4 w-4" />
          <span>Tambah Item</span>
        </Button>
      </div>
    </form>
  );
}
