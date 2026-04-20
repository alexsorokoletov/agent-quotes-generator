<script lang="ts">
	import { onMount } from 'svelte';
	import TerminalCard from './TerminalCard.svelte';
	import ControlPanel from './ControlPanel.svelte';
	import AspectPicker from './AspectPicker.svelte';
	import QuoteTicker from './QuoteTicker.svelte';
	import { quoteStore } from '../state.svelte.js';
	import { copyPngToClipboard } from '../export/clipboard.js';
	import { exportPng, downloadPng } from '../export/png.js';
	import type { QuoteState, AspectRatioId } from '../state.js';

	let captureEl: HTMLDivElement | undefined = $state();
	let status = $state('');
	let copyFlash = $state(false);
	let statusTimer: ReturnType<typeof setTimeout> | undefined;
	let copyFlashTimer: ReturnType<typeof setTimeout> | undefined;

	function loadFromQueryOrHash() {
		// `/share?s=<lz>` wins (the public share surface), then `#hash` (legacy
		// in-app link format), finally localStorage so returning visitors land
		// on their last-edited quote.
		const params = new URLSearchParams(location.search);
		const qs = params.get('s');
		if (qs) {
			quoteStore.loadFromHash(qs);
			return;
		}
		if (location.hash.length > 1) {
			quoteStore.loadFromHash(location.hash);
			return;
		}
		quoteStore.loadFromStorage();
	}

	function updateUrlAfterEdit() {
		if (typeof history === 'undefined') return;
		const encoded = quoteStore.toHash();
		if (location.pathname.endsWith('/share') || location.pathname.endsWith('/share/')) {
			const url = new URL(location.href);
			url.searchParams.set('s', encoded);
			url.hash = '';
			history.replaceState(null, '', url.pathname + url.search);
		} else {
			history.replaceState(null, '', `#${encoded}`);
		}
	}

	onMount(() => {
		loadFromQueryOrHash();

		function onKeydown(e: KeyboardEvent) {
			const meta = e.metaKey || e.ctrlKey;
			if (meta && !e.shiftKey && e.key.toLowerCase() === 'z') {
				const t = e.target as HTMLElement | null;
				const tag = t?.tagName;
				if (tag === 'INPUT' || tag === 'TEXTAREA' || t?.isContentEditable) return;
				if (!quoteStore.canUndo) return;
				e.preventDefault();
				quoteStore.undo();
				updateUrlAfterEdit();
			}
		}
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});

	function flash(msg: string) {
		status = msg;
		clearTimeout(statusTimer);
		statusTimer = setTimeout(() => (status = ''), 2500);
	}

	async function handleCopy() {
		if (!captureEl) return;
		try {
			await copyPngToClipboard(captureEl);
			flash('Copied PNG to clipboard');
			copyFlash = true;
			clearTimeout(copyFlashTimer);
			copyFlashTimer = setTimeout(() => (copyFlash = false), 900);
		} catch (err) {
			flash(err instanceof Error ? err.message : 'Copy failed');
		}
	}

	async function handleDownload() {
		if (!captureEl) return;
		try {
			const url = await exportPng(captureEl);
			downloadPng(url, 'agent-quote.png');
			flash('Downloaded agent-quote.png');
		} catch (err) {
			flash(err instanceof Error ? err.message : 'Download failed');
		}
	}

	async function handleCopyLink() {
		const encoded = quoteStore.toHash();
		const url = `${location.origin}/share?s=${encoded}`;
		try {
			await navigator.clipboard.writeText(url);
			flash('Copied share link');
		} catch {
			flash('Copy link failed');
		}
	}

	function handleChange(patch: Partial<QuoteState>) {
		quoteStore.set(patch);
		updateUrlAfterEdit();
	}
</script>

<header class="topstrip rise">
	<h1 class="brand-wrap">
		<a class="brand" href="/" aria-label="agent-quotes home">
			<span class="mark" aria-hidden="true">✦</span>
			<span class="brand-name">agent-quotes</span>
		</a>
	</h1>
	<span class="rule" aria-hidden="true"></span>
	<nav class="nav-links" aria-label="Secondary">
		<a href="/gallery" data-nav="gallery">
			<span class="nav-num" aria-hidden="true">/02</span>
			<span>gallery</span>
		</a>
	</nav>
</header>

<div class="layout-container">
	<main class="layout">
		<section aria-label="Preview" class="preview-pane">
			<div class="pane-meta">
				<span class="label-mono">preview</span>
				<span class="pane-dot" aria-hidden="true">·</span>
				<span class="label-mono low">{quoteStore.value.aspectRatio}</span>
			</div>
			<AspectPicker
				value={quoteStore.value.aspectRatio}
				onChange={(aspectRatio: AspectRatioId) => handleChange({ aspectRatio })}
			/>
			<div bind:this={captureEl} class="capture-target">
				<TerminalCard state={quoteStore.value} />
			</div>
			<QuoteTicker onApply={(next: QuoteState) => handleChange(next)} />
		</section>

		<aside aria-label="Actions" class="actions-pane">
			<div class="primary-actions">
				<button
					type="button"
					class="icon-btn primary"
					class:copy-flash={copyFlash}
					data-testid="copy-png"
					aria-label="Copy as PNG"
					title="Copy as PNG"
					onclick={handleCopy}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
						<path
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M9 3h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 7v12a2 2 0 0 0 2 2h10"
						/>
					</svg>
					<span class="sr-only">Copy as PNG</span>
				</button>
				<button
					type="button"
					class="icon-btn"
					data-testid="download-png"
					aria-label="Download PNG"
					title="Download PNG"
					onclick={handleDownload}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
						<path
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M12 4v12m0 0 4-4m-4 4-4-4M5 20h14"
						/>
					</svg>
					<span class="sr-only">Download PNG</span>
				</button>
				<button
					type="button"
					class="icon-btn"
					data-testid="copy-link"
					aria-label="Copy share link"
					title="Copy share link"
					onclick={handleCopyLink}
				>
					<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20">
						<path
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"
						/>
					</svg>
					<span class="sr-only">Copy share link</span>
				</button>
			</div>
			<p class="status" role="status" aria-live="polite" data-testid="status">{status}</p>
			<ControlPanel state={quoteStore.value} onChange={handleChange} />
		</aside>
	</main>
</div>

<style>
	/* A tabular top strip instead of a marketing header — a thin rule runs to
	   the page edges, brand mark sits tight on the left, gallery link on the
	   right. Monospace brand + numbered nav item: dev-log personality. */
	.topstrip {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 1rem;
		padding: 1.25rem clamp(1.25rem, 4vw, 3rem);
		max-inline-size: 88rem;
		margin-inline: auto;
	}
	.brand-wrap {
		margin: 0;
		font: inherit;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		text-decoration: none;
		color: var(--fg);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		letter-spacing: 0.04em;
		font-weight: 400;
	}
	.brand:hover {
		color: var(--accent);
	}
	.mark {
		color: var(--accent);
		font-size: 1em;
		display: inline-block;
		transform: translateY(-0.02em);
	}
	.brand-name {
		font-weight: 500;
	}
	.rule {
		display: block;
		block-size: 1px;
		background: var(--line);
	}
	.nav-links {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		letter-spacing: 0.06em;
	}
	.nav-links a {
		display: inline-flex;
		align-items: baseline;
		gap: 0.4rem;
		color: var(--muted);
		text-decoration: none;
		padding: 0.25rem 0.2rem;
		border-block-end: 1px solid transparent;
		text-transform: uppercase;
	}
	.nav-links a:hover {
		color: var(--fg);
		border-block-end-color: var(--accent);
	}
	.nav-num {
		color: var(--dimmer);
		font-size: 0.68rem;
	}

	.pane-meta {
		display: inline-flex;
		align-items: baseline;
		gap: 0.5rem;
		margin-block-end: 0.6rem;
		padding-inline-start: 0.2rem;
	}
	.pane-dot {
		color: var(--dimmer);
	}
	.label-mono.low {
		color: var(--muted);
	}

	.layout-container {
		container-type: inline-size;
		max-inline-size: 88rem;
		margin-inline: auto;
	}
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 2rem;
		padding: 0.5rem clamp(1.25rem, 4vw, 3rem) 4rem;
		border-block-start: 1px solid var(--line);
	}
	@container (inline-size >= 60rem) {
		.layout {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			gap: 2.5rem;
			padding-block-start: 1.5rem;
		}
	}

	.preview-pane {
		min-inline-size: 0;
	}
	.capture-target {
		container-type: inline-size;
	}

	.actions-pane {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-inline-size: 0;
	}
	.primary-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding-block-end: 0.25rem;
		border-block-end: 1px solid var(--line);
		margin-block-end: 0.25rem;
	}
	.icon-btn {
		inline-size: 2.625rem;
		block-size: 2.625rem;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--radius-sm);
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--fg-subtle);
		cursor: pointer;
		position: relative;
		overflow: visible;
		padding: 0;
		transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.15s;
	}
	.icon-btn:hover {
		background: var(--surface-2);
		border-color: var(--line-strong);
		color: var(--fg);
	}
	.icon-btn:active {
		transform: translateY(1px);
	}
	.icon-btn.primary {
		background: var(--fg);
		color: var(--bg);
		border-color: var(--fg);
	}
	.icon-btn.primary:hover {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-fg);
	}
	.sr-only {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	/* Copy-success: an expanding amber ring + a quick scale kick. */
	.icon-btn.copy-flash::after {
		content: '';
		position: absolute;
		inset: -4px;
		border-radius: calc(var(--radius-sm) + 4px);
		border: 2px solid var(--accent);
		animation: copy-ring 0.9s ease-out forwards;
		pointer-events: none;
	}
	.icon-btn.copy-flash {
		animation: copy-kick 0.35s ease-out;
	}
	@keyframes copy-ring {
		0% {
			inset: 0;
			opacity: 0.95;
		}
		100% {
			inset: -1rem;
			opacity: 0;
		}
	}
	@keyframes copy-kick {
		0%,
		100% {
			transform: scale(1);
		}
		40% {
			transform: scale(1.08);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.icon-btn,
		.icon-btn.copy-flash,
		.icon-btn.copy-flash::after {
			transition: none;
			animation: none;
		}
	}
	.status {
		margin: 0;
		min-block-size: 1.4rem;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.01em;
	}
	/* Memorable moment: after a successful copy, a blinking amber caret trails
	   the status line — a nod to the terminal the thing is mimicking. */
	.status:not(:empty)::after {
		content: '▍';
		color: var(--accent);
		margin-inline-start: 0.2rem;
		animation: caret-blink 0.9s steps(2, end) infinite;
	}
	@keyframes caret-blink {
		50% {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.status:not(:empty)::after {
			animation: none;
		}
	}
</style>
