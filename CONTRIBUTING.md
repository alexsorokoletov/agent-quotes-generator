# Contributing to agent-quotes

This project is small and deliberately so. Contributions are welcome, but the bar is high and the rules are strict. PRs that don't meet every requirement below will be closed without discussion.

## License

By opening a PR you agree your contribution is licensed under **GPL-3.0-or-later**, the same as the rest of the project. No CLA. No exceptions.

## Hard requirements (all of them, every PR)

### 1. Clear, self-contained intent

The PR description must state **what**, **why**, and **how to verify** in plain English. Fuzzy "improvements", "cleanup", or "refactor" PRs without a stated goal will be closed on sight.

### 2. Docs / demo artifact

Attach one of:

- A **screenshot** showing the before / after state, or
- A **short screen recording** (≤30s, gif or mp4) demonstrating the change.

PRs touching UI without a visual artifact will be closed. PRs touching behaviour without a recording or test output will be closed.

### 3. No dependency bumps

Do not upgrade, add, or remove runtime or dev dependencies. Security patches from maintainers are the only exception and must be clearly flagged in the title as `[security]`. If you think a dep needs to change, open an **issue first**.

### 4. Size limit

- ≤ **10 files** changed.
- ≤ **1000 lines** of combined additions + deletions.

Larger changes will be closed and asked to split. This is non-negotiable — it keeps review fast and revert safer.

### 5. `/code-review` proof

Every PR must run through the Claude Code `/code-review` skill before submission. Attach the verbatim output of the review (or a link to the gist) as a comment on the PR. PRs without attached review output will be closed.

### 6. Green verify

`pnpm verify` must pass locally (lint + format:check + types + unit + build + e2e prod). CI runs the same. If it's red, fix it before opening the PR.

### 7. Correct toolchain

- **Node ≥ 24** — enforced by `engines` + `engine-strict=true`. Your commits will be rejected on older Node.
- **pnpm ≥ 10** — pinned via `packageManager`. Use `corepack enable` after switching to Node 24; do not use npm or yarn.
- **No `.husky/pre-commit` edits** — the locked hook runs oxlint + oxfmt --check + test:unit. Don't bypass it with `--no-verify`.

## Stale PRs

- PRs with no author activity for **14 days** after a review comment will be auto-closed.
- PRs with unresolved CI failures for **7 days** will be auto-closed.
- Closed PRs can be reopened once the blocker is addressed — but only by the author.

## What's in scope

- Fixes to existing behaviour
- Accessibility improvements
- Platform-specific aspect presets (Threads, Square, Story, Portrait 4:5, etc.)
- Additional curated quotes for `/gallery`
- Performance work backed by measurements

## What's out of scope

- Rewrites or architecture churn
- New frameworks, build systems, or test runners
- Cosmetic "polish" with no measurable user impact
- Dependency version bumps (see rule 3)
- Marketing or analytics integrations

## Filing a good PR

1. Open an issue first for anything larger than a one-file fix.
2. Branch from `main`. One topic per branch.
3. Commit messages: imperative mood, no trailing period, no emoji, no co-author attribution.
4. Include a `Test plan:` section in the PR description with the exact commands you ran.
5. Run **`/contribute`** in Claude Code from the repo root — it walks your branch and prints a paste-friendly pass/fail checklist against every rule on this page. See [`.claude/skills/contribute/`](./.claude/skills/contribute/SKILL.md).
6. Attach the `/code-review` output.
7. Ping nobody. If the PR is good, it will be reviewed.

## Setting up locally

```bash
fnm use           # or: nvm use  — picks Node 24 from .nvmrc
corepack enable   # activates pinned pnpm
pnpm install
pnpm verify       # proves your env is green
```

## Questions

Open an issue. Do not DM.
