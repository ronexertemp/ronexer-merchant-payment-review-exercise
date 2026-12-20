import { useState } from 'react';
import { orders as demoOrders, paymentRecords as demoRecords } from './data/fixtures';
import type { Order, PaymentRecord } from './domain';
import { formatAmount } from './format';
import { reviewOrders } from './review/registry';

const views = ['Needs review', 'Orders', 'Payments'] as const;
type View = (typeof views)[number];

interface AppProps {
  orders?: Order[];
  records?: PaymentRecord[];
}

export function App({ orders = demoOrders, records = demoRecords }: AppProps) {
  const [view, setView] = useState<View>('Needs review');

  return (
    <main>
      <h1>Merchant Payment Review</h1>
      <nav aria-label="Views">
        {views.map((v) => (
          <button key={v} type="button" aria-current={v === view ? 'true' : undefined} onClick={() => setView(v)}>
            {v}
          </button>
        ))}
      </nav>
      {view === 'Needs review' && <NeedsReview orders={orders} records={records} />}
      {view === 'Orders' && <Orders orders={orders} />}
      {view === 'Payments' && <Payments records={records} />}
    </main>
  );
}

function NeedsReview({ orders, records }: Required<AppProps>) {
  const findings = reviewOrders(orders, records);
  return (
    <section aria-labelledby="needs-review-heading">
      <h2 id="needs-review-heading">Needs review</h2>
      {findings.length === 0 ? (
        <p>No orders need review.</p>
      ) : (
        <table>
          <caption>Orders whose payments need a Merchant check</caption>
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col" className="num">Order amount (IRT)</th>
              <th scope="col" className="num">Paid amount (IRT)</th>
              <th scope="col">Reason</th>
              <th scope="col">Payments</th>
            </tr>
          </thead>
          <tbody>
            {findings.map((f) => (
              <tr key={f.orderId}>
                <th scope="row">{f.orderId}</th>
                <td className="num">{formatAmount(f.orderAmountIrt)}</td>
                <td className="num">{formatAmount(f.paidAmountIrt)}</td>
                <td>
                  <ul>
                    {f.reasons.map((r) => (
                      <li key={r.ruleId}>{r.reason}</li>
                    ))}
                  </ul>
                </td>
                <td>{[...new Set(f.reasons.flatMap((r) => r.paymentIds))].join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function Orders({ orders }: { orders: Order[] }) {
  return (
    <section aria-labelledby="orders-heading">
      <h2 id="orders-heading">Orders</h2>
      <table>
        <caption>All orders</caption>
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col" className="num">Amount (IRT)</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.orderId}>
              <th scope="row">{o.orderId}</th>
              <td className="num">{formatAmount(o.amountIrt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Payments({ records }: { records: PaymentRecord[] }) {
  return (
    <section aria-labelledby="payments-heading">
      <h2 id="payments-heading">Payments</h2>
      <table>
        <caption>Every imported payment record, in import order</caption>
        <thead>
          <tr>
            <th scope="col">Record</th>
            <th scope="col">Payment</th>
            <th scope="col">Order</th>
            <th scope="col">Status</th>
            <th scope="col" className="num">Amount (IRT)</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.recordId}>
              <th scope="row">{r.recordId}</th>
              <td>{r.paymentId}</td>
              <td>{r.orderId}</td>
              <td>{r.status}</td>
              <td className="num">{formatAmount(r.amountIrt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
