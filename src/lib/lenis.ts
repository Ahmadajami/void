import type Lenis from 'lenis';

export let lenis: Lenis | undefined;

export function enableSmoothScroll() {
	let active = true;
	void import('lenis')
		.then(({ default: Lenis }) => {
			if (active)
				lenis = new Lenis({ autoRaf: true, lerp: 0.08, touchMultiplier: 1.8, anchors: true });
		})
		.catch(() => {
			/* Native scrolling remains available. */
		});
	return () => {
		active = false;
		lenis?.destroy();
		lenis = undefined;
	};
}
