<script lang="ts">
	import Header from '#lib/components/efferd/header/header-two/header-two.svelte';
	import type { LayoutProps } from './$types';
	import { enableSmoothScroll, lenis } from '#lib/lenis.ts';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { afterNavigate } from '$app/navigation';

	let { children }: LayoutProps = $props();

	const finePointer = new MediaQuery('(any-pointer:fine)');
	$effect(() => {
		if (finePointer.current && !prefersReducedMotion.current) return enableSmoothScroll();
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
