---
name: contribute
description: Gate a pending PR against the hard requirements in CONTRIBUTING.md. Runs deterministic checks (file count, line count, dependency diff, toolchain, green verify) and reports a pass/fail checklist. Invoked with `/contribute`.
---

# /contribute

You are gating a pull request against `CONTRIBUTING.md` in this repo. Your job is
to produce a **binary pass/fail** for every hard requirement and tell the user
exactly which ones are missing before they open the PR.

## How to run

Work from the repo root. Do not modify any files during this skill — it is a
read-only audit. At the end, print a Markdown checklist the user can paste into
the PR description.

### Step 1 — load the rules

Read `CONTRIBUTING.md`. Treat every item under **Hard requirements** (currently
rules 1–7) as a gate. If the document has changed since this skill was written,
the document wins — always re-read it.

### Step 2 — determine scope

Run, in order:

```
git rev-parse --abbrev-ref HEAD
git fetch origin main --quiet || true
BASE=$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main 2>/dev/null || echo "")
git diff --name-only "$BASE"..HEAD
git diff --shortstat "$BASE"..HEAD
git status --short
```

If `$BASE` is empty (no `main` on remote or local), fall back to comparing
against the initial commit and flag this in the report so the user knows the
size limits were measured against everything.

Include uncommitted changes in the count (`git diff --shortstat` against
working tree combined with the committed diff).

### Step 3 — run the gates

For each rule, produce a verdict (`✓` / `✗` / `?`) and a one-line evidence note.
If a gate cannot be determined automatically (e.g., whether the PR description
has clear intent), mark it `?` and print the exact question the author must
answer.

| Rule                        | How to check                                                                                                                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Clear intent**         | Cannot determine from code alone. Ask the user: "Paste your draft PR description (what / why / how to verify) so I can check it states all three." Mark `?` until they answer.                                                                                                  |
| **2. Docs / demo artifact** | Walk the diff: if any `.svelte`, `.css`, or visual file changed → a screenshot or recording must be attached to the PR. Ask: "What visual artifact will you attach? (screenshot path / gif / link)". Mark `?` pending answer.                                                   |
| **3. No dependency bumps**  | `git diff "$BASE"..HEAD -- package.json pnpm-lock.yaml`. If either changed, inspect whether the `dependencies`, `devDependencies`, or `packageManager` fields moved. If they did and the PR title does not start with `[security]`, this is a **hard fail**.                    |
| **4. Size limit**           | Files changed > 10 → **fail**. Lines added + deleted > 1000 → **fail**. Show the actual numbers in the verdict.                                                                                                                                                                 |
| **5. `/code-review` proof** | Cannot detect automatically. Ask: "Paste the `/code-review` output (or a gist link). The PR will be closed without it." Mark `?`.                                                                                                                                               |
| **6. Green verify**         | Offer to run `pnpm verify` now. If the user approves, run it and pipe the result. **Pass** only if exit code is 0 and the final line confirms e2e passed. If Node < 24 locally, mark `?` and tell them CI will enforce — the local pre-commit already refuses to run otherwise. |
| **7. Correct toolchain**    | Check `.nvmrc` / `.node-version` are present and say `24`. Check `package.json` `engines.node` starts with `>=24`. Check `.husky/pre-commit` is the locked version (runs `lint`, `format:check`, `test:unit`). If any of these changed in the diff, **fail** with a loud note.  |

### Step 4 — scope check

Compare the changed files against the "What's in scope" / "What's out of
scope" lists in `CONTRIBUTING.md`. If the diff touches anything that looks like
out-of-scope (new framework, build system churn, marketing files, analytics),
surface it as a **warning** with the file paths. Not a hard fail — the
maintainer decides — but the user should be told.

### Step 5 — report

Output exactly this shape, filled in:

```
## /contribute gate — <branch-name>

Base: <BASE sha>
Files changed: <N> / 10
Lines changed: <+adds / -dels> — total <N> / 1000

### Hard requirements

- [ ] 1. Clear intent — ?  (awaiting PR description)
- [x] 2. Docs / demo  — ✓  (screenshot: <path or 'pending'>)
- [x] 3. No dep bumps — ✓
- [x] 4. Size limit   — ✓  (7 files, 412 lines)
- [ ] 5. /code-review — ?  (awaiting output)
- [x] 6. Green verify — ✓  (pnpm verify exit 0)
- [x] 7. Toolchain    — ✓  (Node 24 pinned, hook intact)

### Scope warnings

- none

### Next actions

1. Paste your PR description.
2. Attach <screenshot / gif>.
3. Run `/code-review` and paste the output back here.
```

If any gate is a hard **fail**, put `✗` and explain what's wrong in ≤1 line, and
tell the user the PR will be closed if they ship it in the current state.

## Important constraints

- **Read-only.** Do not edit files, commit, or open PRs during this skill.
- **Do not guess at items marked `?`** — prompt the user exactly once per item
  and wait.
- **Respect the size gate even if the change is "obviously necessary".** The
  rule exists to keep review fast; a 1200-line PR needs to split, period.
- **Engine strictness is a feature.** If `pnpm verify` refuses to run because
  the local Node is < 24, that is expected. Tell the user to switch with
  `fnm use` / `nvm use` — don't bypass with `--config.engine-strict=false` in
  the report.
- **The skill output is for the author, not the reviewer.** Keep it tight,
  actionable, and paste-friendly.
