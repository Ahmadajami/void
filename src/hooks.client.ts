import { nativeObserver } from '#lib/viewport.js';

// SvelteKit link preloading and Embla both construct observers during startup.
export async function init() {
	if (!nativeObserver) await import('intersection-observer');
}
