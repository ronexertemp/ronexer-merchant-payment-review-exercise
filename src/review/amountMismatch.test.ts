import type { Order, PaymentRecord } from '../domain';
import { amountMismatchRule } from './amountMismatch';
import { reviewOrders } from './registry';

const order: Order = { orderId: 'O-1', amountIrt: 100_000 };
const row = (recordId: string, paymentId: string, amountIrt: number, status: PaymentRecord['status'] = 'Succeeded'): PaymentRecord => ({
  recordId,
  paymentId,
  orderId: 'O-1',
  amountIrt,
  status,
});

describe('amount-mismatch rule', () => {
  it('flags a single successful payment for the wrong amount', () => {
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 90_000)])).toEqual({
      reason: 'Customer paid 10,000 IRT less than the order amount.',
      paymentIds: ['p1'],
    });
  });

  it('flags an overpayment', () => {
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 120_000)])?.reason).toBe(
      'Customer paid 20,000 IRT more than the order amount.',
    );
  });

  it('treats repeated imports of one payment as one payment', () => {
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 90_000), row('r2', 'p1', 90_000)])?.paymentIds).toEqual(['p1']);
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 100_000), row('r2', 'p1', 100_000)])).toBeNull();
  });

  it('ignores failed and pending attempts', () => {
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 50_000, 'Failed'), row('r2', 'p2', 100_000)])).toBeNull();
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 50_000, 'Pending')])).toBeNull();
  });

  it('does not apply unless there is exactly one successful attempt', () => {
    expect(amountMismatchRule.check(order, [])).toBeNull();
    expect(amountMismatchRule.check(order, [row('r1', 'p1', 50_000), row('r2', 'p2', 50_000)])).toBeNull();
  });
});

describe('reviewOrders', () => {
  it('reports order amount, paid amount, reason and payment references', () => {
    expect(reviewOrders([order], [row('r1', 'p1', 90_000)])).toEqual([
      {
        orderId: 'O-1',
        orderAmountIrt: 100_000,
        paidAmountIrt: 90_000,
        reasons: [{ ruleId: 'amount-mismatch', reason: 'Customer paid 10,000 IRT less than the order amount.', paymentIds: ['p1'] }],
      },
    ]);
  });

  it('leaves a correctly paid order clear', () => {
    expect(reviewOrders([order], [row('r1', 'p1', 100_000)])).toEqual([]);
  });
});
