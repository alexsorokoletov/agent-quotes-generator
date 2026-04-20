import { exportPngBlob, type ExportOptions } from './png.js';

export async function copyPngToClipboard(
	node: HTMLElement,
	opts: ExportOptions = {}
): Promise<void> {
	if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
		throw new Error('Clipboard image writes are not supported in this browser');
	}
	const blob = await exportPngBlob(node, opts);
	await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
