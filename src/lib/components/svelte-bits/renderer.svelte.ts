import { onDestroy } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

// Share only the startup queue. Each renderer owns its animation clock.
const pending: (() => void)[] = [];
let frame = 0;
function next() {
	frame = 0;
	const job = pending.shift();
	if (!job) return;
	job();
	if (pending.length) frame = requestAnimationFrame(next);
}

export function mountRenderer(paused: () => boolean, setup: () => void | (() => void)) {
	let initialized = false;
	let dispose: void | (() => void);
	const blocked = () => paused() || document.hidden || prefersReducedMotion.current;
	const initialize = () => {
		if (blocked()) return;
		initialized = true;
		try {
			dispose = setup();
		} catch {
			// Context creation can fail even after a successful capability probe.
		}
	};
	$effect(() => {
		if (initialized || blocked()) return;
		// Allow the static artwork to paint before starting a renderer.
		const paint = requestAnimationFrame(() => {
			pending.push(initialize);
			if (!frame) frame = requestAnimationFrame(next);
		});
		return () => {
			cancelAnimationFrame(paint);
			const index = pending.indexOf(initialize);
			if (index !== -1) pending.splice(index, 1);
			if (!pending.length) {
				cancelAnimationFrame(frame);
				frame = 0;
			}
		};
	});
	onDestroy(() => dispose?.());
}

export function backingRatio(width: number, height: number, dpr: number) {
	return Math.min(dpr, 2, Math.sqrt(800_000 / Math.max(1, width * height)));
}
