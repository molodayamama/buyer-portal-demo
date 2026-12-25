export type RawPaymentStatus = 'unpaid' | 'paid';
export type ItemStatus = 'matched' | 'pending';

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  /** Marks simulated match used only in non-default demo lifecycle stages */
  isDemoSimulated?: boolean;
}

export interface RawOrderData {
  number: string;
  paymentStatus: RawPaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: 'RUB';
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export type ProcessingStageId =
  | 'received'
  | 'matching'
  | 'proposal_ready'
  | 'fulfillment'
  | 'completed';

export type PaymentStateId =
  | 'not_issued'
  | 'unpaid'
  | 'preliminary_paid'
  | 'paid';

export type BuyerActionLevel = 'none' | 'optional' | 'required';

export interface ProcessingStageMeta {
  id: ProcessingStageId;
  stepNumber: number;
  shortLabel: string;
  title: string;
  stepCaption: string;
}

export interface OrderViewModel {
  stageId: ProcessingStageId;
  stageIndex: number;
  isDefaultDataset: boolean;
  headlineStatus: string;
  summaryText: string;
  whatHappensNow: string;
  whatHappensNext: string;
  actionLevel: BuyerActionLevel;
  actionLabel: string;
  actionText: string;
  paymentState: PaymentStateId;
  paymentLabel: string;
  paymentHint: string;
  canTogglePayment: boolean;
  invoiceAvailable: boolean;
  invoiceScopeLabel: string;
  invoiceDownloadDisabledReason: string | null;
  items: OrderItem[];
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
  matchedUnits: number;
  pendingUnits: number;
  evaluatedTotalKopecks: number;
  isTotalPreliminary: boolean;
  pdfMatchesCurrentTotal: boolean;
  shippingGroups: Array<{ eta: string; count: number }>;
}
