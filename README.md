# Merchant Payment Review

### The business in two minutes

A **Merchant** is a business that sells online, such as a shop. Customers place orders on the Merchant's site and pay through a **payment provider**, a company that charges the customer's card and moves the money to the Merchant. The Merchant never handles card details. Instead, the provider sends the Merchant a list of every payment attempt it processed, and that list is imported into this app.

```
Customer ──places an order──▶ Merchant (online shop)
    │
    └──pays──▶ Payment provider ──payment records──▶ this dashboard, used by the Merchant
```

The Merchant's question each evening: **does the money we received for each order look right?** When it does not, someone has to act, for example by refunding a customer or contacting them. This dashboard finds those orders so the Merchant does not have to compare two lists by hand. That end-of-day check is the **review**. Orders that have not been paid at all are not covered by the dashboard yet.

The records are not always tidy:

- A customer can try to pay more than once. Some attempts **fail** (for example, a card is declined), and some stay **pending** (no final answer yet). Only a **successful** attempt means money arrived.
- The provider can send the same attempt twice. Each import becomes its own row, but it is still one attempt.

| Term | Meaning here |
|---|---|
| Order | What the customer bought, and the amount they owe. |
| Payment attempt | One try at paying for an order. Identified by `paymentId`. |
| Payment record | One imported row describing an attempt. Identified by `recordId`. Several records can describe the same attempt. |
| IRT | Iranian toman, the currency of the amounts. Amounts are always whole numbers. |
| Review rule | One check that flags an order and gives the Merchant a short reason and the payments involved. |

The app reads synthetic data only. It has no real payments, customers or provider connection. [docs/payment-contract.md](docs/payment-contract.md) defines the data precisely.

### Your task

The dashboard already flags an order when its single successful payment has the wrong amount. Your teammates will add more review rules over the coming weeks. **Use an AI coding agent to build a repeatable workflow for adding a rule, then use it to deliver this week's rule.** Work on your own and make the product decisions yourself.

**AI agent.** You may use any AI coding agent. Claude Code is Ronexer's preferred agent, and Ronexer provides a dedicated Claude Code account after hiring, but you do not need a personal Claude Code subscription for this exercise. Your choice of agent does not change your score.

**Time.** Reply to the invitation email with your PR link within **24 hours from the time Ronexer sends you the repository link**. You decide when to work and how much time to spend within that window. If you run short on time, submit what works and note what you would do next.

**After you submit.** A Ronexer reviewer scores every submission with [RUBRIC.md](RUBRIC.md), using Claude Code to help, and follows your Skill with Claude Code on a second, different rule. You do not take part in that check or prepare for it. Your follow-up is a **15–20 minute conversation about your submitted PR**, and you can refer to the PR throughout. We'll ask about one suggestion from your AI agent that you accepted, changed, or rejected and the evidence behind that decision, why you chose your behavior for ORD-108, and which check caught the regression.

**Scoring.** Exercise score = 0.80 × PR score (out of 100) + conversation score (out of 20, split 8/6/6). Both sets of criteria are in RUBRIC.md, and there are no hidden score caps.

### Start here

Open the [Ronexer exercise repository](https://github.com/ronexertemp/ronexer-merchant-payment-review-exercise) and choose **Use this template → Create a new repository**. Make it **private** under your account, and invite the GitHub reviewer named in your invitation as a collaborator. Clone your repository, open the project directory, and use Node.js **24** (LTS; see `.nvmrc`) and npm. From the project root:

```sh
npm ci
npm test
npm run dev
```

Open the URL Vite prints. Once you can see the starter dashboard and `npm test` has passed on the unmodified code, you are ready to start. The app, checks, and token replay run locally with synthetic data and no API keys.

### 1. Create a Skill a teammate can reuse

Use your AI agent to author a reusable workflow for adding a review rule. We call it the **Skill**. Write it in whatever form your agent supports (for example a skill, a rules or instructions file, or a custom command), and keep it in the repository as plain text that a teammate using a different agent could still read and follow. The reviewer follows it with Claude Code using only the repository and your PR, so name the file to start from. You do not need a Claude Code-specific file or a second version of the Skill.

Make it usable for a new rule described in a short issue. Show how to invoke it, what input it needs, what belongs in context, what the human decides, which steps run, and what evidence counts as done. Include an executable verification gate, meaning a command whose exit code decides whether the work is done, and explain what happens on failure and where to resume after a fix. If your gate prints a compact summary instead of the full output, the summary must cover the whole `npm run verify` gate: keep its original exit code, report lint, tests, and type-check/build as passed, failed, or skipped, and name the step that failed. Passing tests followed by a failing build is a failing gate. The detailed log stays available when the gate fails. `evidence/README.md` describes the same summary as the `test-summary` context source. Use the Skill on the rule below. A single-agent design is perfectly acceptable.

Keep the Skill's instructions general enough for the next rule. You do not need to implement a second rule.

### 2. Deliver a small change the Merchant can use

This message came in today from the Merchant's support lead:

> A customer emailed us yesterday, upset: they were charged twice for order ORD-104. We only found out because they complained. Can the dashboard catch this before the customer does? Finance needs to see which payments are involved so they can refund the extra one.
>
> Also, last week a customer's payment sat on Pending for a long time, so they paid again. I'm not sure whether that should show up too.

Turn this into a review rule. You decide what exactly counts, what the Merchant sees, and how to treat the Pending case. ORD-108 in the demo data is an example of that case: it has one confirmed successful payment and a separate pending attempt. There is no single right answer for it. Leaving ORD-108 clear and flagging it for follow-up can both earn full credit when your rule, UI, tests, and PR handle it consistently. State each decision and its reason in your PR. Keep the existing amount-mismatch behavior unchanged. Your rule must work with any IDs and amounts, not only the demo data.

Add regression tests for a true double charge and for at least one case that looks like one but is not. Capture a failing check before your fix and the passing result afterward. A brief command and result for each is enough. This failing check is "the regression" referred to in section 4.

### 3. Improve one CI mechanic

Our `verify` job can run twice when a commit updates an open PR. Use `evidence/ci-baseline.md` and the workflow YAML to find out why. Change CI so that updates to an open PR targeting the default branch run the full suite once, and pushes to the default branch still run it once. These checks must still report failures. Independent feature-branch pushes without an open PR may skip verification.

In your PR, show runs **before and after** for an open-PR update and a default-branch push. Count a run as one execution of the `verify` job's quality suite. Point to the YAML change that explains your counts. To observe the before case, open a draft PR into `main` inside your private repository before you change the workflow. If Actions is unavailable in your repository, use the event scenarios and the local verification command, and label the CI counts as expected rather than observed.

### 4. Review token usage and improve the workflow

Run the supplied baseline. Identify one avoidable source of token usage. Apply a specific context decision to the Skill and add `evidence/context-candidate.json` describing the same successful rule-change path with that decision in place. Keep the baseline's three stages, `plan`, `implement` and `verify`, so the totals are comparable. Run `npm run usage -- --compare evidence/context-candidate.json`. It checks your stages and prices your plan against the fixed baseline. Report both totals, the difference, and what the Skill does if it actually needs omitted detail to diagnose a failure.

Label these numbers **synthetic input-token estimates**. Real usage measurements from comparable runs are optional. Explain how you checked that the leaner workflow still catches the regression from section 2. We score the reasoning, reproducibility, and preserved quality. There is no target number or percentage reduction.

### Submit

Open a PR from your feature branch into `main` in your private repository, make sure the reviewer named in your invitation can open it, and reply to the invitation email with the PR link. In the description, include:

- Where the Skill lives, which agent you used, how to invoke the Skill on this rule, and anything else a reviewer needs to follow it with Claude Code.
- One proposal from your AI agent that you accepted, changed, or rejected, and the evidence behind your decision.
- Your decisions from section 2 and why, how the new finding helps a Merchant, and one thing you deliberately left out.
- The failing and passing check, the CI comparison, and the token comparison. Link to files or use short outputs. Full chat transcripts are unnecessary.
- The final result of `npm run verify`, anything unfinished, and what you would try next.

A short, clear description is enough. Length and polish are not scored for their own sake.

The scoring criteria are in [RUBRIC.md](RUBRIC.md).

### Reference

| Command | What it does |
|---|---|
| `npm run dev` | Start the dashboard. |
| `npm test` | Run the tests once. |
| `npm run lint` | Lint. |
| `npm run build` | Type-check and build. |
| `npm run verify` | Lint, test and build, stopping at the first failure. |
| `npm run usage -- <plan.json>` | Price any context plan. See `evidence/README.md`. |
| `npm run usage -- --compare <plan.json>` | Compare your plan with the fixed baseline. |

Where things are: data contract in `docs/payment-contract.md`, demo data in `src/data/fixtures.ts`, rule interface in `src/review/rule.ts`, rule registry in `src/review/registry.ts`, shipped rule in `src/review/amountMismatch.ts`, dashboard in `src/App.tsx`, CI in `.github/workflows/verify.yml`, CI and token evidence in `evidence/`.
