# Scoring rubric

**Exercise score = (PR score out of 100 × 0.80) + conversation score out of 20.**

Every submission is scored with the same weights and evidence, whichever AI coding agent the candidate used. A Ronexer reviewer applies these criteria and uses Claude Code to help, including following the submitted Skill on a second, different rule. The criteria below are the only ones. There are no hidden score caps, and no extra credit for length, polish, a particular agent, or a particular token reduction. Working pieces earn partial credit. Partial evidence earns proportionate credit within the published criterion it belongs to; the absence of evidence is not itself credited. Observed results and estimates are scored separately, so label which is which.

## PR (out of 100)

| Criterion | Points | Full-credit evidence | Partial-credit signal |
|---|---:|---|---|
| Workflow and Skill design | 30 | A teammate can invoke the Skill with a different rule brief and follow it without rewriting it. It is kept in the repository as readable text in any agent-neutral form (a skill, instructions or rules, or a custom command), and the PR gives its location and enough information to follow it with Claude Code. No Claude Code-specific file or second implementation is required. Its inputs, context, steps, decisions left to the human, and definition of done are clear and not tied to this rule's IDs or conditions. Its gate is executable, a failed gate prevents declaring completion, and the fix-and-resume path is specific. If the gate summarizes its output, the summary keeps the original `npm run verify` exit code and reports each step's result. The PR shows the Skill was used and describes one proposal from the candidate's AI agent that the candidate accepted, changed, or rejected, and the evidence behind that decision. | Clear steps for this issue, but the next user must guess inputs, the instructions assume this rule, or the evidence of how the agent's proposal was evaluated is thin. |
| Merchant judgment and feature correctness | 30 | The support message becomes a clear rule. A true double charge is flagged once, with the payment IDs Finance needs. Look-alike cases do not create false positives. The rule, UI, tests, and PR explanation handle ORD-108 consistently. Its two distinct attempts are `Succeeded` and `Pending`, so the data confirms one successful payment: leaving the order clear or flagging it for follow-up can both earn full credit, while presenting it as a confirmed double charge or telling the Merchant to refund a particular payment on this evidence is a correctness error. Amount mismatch still works. The failing check before the fix and the passing check after it are shown. | The common case works, but a decision is implicit or unexplained, an edge case or regression check is missing, or the reason is unclear to a Merchant. |
| CI mechanics | 15 | The event change removes the redundant run and keeps the full PR and default-branch checks, which still report failures. The before/after counts agree with the YAML and are labelled observed or expected. | CI works on the happy path, but duplicate work or lost coverage is unexplained. |
| Token usage and optimization | 15 | Both replay totals reproduce with the supplied tool and fixed weights. The candidate locates the waste, makes the corresponding change in the Skill, distinguishes estimates from telemetry, and shows that verification still catches the regression from section 2. The size of the reduction is not scored. | A useful hypothesis or number, but the comparison is incomplete or inconsistent with the Skill. |
| Scope control and handoff | 10 | A concise, runnable PR states the main tradeoff, verification steps, and any unfinished work. A reviewer can repeat the checks without private context. | Working pieces exist but reproduction requires guesswork, evidence the PR relies on is incomplete, or unrelated work obscures the change. |

## Conversation (out of 20)

A 15–20 minute conversation about your submitted PR. You can refer to the PR throughout. Each criterion is scored on what you explain in the call. An explanation with incomplete supporting evidence earns proportionate credit within the relevant criterion.

| Criterion | Points | Evidence for full credit |
|---|---:|---|
| Evaluating the AI agent's work | 8 | Identifies one suggestion and points to the evidence used to accept, change, or reject it. |
| Merchant decision | 6 | Explains what the records confirm for ORD-108 and why the chosen dashboard behavior is appropriate for the Merchant. |
| Verification | 6 | Identifies the check that caught the regression and uses the PR evidence to explain its failing and passing results. |
