// Data contract: see docs/payment-contract.md

export type PaymentStatus = 'Succeeded' | 'Failed' | 'Pending';

export interface Order {
  orderId: string;
  /** Integer amount in IRT. */
  amountIrt: number;
}

/** One imported row. The same payment attempt (paymentId) may be imported more than once. */
export interface PaymentRecord {
  /** Unique per imported row. */
  recordId: string;
  /** Identifies one payment attempt. */
  paymentId: string;
  orderId: string;
  /** Integer amount in IRT. */
  amountIrt: number;
  status: PaymentStatus;
}
