import { Button } from '../ui/Button.tsx';
import { AlertIcon, LockIcon } from '../ui/Icons.tsx';

interface ReadOnlyBannerProps {
  isReadOnly: boolean;
  isCorruptedUrl: boolean;
  onDuplicateToMine: () => void;
  onExitReadOnly: () => void;
}

export function ReadOnlyBanner({
  isReadOnly,
  isCorruptedUrl,
  onDuplicateToMine,
  onExitReadOnly,
}: ReadOnlyBannerProps) {
  if (isCorruptedUrl) {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 text-[var(--danger-fg)]">
        <div className="flex items-start gap-2.5">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-bold">
              Link tagihan tidak valid atau rusak
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              Data pada tautan tidak bisa dibaca. Kamu tetap bisa melanjutkan
              tagihan lokalmu dengan aman.
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={onExitReadOnly}>
          Kembali ke Tagihan Saya
        </Button>
      </div>
    );
  }

  if (!isReadOnly) {
    return null;
  }

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 text-[var(--ink-primary)]">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
          <LockIcon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-bold">Mode Lihat Saja (Snapshot Link)</p>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Kamu sedang melihat salinan tagihan dari tautan. Duplikasi ke
            tagihanmu jika ingin mengedit atau menandai lunas.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={onExitReadOnly}>
          Tagihan Saya
        </Button>
        <Button variant="primary" size="sm" onClick={onDuplicateToMine}>
          Duplikasi ke Tagihan Saya
        </Button>
      </div>
    </div>
  );
}
