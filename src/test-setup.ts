import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement matchMedia; stub it so components that read
// prefers-reduced-motion / prefers-color-scheme don't throw.
if (typeof window !== 'undefined' && !window.matchMedia) {
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: (query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addEventListener: () => {},
			removeEventListener: () => {},
			addListener: () => {},
			removeListener: () => {},
			dispatchEvent: () => false
		})
	});
}
