import { useState, type FormEvent } from 'react';
import { generateId } from '../../data/sampleBill.ts';
import type { Bill } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Card, CardHeader } from '../ui/Card.tsx';
import { AlertIcon, PlusIcon, TrashIcon, UsersIcon } from '../ui/Icons.tsx';

interface ParticipantsPanelProps {
  bill: Bill;
  readOnly: boolean;
  onUpdate: (updater: (prev: Bill) => Bill) => void;
}

export function ParticipantsPanel({
  bill,
  readOnly,
  onUpdate,
}: ParticipantsPanelProps) {
  const [newName, setNewName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (readOnly) return;

    const trimmed = newName.trim();
    if (!trimmed) {
      setErrorMsg('Nama peserta tidak boleh kosong.');
      return;
    }

    const exists = bill.participants.some(
      (p) => p.name.toLowerCase() === trimmed.toLowerCase(),
    );
    const finalName = exists
      ? `${trimmed} (${bill.participants.length + 1})`
      : trimmed;

    const newId = generateId('p');
    onUpdate((prev) => ({
      ...prev,
      participants: [
        ...prev.participants,
        { id: newId, name: finalName, isPaid: false },
      ],
      equalParticipantIds: [...prev.equalParticipantIds, newId],
    }));
    setNewName('');
    setErrorMsg(null);
  };

  const handleRename = (id: string, name: string) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === id ? { ...p, name } : p,
      ),
    }));
  };

  const handleRemove = (id: string) => {
    if (readOnly || bill.participants.length <= 1) return;
    onUpdate((prev) => {
      const remaining = prev.participants.filter((p) => p.id !== id);
      const nextPayerId =
        prev.payerId === id ? (remaining[0]?.id ?? '') : prev.payerId;
      return {
        ...prev,
        payerId: nextPayerId,
        participants: remaining.map((p) =>
          p.id === nextPayerId ? { ...p, isPaid: true } : p,
        ),
        items: prev.items.map((item) => ({
          ...item,
          assignedTo: item.assignedTo.filter((pid) => pid !== id),
        })),
        equalParticipantIds: prev.equalParticipantIds.filter(
          (pid) => pid !== id,
        ),
      };
    });
  };

  const handleSelectPayer = (id: string) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      payerId: id,
      participants: prev.participants.map((p) =>
        p.id === id ? { ...p, isPaid: true } : p,
      ),
    }));
  };

  const belowMinimum = bill.participants.length < 2;

  return (
    <Card>
      <CardHeader
        icon={<UsersIcon className="h-5 w-5" />}
        title={`Peserta (${bill.participants.length})`}
        subtitle="Minimal 2 orang dan pilih 1 Pembayar Utama (Payer)"
        action={
          belowMinimum ? (
            <Badge tone="warn">Minimal 2 orang</Badge>
          ) : (
            <Badge tone="accent">Siap dibagi</Badge>
          )
        }
      />

      {!readOnly && (
        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <div className="flex-1">
            <label htmlFor="new-participant-name" className="sr-only">
              Tambah nama peserta
            </label>
            <input
              id="new-participant-name"
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Tambah nama teman (mis. Nadia)"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--accent-soft)]"
            />
          </div>
          <Button type="submit" variant="primary">
            <PlusIcon className="h-4 w-4" />
            <span>Tambah</span>
          </Button>
        </form>
      )}

      {errorMsg && (
        <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[var(--danger-fg)]">
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </p>
      )}

      {belowMinimum && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2.5 text-xs font-medium text-[var(--warn-fg)]">
          <AlertIcon className="h-4 w-4 shrink-0" />
          <span>Tambahkan minimal 2 peserta agar tagihan dapat diselesaikan.</span>
        </div>
      )}

      <ul className="space-y-2">
        {bill.participants.map((p) => {
          const isPayer = p.id === bill.payerId;
          return (
            <li
              key={p.id}
              className={`flex flex-wrap items-center gap-2 rounded-xl border p-2 transition-colors sm:flex-nowrap ${
                isPayer
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]/60'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50'
              }`}
            >
              <button
                type="button"
                disabled={readOnly}
                onClick={() => handleSelectPayer(p.id)}
                aria-pressed={isPayer}
                aria-label={`Pilih ${p.name || 'peserta'} sebagai Pembayar Utama`}
                className={`min-h-[44px] shrink-0 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
                  isPayer
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]'
                }`}
              >
                {isPayer ? 'Payer' : 'Set Payer'}
              </button>

              <input
                type="text"
                aria-label={`Nama peserta ${p.name}`}
                value={p.name}
                disabled={readOnly}
                onChange={(e) => handleRename(p.id, e.target.value)}
                onBlur={(e) => {
                  if (!e.target.value.trim()) {
                    handleRename(p.id, 'Peserta');
                  }
                }}
                className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2.5 text-sm font-medium text-[var(--ink-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />

              {!readOnly && (
                <button
                  type="button"
                  disabled={bill.participants.length <= 1}
                  onClick={() => handleRemove(p.id)}
                  aria-label={`Hapus peserta ${p.name}`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--danger-bg)] hover:text-[var(--danger-fg)] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
