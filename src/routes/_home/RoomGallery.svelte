<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { label } from './styles.js';
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';
	import { m } from '#lib/paraglide/messages.js';
	import { getTextDirection } from '#lib/paraglide/runtime.js';
	import { sectionMotion } from './motion.svelte.js';
	import { prefersReducedMotion } from 'svelte/motion';
	import Autoplay from 'embla-carousel-autoplay';
	import * as Carousel from '#lib/components/ui/carousel/index.js';
	import type { CarouselAPI } from '#lib/components/ui/carousel/context.js';

	let { number, image, request }: { number: string; image: string; request: string } = $props();
	const captions = $derived([m.home_room_art({ number }), m.home_art(), m.home_example()]);
	let root = $state<HTMLElement>();
	const motion = sectionMotion(() => root);
	const frame =
		'relative grid min-h-[clamp(16rem,26vw,30rem)] min-w-0 content-center bg-accent text-accent-foreground';
	const autoplay = Autoplay({ delay: 5000, playOnInit: false });
	let api = $state.raw<CarouselAPI>();
	let current = $state(0);
	let paused = $state(false);
	let hovered = $state(false);
	const playing = $derived(!paused && !hovered && motion.active);

	function pause() {
		paused = true;
	}

	function select(carousel: CarouselAPI) {
		current = carousel.selectedScrollSnap();
	}

	$effect(() => {
		const carousel = api;
		if (!carousel) return;
		carousel.on('select', select).on('pointerDown', pause);
		return () => {
			carousel.off('select', select).off('pointerDown', pause);
		};
	});

	$effect(() => {
		const carousel = api;
		if (!carousel || !playing) return;
		const play = () => autoplay.play();
		play();
		carousel.on('reInit', play);
		return () => {
			carousel.off('reInit', play);
			autoplay.stop();
		};
	});
</script>

<div bind:this={root} class:fallback={!api} class="min-w-0">
	<Carousel.Root
		class="overflow-hidden rounded-2xl"
		aria-label={m.home_room_gallery({ number })}
		aria-roledescription={m.home_carousel()}
		opts={{
			loop: true,
			direction: getTextDirection(),
			breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } }
		}}
		plugins={[autoplay]}
		setApi={(instance: CarouselAPI | undefined) => {
			api = instance;
		}}
		onmouseenter={() => (hovered = true)}
		onmouseleave={() => (hovered = false)}
	>
		<Carousel.Content class="ms-0 touch-pan-y" aria-live={playing ? 'off' : 'polite'}>
			{#each captions as caption, i (i)}
				<Carousel.Item
					class="grid ps-0"
					aria-hidden={api && current !== i}
					aria-roledescription={m.home_slide()}
				>
					{#if i === 0}
						<div class={frame}>
							<img
								class="absolute inset-0 size-full object-cover"
								src={image}
								alt={caption}
								loading="lazy"
								width="760"
								height="510"
								draggable="false"
							/>
						</div>
					{:else if i === 1}
						<figure
							class={[
								frame,
								'place-items-center overflow-hidden bg-radial from-primary/30 to-transparent before:absolute before:inset-4 before:rounded-xl before:border before:border-primary/40'
							]}
							id={'poster-' + number}
							dir="ltr"
						>
							<b
								class="font-display text-[clamp(7rem,15vw,17rem)] leading-none font-black tracking-[-0.09em] italic"
								aria-hidden="true"
							>
								{number}
							</b>
							<figcaption class="text-xs font-bold tracking-[0.3em]">VOID / VIP</figcaption>
						</figure>
					{:else}
						<figure class={[frame, 'gap-4 p-[10%]']} id={'request-' + number}>
							<figcaption class={label}>{m.home_example()}</figcaption>
							<blockquote class="text-[clamp(1.1rem,1.7vw,2rem)] leading-[1.55]">
								{request}
							</blockquote>
						</figure>
					{/if}
				</Carousel.Item>
			{/each}
		</Carousel.Content>
	</Carousel.Root>
	{#if api}
		<div class="flex flex-wrap items-center gap-x-4 py-2 text-sm font-semibold text-primary-text">
			{#each captions as caption, i (i)}
				<button
					type="button"
					class="min-h-11 hover:underline aria-current:underline"
					aria-current={current === i}
					onfocus={pause}
					onclick={() => {
						pause();
						api?.scrollTo(i);
					}}
				>
					{caption}
				</button>
			{/each}
			{#if !prefersReducedMotion.current}
				<Button
					variant="ghost"
					size="icon"
					aria-label={paused ? m.home_play() : m.home_pause()}
					onclick={() => (paused = !paused)}
				>
					{#if paused}<Play />{:else}<Pause />{/if}
				</Button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.fallback :global([data-slot='carousel-content']) {
		overflow-x: auto;
	}
</style>
