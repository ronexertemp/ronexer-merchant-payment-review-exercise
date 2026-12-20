# Payment data contract

Short reference for the demo data in `src/data/fixtures.ts` and the types in `src/domain.ts`.

## Order

| Field | Type | Notes |
|---|---|---|
| `orderId` | string | Unique. |
| `amountIrt` | integer | Amount the customer owes, in IRT. |

## Payment record (one imported row)

| Field | Type | Notes |
|---|---|---|
| `recordId` | string | Unique per imported row. Row key in the Payments view. |
| `paymentId` | string | Identifies one payment **attempt**. The same attempt can be imported more than once. |
| `orderId` | string | The order this attempt pays for. |
| `amountIrt` | integer | Attempt amount, in IRT. |
| `status` | `Succeeded` \| `Failed` \| `Pending` | Outcome of the attempt. |

## Rules of the data

- Repeated imports of the same `paymentId` always agree on `orderId`, `amountIrt` and `status`. Count them as **one** attempt.
- Only `Succeeded` attempts count as money received.
- This dataset has no status transitions, split payments or refunds.
- Fixtures hold raw imports only. Review findings are computed by the rules in `src/review/` and are never stored in the data.

## Review rules

A rule implements `ReviewRule` (`src/review/rule.ts`) and is registered in `reviewRules` (`src/review/registry.ts`). For each order, a rule receives the order and all of its imported rows, and returns either `null` (clear) or a short Merchant-facing reason and the payment IDs involved. The Needs review view shows each flagged order once, with every reason that applies.

Shipped rule: **amount mismatch.** The order has exactly one distinct successful attempt, and its amount differs from the order amount.
