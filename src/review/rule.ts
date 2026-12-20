import type { Order, PaymentRecord } from '../domain';

/** What a rule reports for one order. */
export interface RuleHit {
  /** Short, Merchant-friendly explanation. */
  reason: string;
  /** Payment attempts the Merchant should look at. */
  paymentIds: string[];
}

export interface ReviewRule {
  /** Stable id, e.g. 'amount-mismatch'. */
  id: string;
  /**
   * Inspect one order. `records` are every imported row for that order, in source
   * order, including repeated imports of the same attempt. Return null when clear.
   */
  check(order: Order, records: PaymentRecord[]): RuleHit | null;
}

