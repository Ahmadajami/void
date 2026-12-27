<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

<h1
	class={[
		'relative isolate grid h-[clamp(12rem,33vw,26rem)] place-items-center overflow-hidden rounded-2xl bg-primary text-image-foreground',
		{ mounted }
	]}
>
	<span class="sr-only">{m.menu_title()}</span>
	{#each ['solid', 'outline'] as layer (layer)}
		<svg
			aria-hidden="true"
			viewBox="0 0 1000 250"
			preserveAspectRatio="none"
			class={['absolute h-4/5 w-[90%] overflow-visible', { edge: layer === 'outline' }]}
		>
			{#if getLocale() === 'ar'}
				<text
					x="500"
					y="190"
					text-anchor="middle"
					font-size="210"
					font-weight="bold"
					textLength="970"
					lengthAdjust="spacingAndGlyphs"
				>
					{m.menu_title()}
				</text>
			{:else}
				{#each [...m.menu_title().toUpperCase()] as letter, i (i)}
					<text
						class="font-display"
						font-size="248"
						x={250 * i}
						y="232"
						textLength="245"
						lengthAdjust="spacingAndGlyphs"
						style:--delay={i * 55 + 'ms'}
					>
						{letter}
					</text>
				{/each}
			{/if}
		</svg>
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
	svg {
		fill: currentColor;
	}
	.edge {
		z-index: 1;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		opacity: 0.85;
	}
	@media (prefers-reduced-motion: no-preference) {
		.mounted:lang(en) text {
			animation: rise 0.48s ease-out var(--delay) backwards;
		}
	}
	@keyframes rise {
		from {
			transform: translateY(12px);
			opacity: 0.75;
		}
	}
</style>
