# CI baseline (simulated example)

This is a **simulated** description of how the current `.github/workflows/verify.yml` behaves. It was not captured from a real run.

The workflow has one job, `verify`, which runs `npm ci` and `npm run verify` (lint, tests, build). It triggers on:

- `push` to any branch
- `pull_request` targeting `main`

## Scenario: updating an open PR

A developer has an open PR from `feature/rule` into `main`, in the same repository. They push one new commit to `feature/rule`.

| Event | Ref checked out | Job | Runs |
|---|---|---|---:|
| `push` | `feature/rule` at the new commit | `verify` | 1 |
| `pull_request` (`synchronize`) | `refs/pull/<n>/merge`: the new commit merged into `main` | `verify` | 1 |
| **Total for one update** | | | **2** |

Both runs execute the full quality suite for the same change. The PR run checks a merge ref, so its SHA can differ from the branch SHA, but it tests the same change, combined with the current `main`.

## Scenario: push to `main`

A PR is merged, or a commit is pushed to `main`.

| Event | Ref checked out | Job | Runs |
|---|---|---|---:|
| `push` | `main` | `verify` | 1 |

The default branch needs this run: it checks what was actually merged.

## Scenario: push to a branch with no open PR

| Event | Ref checked out | Job | Runs |
|---|---|---|---:|
| `push` | the branch | `verify` | 1 |
