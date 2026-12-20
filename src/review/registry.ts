import type { Order, PaymentRecord } from '../domain';
import { amountMismatchRule } from './amountMismatch';
import type { ReviewRule, RuleHit } from './rule';

/** Register review rules here. Findings list reasons in this order. */
export const reviewRules: ReviewRule[] = [amountMismatchRule];

export interface ReviewFinding {
  orderId: string;
  orderAmountIrt: number;
  /** Sum of distinct successful attempts. */
  paidAmountIrt: number;
  reasons: (RuleHit & { ruleId: string })[];
}

/** One finding per order that at least one rule flags, in order-list order. */
export function reviewOrders(
  orders: Order[],
  records: PaymentRecord[],
  rules: ReviewRule[] = reviewRules,
): ReviewFinding[] {
  const findings: ReviewFinding[] = [];
  for (const order of orders) {
    const orderRecords = records.filter((r) => r.orderId === order.orderId);
    const reasons = rules.flatMap((rule) => {
      const hit = rule.check(order, orderRecords);
      return hit ? [{ ruleId: rule.id, ...hit }] : [];
    });
    if (reasons.length === 0) continue;

    const succeededAmounts = new Map(orderRecords.filter((r) => r.status === 'Succeeded').map((r) => [r.paymentId, r.amountIrt]));
    const paidAmountIrt = [...succeededAmounts.values()].reduce((sum, amount) => sum + amount, 0);
    findings.push({ orderId: order.orderId, orderAmountIrt: order.amountIrt, paidAmountIrt, reasons });
  }
  return findings;
}
