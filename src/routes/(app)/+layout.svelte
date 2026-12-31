<script lang="ts">
	import Header from '#lib/components/efferd/header/header-two/header-two.svelte';
	import type { LayoutProps } from './$types';
	import { enableSmoothScroll, lenis } from '#lib/lenis.ts';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { unlocalizedPath } from '#lib/site.js';
	import { afterNavigate, onNavigate } from '$app/navigation';

	let { children }: LayoutProps = $props();

	const finePointer = new MediaQuery('(any-pointer:fine)');
	$effect(() => {
		if (finePointer.current && !prefersReducedMotion.current) return enableSmoothScroll();
	});

	onNavigate(({ from, to, complete }) => {
		if (!from || !to || (to.url.hash && to.url.hash !== '#top')) return;
		const source = unlocalizedPath(from.url);
		const destination = unlocalizedPath(to.url);
		const betweenPages =
			(source === '/' && destination === '/menu') || (source === '/menu' && destination === '/');
		if (!betweenPages) return;
		if (
			!document.startViewTransition ||
			prefersReducedMotion.current ||
			document.activeViewTransition
		)
			return;

		const root = document.documentElement;
		if (root.hasAttribute('data-page-transition')) return;

		return new Promise<void>((resolve) => {
			root.setAttribute('data-page-transition', '');
			const cleanup = () => root.removeAttribute('data-page-transition');
			try {
				const transition = document.startViewTransition(async () => {
					// Release SvelteKit before waiting for it to render the destination.
					resolve();
					await complete.catch(() => transition.skipTransition());
				});
				// A theme change can supersede the snapshots before they're ready.
				transition.ready.catch(() => {});
				transition.finished.then(cleanup, cleanup);
			} catch {
				cleanup();
				resolve();
			}
		});
	});

	afterNavigate(({ to, type }) => {
		if (type === 'popstate' || to?.url.hash) return;
		lenis?.scrollTo(0, { immediate: true });
	});
</script>

<div id="top" class="flex min-h-dvh flex-col">
	<Header />
	<main id="main" tabindex="-1" class="flex flex-1 flex-col">
		{@render children()}
	</main>
</div>
