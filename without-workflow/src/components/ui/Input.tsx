import type { InputHTMLAttributes } from 'react';
import { formatIDR, parseIDRInput } from '../../core/currency.ts';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  hint?: string;
}

export function TextField({
  label,
  id,
  hint,
  className = '',
  ...rest
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-wide text-[var(--ink-secondary)]"
      >
        {label}
      </label>
      <input
        id={id}
        className={`min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--accent-soft)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)] ${className}`}
        {...rest}
      />
      {hint && <p className="text-xs text-[var(--ink-muted)]">{hint}</p>}
    </div>
  );
}

interface CurrencyInputProps {
  id: string;
  label?: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
}

export function CurrencyInput({
  id,
  label,
  value,
  onChange,
  disabled = false,
  placeholder = '0',
  ariaLabel,
}: CurrencyInputProps) {
  const displayValue =
    value > 0 ? formatIDR(value).replace(/^Rp\s*/, '') : '';

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold tracking-wide text-[var(--ink-secondary)]"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3.5 text-xs font-semibold text-[var(--ink-muted)]">
          Rp
        </span>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          disabled={disabled}
          aria-label={ariaLabel ?? label}
          placeholder={placeholder}
          value={displayValue}
          onChange={(e) => onChange(parseIDRInput(e.target.value))}
          className="tabular-nums min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 pr-3.5 pl-10 text-right text-sm font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-primary)] focus:outline-2 focus:outline-offset-0 focus:outline-[var(--accent-soft)] disabled:bg-[var(--bg-subtle)] disabled:text-[var(--ink-muted)]"
        />
      </div>
    </div>
  );
}
