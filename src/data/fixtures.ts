import type { Order, PaymentRecord } from '../domain';

// Synthetic demo data. Raw imports only: findings are computed, never stored here.

export const orders: Order[] = [
  { orderId: 'ORD-101', amountIrt: 320_000 },
  { orderId: 'ORD-102', amountIrt: 500_000 },
  { orderId: 'ORD-103', amountIrt: 500_000 },
  { orderId: 'ORD-104', amountIrt: 500_000 },
  { orderId: 'ORD-105', amountIrt: 275_000 },
  { orderId: 'ORD-106', amountIrt: 180_000 },
  { orderId: 'ORD-107', amountIrt: 410_000 },
  { orderId: 'ORD-108', amountIrt: 350_000 },
];

// Source (import) order, as received.
export const paymentRecords: PaymentRecord[] = [
  { recordId: 'R01', paymentId: 'PAY-11', orderId: 'ORD-101', amountIrt: 320_000, status: 'Succeeded' },
  { recordId: 'R02', paymentId: 'PAY-21', orderId: 'ORD-102', amountIrt: 500_000, status: 'Succeeded' },
  { recordId: 'R04', paymentId: 'PAY-31', orderId: 'ORD-103', amountIrt: 450_000, status: 'Succeeded' },
  { recordId: 'R05', paymentId: 'PAY-41', orderId: 'ORD-104', amountIrt: 500_000, status: 'Succeeded' },
  { recordId: 'R07', paymentId: 'PAY-51', orderId: 'ORD-105', amountIrt: 275_000, status: 'Failed' },
  { recordId: 'R09', paymentId: 'PAY-61', orderId: 'ORD-106', amountIrt: 180_000, status: 'Pending' },
  { recordId: 'R03', paymentId: 'PAY-21', orderId: 'ORD-102', amountIrt: 500_000, status: 'Succeeded' },
  { recordId: 'R06', paymentId: 'PAY-42', orderId: 'ORD-104', amountIrt: 500_000, status: 'Succeeded' },
  { recordId: 'R08', paymentId: 'PAY-52', orderId: 'ORD-105', amountIrt: 275_000, status: 'Succeeded' },
  { recordId: 'R10', paymentId: 'PAY-71', orderId: 'ORD-107', amountIrt: 410_000, status: 'Succeeded' },
  { recordId: 'R11', paymentId: 'PAY-81', orderId: 'ORD-108', amountIrt: 350_000, status: 'Pending' },
  { recordId: 'R12', paymentId: 'PAY-82', orderId: 'ORD-108', amountIrt: 350_000, status: 'Succeeded' },
];
