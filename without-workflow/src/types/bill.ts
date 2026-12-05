export type SplitMode = 'itemized' | 'equal';

export type FeeInputType = 'percent' | 'amount';

export interface Participant {
  id: string;
  name: string;
  isPaid: boolean;
}

export interface BillItem {
  id: string;
  name: string;
  unitPrice: number;
  quantity: number;
  assignedTo: string[];
}

export interface FeeConfig {
  type: FeeInputType;
  value: number;
}

export interface Bill {
  id: string;
  title: string;
  date: string;
  payerId: string;
  paymentNote: string;
  mode: SplitMode;
  equalTotalAmount: number;
  equalParticipantIds: string[];
  participants: Participant[];
  items: BillItem[];
  tax: FeeConfig;
  serviceCharge: FeeConfig;
  extraFee: number;
  discount: FeeConfig;
  updatedAt: string;
}

export interface ParticipantItemDetail {
  itemId: string;
  itemName: string;
  quantity: number;
  lineTotal: number;
  sharedCount: number;
  exactShare: number;
}

export interface ParticipantBreakdown {
  participantId: string;
  name: string;
  isPaid: boolean;
  isPayer: boolean;
  itemsSubtotal: number;
  taxShare: number;
  serviceShare: number;
  extraFeeShare: number;
  discountShare: number;
  finalShare: number;
  items: ParticipantItemDetail[];
}

export type ValidationWarningCode =
  | 'MIN_PARTICIPANTS'
  | 'MISSING_PAYER'
  | 'UNASSIGNED_ITEMS'
  | 'NO_EQUAL_PARTICIPANTS'
  | 'DISCOUNT_CAPPED';

export interface BillValidationWarning {
  code: ValidationWarningCode;
  message: string;
}

export interface BillCalculation {
  assignedSubtotal: number;
  unassignedSubtotal: number;
  unassignedItemIds: string[];
  subtotal: number;
  taxAmount: number;
  serviceChargeAmount: number;
  extraFeeAmount: number;
  grossTotal: number;
  rawDiscountAmount: number;
  discountAmount: number;
  isDiscountCapped: boolean;
  grandTotal: number;
  breakdowns: ParticipantBreakdown[];
  payerTotalOwedByOthers: number;
  payerRemainingToCollect: number;
  warnings: BillValidationWarning[];
}
