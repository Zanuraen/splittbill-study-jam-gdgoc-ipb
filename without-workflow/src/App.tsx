import { useMemo } from 'react';
import { formatIDR } from './core/currency.ts';
import { calculateBillSplit } from './core/splitCalculator.ts';
import { createEmptyBill, createSampleBill } from './data/sampleBill.ts';
import { useBillStorage } from './hooks/useBillStorage.ts';
import { BillHeaderForm } from './components/bill/BillHeaderForm.tsx';
import { ModeSwitcher } from './components/bill/ModeSwitcher.tsx';
import { FeesPanel } from './components/fees/FeesPanel.tsx';
import { EqualSplitPanel } from './components/items/EqualSplitPanel.tsx';
import { ItemsPanel } from './components/items/ItemsPanel.tsx';
import { ParticipantsPanel } from './components/participants/ParticipantsPanel.tsx';
import { Button } from './components/ui/Button.tsx';
import { Card } from './components/ui/Card.tsx';
import {
  PlusIcon,
  ReceiptIcon,
  SparkleReceiptIcon,
} from './components/ui/Icons.tsx';

export function App() {
  const {
    bills,
    activeBill,
    updateActiveBill,
    insertAndActivateBill,
  } = useBillStorage();

  const calculation = useMemo(
    () => calculateBillSplit(activeBill),
    [activeBill],
  );

  const handleLoadSample = () => {
    insertAndActivateBill(createSampleBill());
  };

  const handleCreateNew = () => {
    insertAndActivateBill(createEmptyBill());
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
                Split Bill Cepat &amp; Adil • {bills.length} tersimpan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleLoadSample}>
              <SparkleReceiptIcon className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Muat Contoh Struk</span>
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateNew}>
              <PlusIcon className="h-4 w-4" />
              <span>Tagihan Baru</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 lg:col-span-7">
            <BillHeaderForm
              bill={activeBill}
              readOnly={false}
              onUpdate={updateActiveBill}
            />
            <ParticipantsPanel
              bill={activeBill}
              readOnly={false}
              onUpdate={updateActiveBill}
            />
            <ModeSwitcher
              mode={activeBill.mode}
              onChange={(mode) =>
                updateActiveBill((prev) => ({ ...prev, mode }))
              }
            />
            {activeBill.mode === 'itemized' ? (
              <ItemsPanel
                bill={activeBill}
                calculation={calculation}
                readOnly={false}
                onUpdate={updateActiveBill}
              />
            ) : (
              <EqualSplitPanel
                bill={activeBill}
                readOnly={false}
                onUpdate={updateActiveBill}
              />
            )}
            <FeesPanel
              bill={activeBill}
              calculation={calculation}
              readOnly={false}
              onUpdate={updateActiveBill}
            />
          </div>

          <aside className="lg:sticky lg:top-20 lg:col-span-5">
            <Card>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Preview Ringkasan
                </span>
                <span className="tabular-nums text-2xl font-extrabold text-[var(--accent-primary)]">
                  {formatIDR(calculation.grandTotal)}
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                {activeBill.participants.length} peserta •{' '}
                {activeBill.mode === 'itemized'
                  ? `${activeBill.items.length} item`
                  : 'Mode Bagi Rata'}
              </p>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default App;
