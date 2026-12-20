import { orders, paymentRecords } from './fixtures';

// Contract checks (docs/payment-contract.md). These hold for any data you add.
describe('demo fixtures', () => {
  it('has unique order ids and record ids', () => {
    expect(new Set(orders.map((o) => o.orderId)).size).toBe(orders.length);
    expect(new Set(paymentRecords.map((r) => r.recordId)).size).toBe(paymentRecords.length);
  });

  it('uses integer IRT amounts', () => {
    for (const { amountIrt } of [...orders, ...paymentRecords]) {
      expect(Number.isInteger(amountIrt)).toBe(true);
    }
  });

  it('links every payment record to a known order', () => {
    const orderIds = new Set(orders.map((o) => o.orderId));
    for (const r of paymentRecords) expect(orderIds).toContain(r.orderId);
  });

  it('keeps repeated imports of an attempt consistent', () => {
    const first = new Map<string, (typeof paymentRecords)[number]>();
    for (const r of paymentRecords) {
      const seen = first.get(r.paymentId);
      if (!seen) {
        first.set(r.paymentId, r);
        continue;
      }
      expect({ orderId: r.orderId, amountIrt: r.amountIrt, status: r.status }).toEqual({
        orderId: seen.orderId,
        amountIrt: seen.amountIrt,
        status: seen.status,
      });
    }
  });
});
