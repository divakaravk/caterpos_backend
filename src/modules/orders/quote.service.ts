export interface QuoteItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface ExtraCharge {
  label: string;
  amount: number;
}

export interface QuoteInput {
  items: QuoteItem[];
  headCount?: number;
  taxPercent?: number;
  serviceCharge?: number;
  extraCharges?: ExtraCharge[];
}

export interface QuoteResult {
  subtotal: number;
  taxAmount: number;
  serviceCharge: number;
  extraChargesTotal: number;
  totalAmount: number;
  perHeadRate?: number;
  breakdown: Array<{ itemName: string; quantity: number; unitPrice: number; totalPrice: number }>;
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  const breakdown = input.items.map((item) => ({
    itemName: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    totalPrice: roundTo2(item.quantity * item.unitPrice),
  }));

  const subtotal = roundTo2(breakdown.reduce((sum, b) => sum + b.totalPrice, 0));
  const taxPercent = input.taxPercent ?? 0;
  const taxAmount = roundTo2((subtotal * taxPercent) / 100);
  const serviceCharge = roundTo2(input.serviceCharge ?? 0);
  const extraChargesTotal = roundTo2((input.extraCharges ?? []).reduce((s, e) => s + e.amount, 0));
  const totalAmount = roundTo2(subtotal + taxAmount + serviceCharge + extraChargesTotal);
  const perHeadRate = input.headCount && input.headCount > 0 ? roundTo2(totalAmount / input.headCount) : undefined;

  return { subtotal, taxAmount, serviceCharge, extraChargesTotal, totalAmount, perHeadRate, breakdown };
}

function roundTo2(n: number): number {
  return Math.round(n * 100) / 100;
}
