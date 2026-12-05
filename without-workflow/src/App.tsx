import { useMemo, useState } from 'react';
import { calculateBillSplit } from './core/splitCalculator.ts';
import {
  createEmptyBill,
  createSampleBill,
  generateId,
} from './data/sampleBill.ts';
import { useBillStorage } from './hooks/useBillStorage.ts';
import { useShareSnapshot } from './hooks/useShareSnapshot.ts';
import { BillHeaderForm } from './components/bill/BillHeaderForm.tsx';
import { HistoryModal } from './components/bill/HistoryModal.tsx';
import { ModeSwitcher } from './components/bill/ModeSwitcher.tsx';
import { ReadOnlyBanner } from './components/bill/ReadOnlyBanner.tsx';
import { FeesPanel } from './components/fees/FeesPanel.tsx';
import { EqualSplitPanel } from './components/items/EqualSplitPanel.tsx';
import { ItemsPanel } from './components/items/ItemsPanel.tsx';
import { ParticipantsPanel } from './components/participants/ParticipantsPanel.tsx';
import { SummaryPanel } from './components/summary/SummaryPanel.tsx';
import { Button } from './components/ui/Button.tsx';
import {
  HistoryIcon,
  PlusIcon,
  ReceiptIcon,
  SparkleReceiptIcon,
} from './components/ui/Icons.tsx';
import type { Bill } from './types/bill.ts';

export function App() {
  const {
    bills,
    activeBill,
    updateActiveBill,
    insertAndActivateBill,
    selectBill,
    deleteBill,
  } = useBillStorage();

  const { sharedBill, isCorruptedShareUrl, clearSnapshotUrl } =
    useShareSnapshot();
  const [historyOpen, setHistoryOpen] = useState(false);

  const isReadOnly = sharedBill !== null;
  const displayedBill = sharedBill ?? activeBill;

  const calculation = useMemo(
    () => calculateBillSplit(displayedBill),
    [displayedBill],
  );

  const cloneBillAsEditable = (source: Bill, suffix: string = ''): Bill => ({
    ...source,
    id: generateId('bill'),
    title: suffix ? `${source.title}${suffix}` : source.title,
    updatedAt: new Date().toISOString(),
  });

  const handleLoadSample = () => {
    if (isReadOnly || isCorruptedShareUrl) clearSnapshotUrl();
    insertAndActivateBill(createSampleBill());
  };

  const handleCreateNew = () => {
    if (isReadOnly || isCorruptedShareUrl) clearSnapshotUrl();
    insertAndActivateBill(createEmptyBill());
  };

  const handleDuplicateSharedToMine = () => {
    if (!sharedBill) return;
    insertAndActivateBill(cloneBillAsEditable(sharedBill, ' (Salinan)'));
    clearSnapshotUrl();
  };

  const handleTogglePaid = (participantId: string) => {
    if (isReadOnly) return;
    updateActiveBill((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === participantId ? { ...p, isPaid: !p.isPaid } : p,
      ),
    }));
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
              <ReceiptIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-tight">
                Patungan
              </h1>
              <p className="text-xs text-[var(--ink-secondary)]">
                Split Bill Cepat &amp; Adil
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setHistoryOpen(true)}
            >
              <HistoryIcon className="h-4 w-4" />
              <span>Riwayat ({bills.length})</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleLoadSample}>
              <SparkleReceiptIcon className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">Muat Contoh Struk</span>
              <span className="sm:hidden">Contoh</span>
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateNew}>
              <PlusIcon className="h-4 w-4" />
              <span>Baru</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <ReadOnlyBanner
          isReadOnly={isReadOnly}
          isCorruptedUrl={isCorruptedShareUrl}
          onDuplicateToMine={handleDuplicateSharedToMine}
          onExitReadOnly={clearSnapshotUrl}
        />

        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7">
            <BillHeaderForm
              bill={displayedBill}
              readOnly={isReadOnly}
              onUpdate={updateActiveBill}
            />
            <ParticipantsPanel
              bill={displayedBill}
              readOnly={isReadOnly}
              onUpdate={updateActiveBill}
            />
            <ModeSwitcher
              mode={displayedBill.mode}
              disabled={isReadOnly}
              onChange={(mode) =>
                updateActiveBill((prev) => ({ ...prev, mode }))
              }
            />
            {displayedBill.mode === 'itemized' ? (
              <ItemsPanel
                bill={displayedBill}
                calculation={calculation}
                readOnly={isReadOnly}
                onUpdate={updateActiveBill}
              />
            ) : (
              <EqualSplitPanel
                bill={displayedBill}
                readOnly={isReadOnly}
                onUpdate={updateActiveBill}
              />
            )}
            <FeesPanel
              bill={displayedBill}
              calculation={calculation}
              readOnly={isReadOnly}
              onUpdate={updateActiveBill}
            />
          </div>

          <aside className="lg:sticky lg:top-20 lg:col-span-5">
            <SummaryPanel
              bill={displayedBill}
              calculation={calculation}
              readOnly={isReadOnly}
              onTogglePaid={handleTogglePaid}
            />
          </aside>
        </div>
      </main>

      <HistoryModal
        open={historyOpen}
        bills={bills}
        activeBillId={activeBill.id}
        onClose={() => setHistoryOpen(false)}
        onSelect={(id) => {
          if (isReadOnly || isCorruptedShareUrl) clearSnapshotUrl();
          selectBill(id);
        }}
        onDuplicate={(bill) => {
          if (isReadOnly || isCorruptedShareUrl) clearSnapshotUrl();
          insertAndActivateBill(cloneBillAsEditable(bill, ' (Salinan)'));
        }}
        onDelete={deleteBill}
        onCreateNew={handleCreateNew}
        onLoadSample={handleLoadSample}
      />
    </div>
  );
}

export default App;
