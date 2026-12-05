import {
  formatIDR,
  parseIDRInput,
  parsePercentInput,
} from '../../core/currency.ts';
import type { FeeConfig, FeeInputType } from '../../types/bill.ts';

interface FeeRowInputProps {
  id: string;
  label: string;
  config: FeeConfig;
  computedAmount: number;
  readOnly: boolean;
  isDiscount?: boolean;
  maxPercent?: number;
  presets?: number[];
  onChange: (next: FeeConfig) => void;
}

export function FeeRowInput({
  id,
  label,
  config,
  computedAmount,
  readOnly,
  isDiscount = false,
  maxPercent = 1000,
  presets,
  onChange,
}: FeeRowInputProps) {
  const switchType = (nextType: FeeInputType) => {
    if (readOnly || nextType === config.type) return;
    onChange({ type: nextType, value: 0 });
  };

  const displayAmount =
    config.value > 0 ? formatIDR(config.value).replace(/^Rp\s*/, '') : '';

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-bold text-[var(--ink-primary)]"
        >
          {label}
        </label>
        <span
          className={`tabular-nums text-xs font-bold ${
            isDiscount && computedAmount > 0
              ? 'text-[var(--paid-fg)]'
              : 'text-[var(--ink-secondary)]'
          }`}
        >
          {isDiscount && computedAmount > 0 ? '-' : ''}
          {formatIDR(computedAmount)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label={`Satuan ${label}`}
          className="inline-flex rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5"
        >
          {(['percent', 'amount'] as const).map((t) => {
            const active = config.type === t;
            return (
              <button
                key={t}
                type="button"
                disabled={readOnly}
                aria-pressed={active}
                onClick={() => switchType(t)}
                className={`min-h-[40px] min-w-[44px] rounded-lg px-2.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t === 'percent' ? '%' : 'Rp'}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[120px] flex-1">
          {config.type === 'amount' && (
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-semibold text-[var(--ink-muted)]">
              Rp
            </span>
          )}
          <input
            id={id}
            type="text"
            inputMode={config.type === 'percent' ? 'decimal' : 'numeric'}
            disabled={readOnly}
            placeholder="0"
            value={
              config.type === 'percent'
                ? config.value > 0
                  ? String(config.value)
                  : ''
                : displayAmount
            }
            onChange={(e) => {
              if (config.type === 'percent') {
                onChange({
                  type: 'percent',
                  value: parsePercentInput(e.target.value, maxPercent),
                });
              } else {
                onChange({
                  type: 'amount',
                  value: parseIDRInput(e.target.value),
                });
              }
            }}
            className={`tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 text-right text-sm font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--accent-soft)] disabled:bg-[var(--bg-subtle)] ${
              config.type === 'amount' ? 'pr-3.5 pl-10' : 'pr-8 pl-3.5'
            }`}
          />
          {config.type === 'percent' && (
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-[var(--ink-muted)]">
              %
            </span>
          )}
        </div>
      </div>

      {presets && presets.length > 0 && !readOnly && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((pct) => {
            const active = config.type === 'percent' && config.value === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => onChange({ type: 'percent', value: pct })}
                className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
