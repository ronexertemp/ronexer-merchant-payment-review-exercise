import { formatIrt } from '../format';
import type { ReviewRule } from './rule';

/** Exactly one distinct successful attempt, and its amount differs from the order amount. */
export const amountMismatchRule: ReviewRule = {
  id: 'amount-mismatch',
  check(order, records) {
    // Repeated imports of an attempt agree (docs/payment-contract.md), so keep one row per paymentId.
    const succeeded = new Map(records.filter((r) => r.status === 'Succeeded').map((r) => [r.paymentId, r]));
    if (succeeded.size !== 1) return null;
    const [payment] = [...succeeded.values()] as [(typeof records)[number]];
    if (payment.amountIrt === order.amountIrt) return null;

    const diff = payment.amountIrt - order.amountIrt;
    const direction = diff < 0 ? 'less' : 'more';
    return {
      reason: `Customer paid ${formatIrt(Math.abs(diff))} ${direction} than the order amount.`,
      paymentIds: [payment.paymentId],
    };
  },
};
