<script lang="ts">
	import { renderMarkdown } from '../markdown.js';
	import { sanitize } from '../sanitize.js';

	interface Props {
		body: string;
	}
	let { body }: Props = $props();

	const cleaned = $derived(sanitize(body));
	const rendered = $derived(renderMarkdown(cleaned));
</script>

{#await rendered}
	<pre class="plain">{cleaned}</pre>
{:then html}
	<!-- html is produced by our own marked instance with shiki-backed code rendering;
	     raw HTML in the source is escaped in markdown.ts before reaching this point -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	<div class="rendered">{@html html}</div>
{:catch}
	<pre class="plain">{cleaned}</pre>
{/await}

<style>
	.rendered {
		display: contents;
	}
	.rendered :global(p) {
		margin: 0 0 0.75em;
	}
	.rendered :global(p:last-child) {
		margin-bottom: 0;
	}
	.rendered :global(code) {
		font-family: var(--font-mono);
		background: #161b22;
		padding: 0.1em 0.3em;
		border-radius: 0.25rem;
	}
	.rendered :global(pre) {
		margin: 0.5em 0;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		overflow-x: auto;
		font-size: 0.85em;
	}
	.rendered :global(ul),
	.rendered :global(ol) {
		padding-inline-start: 1.5em;
		margin: 0.25em 0 0.75em;
	}
	.rendered :global(a) {
		color: #7dd3fc;
	}
	.plain {
		margin: 0;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
