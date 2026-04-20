# .claude/

Project-scoped Claude Code configuration for agent-quotes.

## Skills

- **`skills/contribute/`** — the `/contribute` skill. Gates a pending PR against every hard requirement in [../CONTRIBUTING.md](../CONTRIBUTING.md): size limits, dependency-bump policy, toolchain pinning, demo artifact, `/code-review` proof, and `pnpm verify` output. Read-only — it never edits files, commits, or opens PRs.

## Usage

In Claude Code, after running `claude` in the repo root, type `/contribute` and
the skill will walk your current branch and print a paste-friendly checklist for
your PR description.
