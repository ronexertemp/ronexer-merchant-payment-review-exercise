# Token-usage replay

`npm run usage -- <context-plan.json>` prints a **synthetic input-token estimate** for a context plan: the cost of handing the listed context to each step of a rule-change workflow.

```sh
npm run usage -- evidence/context-baseline.json                # price one plan (baseline: 11,400)
npm run usage -- --compare evidence/context-candidate.json     # the exercise comparison
```

**The exercise comparison.** `--compare` prices your plan and the fixed baseline, then prints each stage side by side with the difference and both totals. Your plan must list exactly the stages `plan`, `implement` and `verify`, once each and in that order. A missing, repeated, extra or out-of-order stage exits nonzero. Without `--compare`, the tool prices any plan, whatever its stages.

## The model

- A **context plan** is a JSON file with a list of `stages`. Each stage has a `stage` name and a list of `reads`. An optional top-level `description` is ignored by the tool.
- Each read is charged the weight in `token-catalog.json`. A source read in two stages, or twice in one stage, is charged each time. Stages are treated as separate steps that do not share context.
- The tool rejects unknown source names and malformed plans with a nonzero exit.
- This is a **replay estimate**, not a measurement. It counts input context only. It excludes output tokens, prompt caching and anything not listed in the plan. It does not instrument any AI agent.
- The weights and `context-baseline.json` are fixed so that every submission is compared on the same scale. Do not edit them. Write your own plan in a new file.

## Context sources

| Source | Weight | What it stands for |
|---|---:|---|
| `task` | 200 | The rule brief or issue being worked on, for example section 2 of the README. |
| `payment-contract` | 600 | `docs/payment-contract.md`. |
| `rule-code` | 900 | `src/domain.ts` and the non-test files in `src/review/`. |
| `tests` | 700 | The test files: `src/**/*.test.ts(x)`. |
| `ui` | 1200 | `src/App.tsx` and `src/styles.css`. |
| `full-test-log` | 1800 | The complete console output of `npm run verify`. |
| `test-summary` | 100 | A compact summary of the whole `npm run verify` gate, not only the test step. See below. |

### What `test-summary` stands for

Despite its name, `test-summary` stands for a summary of the **full verification gate**: lint, tests, and type-check/build. A summary priced as `test-summary` must report:

- the original exit code of `npm run verify`, which is also the gate's result;
- each step (lint, tests, type-check/build) as passed, failed, or skipped;
- which step failed, and which later steps were skipped because `npm run verify` stops at the first failure.

Passing tests followed by a failing build is a failing gate, and the summary must say so. When the gate fails, the detailed log can still be read to diagnose the failure.

The catalog only prices context. It does not produce a summary or decide what a workflow reads. Whether your Skill uses a summary, how it produces one, and when it reads more are part of the Skill you design. Section 1 of the main README states the same requirements for a gate that prints a summary.

## Baseline

`context-baseline.json` describes the path in which every step reads its full working context:

| Stage | Reads | Tokens |
|---|---|---:|
| `plan` | task, payment-contract, rule-code, tests, ui | 3,600 |
| `implement` | task, payment-contract, rule-code, tests, ui | 3,600 |
| `verify` | task, payment-contract, rule-code, tests, full-test-log | 4,200 |
| **Total** | | **11,400** |

A plan describes one path through the workflow. If your workflow reads more context only in some situations, such as when a check fails, describe the usual path in the plan and explain the other path in your Skill and PR.
