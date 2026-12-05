import type { SplitMode } from '../../types/bill.ts';

interface ModeSwitcherProps {
  mode: SplitMode;
  disabled?: boolean;
  onChange: (mode: SplitMode) => void;
}

const MODES: { id: SplitMode; label: string; description: string }[] = [
  {
    id: 'itemized',
    label: 'Per Item',
    description: 'Catat menu & pilih pemesannya',
  },
  {
    id: 'equal',
    label: 'Bagi Rata',
    description: 'Langsung bagi total tagihan',
  },
];

export function ModeSwitcher({
  mode,
  disabled = false,
  onChange,
}: ModeSwitcherProps) {
  return (
    <div
      role="tablist"
      aria-label="Mode pembagian tagihan"
      className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1.5"
    >
      {MODES.map((entry) => {
        const active = mode === entry.id;
        return (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(entry.id)}
            className={`min-h-[48px] rounded-xl px-3 py-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs ring-1 ring-[var(--border-subtle)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold">{entry.label}</span>
              {active && (
                <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
              )}
            </div>
            <p className="mt-0.5 text-[11px] leading-tight text-[var(--ink-muted)]">
              {entry.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
