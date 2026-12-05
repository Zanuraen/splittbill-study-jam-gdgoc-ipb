import { formatIDR } from '../../core/currency.ts';
import type { Bill, BillCalculation } from '../../types/bill.ts';
import { Card, CardHeader } from '../ui/Card.tsx';
import { AlertIcon, ReceiptIcon } from '../ui/Icons.tsx';
import { CurrencyInput } from '../ui/Input.tsx';
import { FeeRowInput } from './FeeRowInput.tsx';

interface FeesPanelProps {
  bill: Bill;
  calculation: BillCalculation;
  readOnly: boolean;
  onUpdate: (updater: (prev: Bill) => Bill) => void;
}

export function FeesPanel({
  bill,
  calculation,
  readOnly,
  onUpdate,
}: FeesPanelProps) {
  return (
    <Card>
      <CardHeader
        icon={<ReceiptIcon className="h-5 w-5" />}
        title="Pajak, Service, Ongkir & Diskon"
        subtitle="Seluruh biaya tambahan & diskon dibagi proporsional sesuai porsi masing-masing"
      />

      <div className="space-y-3">
        <FeeRowInput
          id="fee-tax"
          label="Pajak Restoran (PB1 / PPN)"
          config={bill.tax}
          computedAmount={calculation.taxAmount}
          readOnly={readOnly}
          presets={[0, 10, 11]}
          onChange={(tax) => onUpdate((prev) => ({ ...prev, tax }))}
        />

        <FeeRowInput
          id="fee-service"
          label="Service Charge"
          config={bill.serviceCharge}
          computedAmount={calculation.serviceChargeAmount}
          readOnly={readOnly}
          presets={[0, 5, 10]}
          onChange={(serviceCharge) =>
            onUpdate((prev) => ({ ...prev, serviceCharge }))
          }
        />

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="fee-extra"
              className="text-xs font-bold text-[var(--ink-primary)]"
            >
              Biaya Lain / Ongkir
            </label>
            <span className="tabular-nums text-xs font-bold text-[var(--ink-secondary)]">
              {formatIDR(calculation.extraFeeAmount)}
            </span>
          </div>
          <CurrencyInput
            id="fee-extra"
            ariaLabel="Biaya Lain atau Ongkir"
            value={bill.extraFee}
            disabled={readOnly}
            onChange={(extraFee) =>
              onUpdate((prev) => ({ ...prev, extraFee }))
            }
          />
        </div>

        <FeeRowInput
          id="fee-discount"
          label="Diskon / Promo"
          config={bill.discount}
          computedAmount={calculation.discountAmount}
          readOnly={readOnly}
          isDiscount
          maxPercent={100}
          onChange={(discount) => onUpdate((prev) => ({ ...prev, discount }))}
        />

        {calculation.isDiscountCapped && (
          <div className="flex items-start gap-2 rounded-xl border border-[var(--warn-border)] bg-[var(--warn-bg)] px-3 py-2.5 text-xs font-medium text-[var(--warn-fg)]">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Nominal diskon melebihi total tagihan kotor (
              <strong className="tabular-nums">
                {formatIDR(calculation.grossTotal)}
              </strong>
              ) dan dibatasi maksimal menjadi Rp 0.
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
