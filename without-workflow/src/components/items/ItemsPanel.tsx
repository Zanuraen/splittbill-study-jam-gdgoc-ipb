import { formatIDR } from '../../core/currency.ts';
import { generateId } from '../../data/sampleBill.ts';
import type { Bill, BillCalculation, BillItem } from '../../types/bill.ts';
import { Badge } from '../ui/Badge.tsx';
import { Card, CardHeader } from '../ui/Card.tsx';
import { AlertIcon, ReceiptIcon } from '../ui/Icons.tsx';
import { ItemCard } from './ItemCard.tsx';
import { ItemForm } from './ItemForm.tsx';

interface ItemsPanelProps {
  bill: Bill;
  calculation: BillCalculation;
  readOnly: boolean;
  onUpdate: (updater: (prev: Bill) => Bill) => void;
}

export function ItemsPanel({
  bill,
  calculation,
  readOnly,
  onUpdate,
}: ItemsPanelProps) {
  const handleAddItem = (data: {
    name: string;
    unitPrice: number;
    quantity: number;
    assignedTo: string[];
  }) => {
    if (readOnly) return;
    const item: BillItem = {
      id: generateId('item'),
      ...data,
    };
    onUpdate((prev) => ({
      ...prev,
      items: [...prev.items, item],
    }));
  };

  const handleUpdateItem = (updated: BillItem) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === updated.id ? updated : it)),
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    if (readOnly) return;
    onUpdate((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== itemId),
    }));
  };

  const unassignedCount = calculation.unassignedItemIds.length;

  return (
    <Card>
      <CardHeader
        icon={<ReceiptIcon className="h-5 w-5" />}
        title={`Daftar Item (${bill.items.length})`}
        subtitle="Tambahkan menu dari struk lalu pilih siapa yang ikut menanggung"
        action={
          <Badge tone="neutral">
            <span className="tabular-nums">
              Subtotal: {formatIDR(calculation.assignedSubtotal)}
            </span>
          </Badge>
        }
      />

      {!readOnly && (
        <div className="mb-4">
          <ItemForm
            participants={bill.participants}
            onAddItem={handleAddItem}
          />
        </div>
      )}

      {unassignedCount > 0 && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--warn-fg)]">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Ada <strong>{unassignedCount} item</strong> senilai{' '}
            <strong className="tabular-nums">
              {formatIDR(calculation.unassignedSubtotal)}
            </strong>{' '}
            yang belum di-assign ke peserta mana pun.
          </span>
        </div>
      )}

      {bill.items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)]/40 px-4 py-8 text-center">
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Belum ada item di struk ini
          </p>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {readOnly
              ? 'Struk ini belum memiliki daftar item.'
              : 'Tambahkan item di atas atau klik "Muat Contoh Struk" di bagian atas untuk mencoba.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bill.items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              participants={bill.participants}
              readOnly={readOnly}
              onChange={handleUpdateItem}
              onDelete={() => handleDeleteItem(item.id)}
            />
          ))}
        </div>
      )}
    </Card>
  );
}
