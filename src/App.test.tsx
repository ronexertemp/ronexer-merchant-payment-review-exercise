import { fireEvent, render, screen, within } from '@testing-library/react';
import { App } from './App';
import { orders, paymentRecords } from './data/fixtures';

describe('dashboard', () => {
  it('opens on Needs review and flags the amount mismatch on ORD-103', () => {
    render(<App />);
    const section = screen.getByRole('region', { name: 'Needs review' });
    const row = within(section).getByRole('row', { name: /ORD-103/ });
    within(row).getByText('500,000');
    within(row).getByText('450,000');
    within(row).getByText('Customer paid 50,000 IRT less than the order amount.');
    within(row).getByText('PAY-31');
    expect(within(section).queryByText('ORD-101')).toBeNull();
  });

  it('lists every order', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Orders' }));
    const section = screen.getByRole('region', { name: 'Orders' });
    // header row + one row per order
    expect(within(section).getAllByRole('row')).toHaveLength(orders.length + 1);
  });

  it('lists every imported payment row, including repeated imports', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Payments' }));
    const section = screen.getByRole('region', { name: 'Payments' });
    expect(within(section).getAllByRole('row')).toHaveLength(paymentRecords.length + 1);
    expect(within(section).getAllByText('PAY-21')).toHaveLength(2);
  });

  it('marks the current view for assistive technology', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Needs review' }).getAttribute('aria-current')).toBe('true');
  });

  it('shows an empty state when nothing needs review', () => {
    render(<App orders={[{ orderId: 'X-1', amountIrt: 1 }]} records={[]} />);
    screen.getByText('No orders need review.');
  });
});
