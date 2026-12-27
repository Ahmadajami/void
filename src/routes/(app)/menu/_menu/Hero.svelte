<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { SlideUpText } from '#lib/components/spell/slide-up-text/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';

	const arabic = $derived(getLocale() === 'ar');
	const title = $derived(m.menu_title().toUpperCase());
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

{#snippet glyph(value: string)}
	<svg
		aria-hidden="true"
		viewBox={arabic ? '0 0 1000 250' : '0 0 250 250'}
		preserveAspectRatio="none"
		class="h-full min-w-0 flex-1 overflow-visible"
	>
		<text
			class={{ 'font-display': !arabic }}
			x={arabic ? 500 : 0}
			y={arabic ? 190 : 232}
			text-anchor={arabic ? 'middle' : 'start'}
			font-size={arabic ? 210 : 248}
			font-weight={arabic ? 'bold' : 'normal'}
			textLength={arabic ? 970 : 245}
			lengthAdjust="spacingAndGlyphs"
		>
			{value}
		</text>
	</svg>
{/snippet}

<h1
	class="relative isolate grid h-[clamp(12rem,33vw,26rem)] place-items-center overflow-hidden rounded-2xl bg-primary text-image-foreground"
>
	<span class="sr-only">{m.menu_title()}</span>
	{#each ['solid', 'outline'] as layer (layer)}
		<span
			aria-hidden="true"
			class={[
				'absolute flex h-4/5 w-[90%]',
				{ edge: layer === 'outline', solid: layer === 'solid' }
			]}
		>
			{#if mounted && !prefersReducedMotion.current}
				<SlideUpText
					split={arabic ? 'words' : 'characters'}
					stagger={0.055}
					triggerOnView={true}
					once={false}
					class="flex size-full"
					wordClass="size-full"
					charClass="min-w-0 flex-1 [&>span]:flex [&>span]:size-full"
					unit={glyph}
				>
					{title}
				</SlideUpText>
			{:else}
				{#each arabic ? [title] : [...title] as value, i (i)}
					{@render glyph(value)}
				{/each}
			{/if}
		</span>
	{/each}
	<enhanced:img
		src="../../_home/art/latte.png?w=240;480;720;900;1080"
		alt=""
		sizes="(max-width:580px) 250px, (max-width:1260px) 43vw, 540px"
		class="absolute top-1/2 left-1/2 h-[129%] w-auto max-w-none -translate-1/2 mask-[radial-gradient(ellipse_34%_62%,black_34%,transparent_76%)]"
	/>
</h1>

<style>
	h1 {
		background-image:
			repeating-radial-gradient(
				ellipse,
				transparent 0 34px,
				color-mix(in srgb, currentColor 9%, transparent) 35px,
				transparent 36px 50px
			),
			radial-gradient(ellipse, var(--color-brand), var(--void-violet) 85%);
	}
	.solid {
		fill: currentColor;
	}
	.edge {
		z-index: 1;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		opacity: 0.85;
	}
</style>
