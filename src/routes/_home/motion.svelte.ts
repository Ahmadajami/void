import { nativeObserver } from '#lib/viewport.js';
import { useInView } from 'motion-sv';
import { onMount } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

export function sectionMotion(element: () => HTMLElement | undefined) {
	const target = () => (nativeObserver ? element() : undefined);
	const near = useInView(target, () => ({ margin: '300px 0px', once: true }));
	const visible = useInView(target, () => ({ margin: '0px', amount: 'some' }));
	let hidden = $state(true);
	onMount(() => {
		const sync = () => {
			hidden = document.hidden;
		};
		sync();
		document.addEventListener('visibilitychange', sync);
		return () => document.removeEventListener('visibilitychange', sync);
	});

	return {
		get load() {
			return near.current && !prefersReducedMotion.current;
		},
		get active() {
			return visible.current && !hidden && !prefersReducedMotion.current;
		}
	};
}
