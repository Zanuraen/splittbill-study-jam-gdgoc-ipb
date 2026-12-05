import type { ReactNode } from 'react';

type BadgeTone = 'accent' | 'paid' | 'warn' | 'danger' | 'neutral';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent:
    'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-border)]',
  paid: 'bg-[var(--paid-bg)] text-[var(--paid-fg)] border-[var(--paid-border)]',
  warn: 'bg-[var(--warn-bg)] text-[var(--warn-fg)] border-[var(--warn-border)]',
  danger:
    'bg-[var(--danger-bg)] text-[var(--danger-fg)] border-[var(--danger-border)]',
  neutral:
    'bg-[var(--bg-subtle)] text-[var(--ink-secondary)] border-[var(--border-subtle)]',
};

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
