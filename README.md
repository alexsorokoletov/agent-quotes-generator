[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](./LICENSE)

# agent-quotes

Static, client-only site that generates terminal-style screenshot quotes of Claude Code, Codex, and OpenCode output. Built with SvelteKit + `adapter-static`, deployed to Cloudflare Pages. Everything runs in the browser — nothing is uploaded.

## What it does

- Pick an agent (Claude Code default), paste the response, and the preview updates live.
- Sanitizer scrubs the trailing whitespace, NBSPs, ANSI escapes, braille spinners, zero-width chars, and gutter markers that coding agents leak when you copy from their TUI.
- Export: **PNG download**, **copy PNG to clipboard**, or **share via URL hash** (state is compressed into the fragment).
- Default glyph is a star; switch to the agent's logo mark instead.
- Optional prompt line above the response. Optional watermark (default on).
- Backgrounds: gradient presets, solid color picker, or fully transparent card.

## Toolchain (locked)

- **Node ≥ 24** — enforced by `engines` + `engine-strict=true`. Use [fnm](https://github.com/Schniz/fnm) or [nvm](https://github.com/nvm-sh/nvm); `.nvmrc` / `.node-version` both pin to `24`.
- **pnpm ≥ 10** — `packageManager` field pins the exact version; pnpm is auto-activated by corepack on Node 24.
- **oxlint** for linting, **oxfmt** for formatting — both configured in `.oxlintrc.json` / `.oxfmtrc.json`.
- **husky** pre-commit runs `oxlint + oxfmt --check + test:unit` on every commit.

## Getting started

```bash
fnm use           # or: nvm use          — picks Node 24 from .nvmrc
corepack enable   # activates the pinned pnpm
pnpm install
pnpm dev          # http://localhost:5173
```

## Scripts

| Script               | What it runs                                                                        |
| -------------------- | ----------------------------------------------------------------------------------- |
| `pnpm dev`           | Vite dev server                                                                     |
| `pnpm build`         | Static build → `build/`                                                             |
| `pnpm preview`       | Serve the built output on `:4173`                                                   |
| `pnpm check`         | `svelte-kit sync` + `svelte-check`                                                  |
| `pnpm lint`          | oxlint                                                                              |
| `pnpm lint:fix`      | oxlint with `--fix`                                                                 |
| `pnpm format`        | oxfmt — rewrite files                                                               |
| `pnpm format:check`  | oxfmt — fail if any file isn't formatted                                            |
| `pnpm test:unit`     | Vitest (unit + component)                                                           |
| `pnpm test:e2e`      | Playwright against `pnpm dev`                                                       |
| `pnpm test:e2e:prod` | Playwright against `pnpm build && pnpm preview`                                     |
| `pnpm verify`        | lint + format:check + check + test:unit + build + test:e2e:prod — one command, full |

## TDD-first

Every feature landed red → green. The test inventory:

- `src/lib/sanitize.test.ts` — 32 tests, one per pipeline step + integration + fixture coverage.
- `src/lib/state.test.ts`, `share.test.ts`, `agents.test.ts`, `markdown.test.ts` — unit tests for defaults, codec roundtrip, registry, and the marked + shiki pipeline.
- `src/lib/components/*.test.ts` — component tests via `@testing-library/svelte`, asserting accessible roles/names and keyboard behavior.
- `src/lib/export/export.test.ts` — exporter seams mocked.
- `tests/e2e/` — Playwright suites:
  - `smoke.spec.ts` — landing is screenshot-ready in zero clicks; "Copy as PNG" works in one click.
  - `share-url.spec.ts` — hash roundtrips state.
  - `a11y.spec.ts` — `@axe-core/playwright` across multiple app states.
  - `font-scale.spec.ts` — 4 root font sizes × 4 zoom levels = 16 cases, no overflow.
  - `responsive.spec.ts` — 360 / 768 / 1280 / 1920 viewports.

`pnpm verify` is the single CLI the project stakes its correctness on.

## Architecture

- `src/lib/sanitize.ts` — pure pipeline, no state, tested per step.
- `src/lib/state.ts` — plain types + `DEFAULT_STATE` + `normalizeState` (pure).
- `src/lib/state.svelte.ts` — runes store that wraps the above + URL-hash sync.
- `src/lib/share.ts` — versioned `lz-string` codec, falls back to defaults on malformed / unknown-version payloads.
- `src/lib/markdown.ts` — `marked` + `shiki` (bash / ts / js / json / md / py / go), HTML in source is escaped.
- `src/lib/components/` — `TerminalCard`, `QuoteBody`, `ControlPanel`, `BackgroundPicker`.
- `src/lib/export/` — `modern-screenshot`-backed PNG download + clipboard write, with a test seam for mocking renderers.

## A11y & font scaling

Non-negotiables, tested in `tests/e2e/a11y.spec.ts` and `font-scale.spec.ts`:

- All sizing in `rem` / `em`, no raw `px` for type / spacing.
- Layout uses logical properties + container queries.
- Form controls have proper labels / roles; `role="switch"` toggles announce correctly.
- Focus rings are visible (`outline: 2px solid #60a5fa`).
- Card + buttons survive root-font 12 → 24 px × zoom 0.75 → 2.

## Cloudflare Pages deploy

The build output (`build/`) is fully static. Either:

1. **Via dashboard:** connect this repo to Cloudflare Pages, set build command `pnpm build` and output directory `build`.
2. **Via CLI:** `npx wrangler pages deploy build` (requires `wrangler` login). `wrangler.toml` already points Pages at `build/`.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Short version: PRs require a stated intent, a screenshot/recording, no dependency bumps, `/code-review` output attached, ≤10 files / ≤1000 lines, and a green `pnpm verify`. Stale PRs auto-close.

## License

GPL-3.0-or-later — see [LICENSE](./LICENSE). Contributions are accepted under the same terms.

## Notes

- Codex and OpenCode logos are simplified stand-ins; the Claude Code mark at `static/vendor/claude-code.png` is vendor-supplied and not modified.
- SVG export was descoped from v1 — PNG + clipboard cover the real uses. Revisit if needed once the PNG pipeline stabilizes.
