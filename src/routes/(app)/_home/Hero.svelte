<script lang="ts" module>
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Utensils from '@lucide/svelte/icons/utensils';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
</script>

<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { getTextDirection } from '#lib/paraglide/runtime.js';
	import { mode } from 'mode-watcher';
	import { sectionMotion } from './motion.svelte.js';
	import { canAnimateWebGL } from './webgl.js';
	import { prefersReducedMotion } from 'svelte/motion';
	import Autoplay from 'embla-carousel-autoplay';
	import * as Carousel from '#lib/components/ui/carousel/index.js';
	import type { CarouselAPI } from '#lib/components/ui/carousel/context.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import Lazy from '#lib/components/app/Lazy.svelte';

	let root = $state<HTMLElement>();
	const motion = sectionMotion(() => root);
	let ribbon = $state<HTMLElement>();
	const loop = sectionMotion(() => ribbon);
	const slides = ['controller', 'sign', 'latte'];
	const autoplay = Autoplay({ delay: 5000, playOnInit: false });
	let api = $state.raw<CarouselAPI>();
	let current = $state(0);
	let paused = $state(false);
	let hovered = $state(false);
	const ribbonColor = '#b862ff';
	const ribbonLabels = [
		m.home_lounge(),
		m.home_rooms(),
		m.home_drinks(),
		m.home_snacks(),
		m.home_shisha()
	];
	const loadTextLoop = () =>
		import('#lib/components/svelte-bits/TextLoop.svelte')
			.then((module) => module.default)
			.catch(() => null);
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

	async function loadBall() {
		if (!(await canAnimateWebGL())) return null;

		try {
			return (await import('#lib/components/svelte-bits/CrystalizedBall.svelte')).default;
		} catch {
			// The carousel works even if the optional WebGL bundle fails to load.
			return null;
		}
	}

	async function loadLightStreaks() {
		if (!(await canAnimateWebGL())) return null;
		try {
			return (await import('#lib/components/svelte-bits/LightStreaks.svelte')).default;
		} catch {
			// The carousel works even if the optional WebGL bundle fails to load.
			return null;
		}
	}
</script>

<div bind:this={root} class="hero">
	{#if motion.load}
		<div class="hero-background" aria-hidden="true">
			<svelte:boundary>
				<Lazy
					this={loadLightStreaks}
					paused={!motion.active}
					dpr={1}
					opacity={0.45}
					streakCount={1}
					density={0.3}
					fade={0.3}
					lightMode={mode.current === 'light'}
					intro={false}
					mouseInteraction={true}
					holdToWarp={false}
				/>
				{#snippet failed()}{/snippet}
			</svelte:boundary>
		</div>
	{/if}
	<div class="copy">
		<p
			class="eyebrow motion-safe:animate-in motion-safe:animation-duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
		>
			<MapPin size={16} aria-hidden="true" />{m.home_location()}
		</p>
		<h1 class="text-start">
			<span class="reveal">
				{m.home_headline()}
			</span>&#32;
			<span class="reveal">
				<bdi dir="ltr">VOID</bdi>
			</span>
		</h1>
		<p
			class="intro motion-safe:animate-in motion-safe:animation-duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
		>
			{m.home_intro()}
		</p>
		<div
			class="actions motion-safe:animate-in motion-safe:animation-duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
		>
			<Button
				variant="secondary"
				href="#menu"
				class="h-14 gap-3 rounded-full px-7 text-base font-bold"
			>
				<Utensils aria-hidden="true" />{m.home_button()}
			</Button>
			<a class="explore" href="#rooms">
				{m.home_explore()}<ArrowDown size={18} aria-hidden="true" />
			</a>
		</div>
	</div>
	<div class="artwork" class:active={motion.active}>
		<div class="halo" aria-hidden="true"></div>
		{#if motion.load}<div class="plasma" aria-hidden="true">
				<svelte:boundary>
					<Lazy
						this={loadBall}
						paused={!motion.active}
						dpr={1}
						preset="plasma"
						color="#b862ff"
						size={0.9}
						crackle={0.85}
						fill={0.5}
						motion="orbit"
						interactive
						hoverStrength={0.7}
					/>
					{#snippet failed()}<!-- Keep the carousel usable if WebGL setup fails. -->{/snippet}
				</svelte:boundary>
			</div>
		{/if}<Carousel.Root
			aria-label={m.home_gallery()}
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
				{#each slides as slide, index (slide)}
					<Carousel.Item
						class="relative aspect-square ps-0"
						aria-hidden={index !== current}
						aria-roledescription={m.home_slide()}
					>
						<div class={['frame', { neon: slide === 'sign' }]}>
							{#if slide === 'controller'}
								<enhanced:img
									src="./art/controller.jpeg?w=360;480;600;720;900;1024"
									alt={m.home_controller()}
									sizes="(max-width: 760px) min(82vw, 353px), min(47.56vw, clamp(484px, 82svh - 161px, 730px))"
									draggable="false"
									fetchpriority="high"
								/>
							{:else if slide === 'sign'}
								<svg aria-hidden="true" class="absolute size-0">
									<filter id="tube" color-interpolation-filters="sRGB">
										<feColorMatrix
											values="1.05 -1.34 .35 0 -.06 0 2.3 0 0 -1.26 0 -1.55 2 0 -.38 0 0 0 1 0"
										/>
										<feColorMatrix values="1 1 0 0 0 0 1 0 0 0 0 1 1 0 0 0 0 0 1 0" />
									</filter>
								</svg>
								<enhanced:img
									src="../../../../static/Void-Logo.png?w=360;480;600;720;900;1080;1344"
									loading="lazy"
									fetchpriority="low"
									decoding="async"
									draggable="false"
									alt={m.home_sign()}
									sizes="(max-width: 760px) min(82vw, 353px), min(47.56vw, clamp(484px, 82svh - 161px, 730px))"
								/>
							{:else}
								<enhanced:img
									src="./art/latte.png?w=360;480;600;720;900;1080;1254"
									loading="lazy"
									fetchpriority="low"
									decoding="async"
									draggable="false"
									alt={m.home_latte()}
									sizes="(max-width: 760px) min(82vw, 353px), min(47.56vw, clamp(484px, 82svh - 161px, 730px))"
								/>
							{/if}
						</div>
					</Carousel.Item>
				{/each}
			</Carousel.Content>
		</Carousel.Root>
	</div>
	<div class="bar">
		<a href="#rooms" class="scroll"><ArrowDown size={17} aria-hidden="true" />{m.home_scroll()}</a>
		{#if api}
			<div class="pager">
				<span dir="ltr" aria-hidden="true">
					0{current + 1} <i style:--step={current} style:--count={slides.length}></i>
					0{slides.length}
				</span>
				{#if !prefersReducedMotion.current}
					<button
						type="button"
						aria-label={paused ? m.home_play() : m.home_pause()}
						onclick={() => (paused = !paused)}
					>
						{#if paused}
							<Play size={20} aria-hidden="true" />
						{:else}
							<Pause size={20} aria-hidden="true" />
						{/if}
					</button>
				{/if}
				<button
					type="button"
					onfocus={pause}
					aria-label={m.home_previous()}
					onclick={() => {
						pause();
						api?.scrollPrev(prefersReducedMotion.current);
					}}
				>
					<ArrowLeft size={20} aria-hidden="true" class="rtl:rotate-180" />
				</button>
				<button
					type="button"
					onfocus={pause}
					aria-label={m.home_next()}
					onclick={() => {
						pause();
						api?.scrollNext(prefersReducedMotion.current);
					}}
				>
					<ArrowRight size={20} aria-hidden="true" class="rtl:rotate-180" />
				</button>
			</div>
		{/if}
	</div>
</div>
<div bind:this={ribbon} class="ribbon-shell" style:--ribbon-color={ribbonColor}>
	<div class="ribbon" aria-hidden="true">
		{#each ribbonLabels as item (item)}
			<bdi dir="ltr">✦</bdi><span>{item}</span>
		{/each}
		<bdi dir="ltr">✦</bdi>
	</div>
	{#if loop.load}
		<svelte:boundary>
			<Lazy
				this={loadTextLoop}
				className="ribbon-loop"
				text={ribbonLabels.join(' V ')}
				color="#000000"
				shape="line"
				speed={90}
				direction="forward"
				separator="V"
				curviness={90}
				tilt={0}
				fontSize={24}
				fontWeight={800}
				letterSpacing={2}
				uppercase
				{ribbonColor}
				ribbonWidth={90}
				edgeFade={0}
				cross={false}
				crossAngle={16}
				draggable={false}
				scrollBoost={0}
				outline={false}
				pauseOnHover
			/>
			{#snippet failed()}{/snippet}
		</svelte:boundary>
	{/if}
</div>

<style>
	.reveal {
		display: inline-block;
		position: relative;
		max-width: 100%;
		overflow: hidden;
		vertical-align: bottom;
	}
	@media (min-width: 761px) {
		.reveal:last-child {
			display: block;
			width: fit-content;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.reveal::after {
			content: '';
			position: absolute;
			inset: 4px 0;
			background: var(--primary);
			animation: wipe 0.5s ease-in forwards;
			pointer-events: none;
		}
		.reveal:dir(rtl)::after {
			--end: -100%;
		}
	}
	@keyframes wipe {
		to {
			transform: translateX(var(--end, 100%));
		}
	}

	.hero {
		color: var(--foreground);
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: 46% 54%;
		align-items: center;
		padding: 0 6vw;
		overflow: hidden;
		min-height: clamp(640px, calc(100svh - 144px), 950px);
	}
	.copy {
		padding-block: clamp(3rem, 6vh, 6rem) 6.5rem;
		z-index: 1;
	}
	.eyebrow,
	.scroll,
	.actions,
	.explore,
	.pager,
	.bar,
	.pager span,
	.ribbon {
		display: flex;
		align-items: center;
	}
	.eyebrow,
	.scroll {
		gap: 0.65rem;
		color: var(--color-brand-text);
	}
	:is(.eyebrow, .scroll):lang(en) {
		font-size: 0.74rem;
		font-weight: 650;
		text-transform: uppercase;
		letter-spacing: 0.15em;
	}
	h1 {
		margin-block: 1.4rem;
		font-weight: 900;
		font-size: clamp(3rem, 6vw, 7rem);
		line-height: 1.36;
	}
	h1:lang(en),
	h1 bdi,
	.ribbon:lang(en) {
		font-family: var(--font-display);
		font-weight: 400;
		text-transform: uppercase;
	}
	h1:lang(en) {
		font-size: clamp(4rem, min(8.55vw, 13vh), 10rem);
		line-height: 1.04;
		letter-spacing: -0.025em;
	}
	h1 bdi {
		display: block;
		width: fit-content;
		line-height: 1.04;
		font-size: clamp(7rem, min(15.5vw, 23vh), 18rem);
		letter-spacing: -0.045em;
		transform: skew(-10deg);
		padding-inline: 0.055em 0.15em;
		margin-inline-start: -0.02em;
		color: transparent;
		background: linear-gradient(165deg, var(--color-brand-text), var(--primary) 80%);
		background-clip: text;
	}
	.hero .intro {
		font-size: clamp(1rem, 1.25vw, 1.35rem);
		color: var(--muted-foreground);
		max-width: 40ch;
		line-height: 1.65;
	}
	.actions {
		gap: 1.75rem;
		flex-wrap: wrap;
		margin-top: 2rem;
	}
	.explore {
		gap: 0.7rem;
		font-weight: 600;
		min-height: 48px;
	}
	.explore:hover,
	.scroll:hover {
		color: var(--color-brand-text);
	}
	.artwork {
		--diameter: min(58vw, clamp(590px, calc(100svh - 196px), 890px));
		width: var(--diameter);
		aspect-ratio: 1;
		position: absolute;
		inset-inline-end: calc(31vw - var(--diameter) / 2);
		top: 47%;
		transform: translateY(-50%);
		background: radial-gradient(
			circle closest-side,
			var(--primary-foreground) 82%,
			transparent 96%
		);
		mask-image: radial-gradient(ellipse, black 59%, transparent 70%);
	}

	:global(.dark) .artwork {
		background: transparent;
		mix-blend-mode: screen;
	}
	.hero-background {
		z-index: -1;
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.halo {
		position: absolute;
		inset: 0;
		background: radial-gradient(
			circle closest-side,
			transparent 60%,
			rgb(184 98 255 / 10%) 80%,
			transparent 98%
		);
	}
	@media (prefers-reduced-motion: no-preference) {
		.halo {
			animation: pulse 4s ease-in-out infinite alternate;
			animation-play-state: paused;
		}
		.artwork.active .halo {
			animation-play-state: running;
		}
	}
	@keyframes pulse {
		to {
			opacity: 0.55;
		}
	}
	.plasma {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.frame {
		position: absolute;
		inset: 9%;
		display: grid;
		align-items: center;
		mask-image: radial-gradient(ellipse, black 52%, transparent 71%);
	}
	.frame :global(img) {
		width: 100%;
		height: auto;
	}
	.neon :global(img) {
		filter: url(#tube);
		mask-image: radial-gradient(ellipse, #000 58%, transparent 72%);
	}
	.bar {
		position: absolute;
		inset-inline: 6vw;
		bottom: 1.6rem;
		justify-content: space-between;
		z-index: 1;
	}
	.scroll {
		color: var(--muted-foreground);
		min-height: 44px;
	}
	.scroll :global(svg) {
		color: var(--color-brand-text);
	}
	.pager {
		gap: 10px;
	}
	.pager button {
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		cursor: pointer;
		border: 1px solid var(--input);
		background: var(--background);
		border-radius: 50%;
	}
	.pager button:hover {
		background: var(--accent);
	}
	.pager span {
		font:
			14px 'Fira Mono',
			monospace;
		gap: 12px;
		margin-inline-end: 1rem;
	}
	.pager i {
		position: relative;
		background: var(--border);
		width: 84px;
		height: 2px;
	}
	.pager i:after {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: calc(100% / var(--count));
		background: var(--color-brand-text);
		transform: translateX(calc(var(--step) * 100%));
	}
	.ribbon-shell {
		position: relative;
		background: var(--ribbon-color);
		color: #14110e;
		overflow: hidden;
	}
	.ribbon-shell:has(:global(.ribbon-loop)) .ribbon {
		visibility: hidden;
	}
	.ribbon-shell :global(.ribbon-loop) {
		position: absolute;
		inset: 0;
	}
	.ribbon-shell :global(.ribbon-loop svg) {
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 50%;
		min-width: 760px;
		transform: translate(-50%, -50%);
	}
	.ribbon-shell:dir(rtl) :global(.ribbon-loop svg) {
		transform: translate(50%, -50%);
	}
	.ribbon {
		padding-inline: 2vw;
		overflow: hidden;
		white-space: nowrap;
		justify-content: space-around;
		height: 60px;
		font-size: clamp(0.9rem, 1.3vw, 1.5rem);
		font-weight: bold;
		letter-spacing: normal;
	}
	.ribbon bdi {
		flex-shrink: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.pager i:after {
			transition: transform 0.3s;
		}
	}
	@media (max-width: 1000px) {
		.actions {
			gap: 1rem;
			font-size: 0.9rem;
		}
		.actions :global(a) {
			padding-inline: 0.7rem;
			transition-property: background-color, color;
			font-size: 0.9rem;
		}
	}
	@media (max-width: 760px) {
		.hero {
			grid-template-columns: 100%;
			gap: 0;
			padding: 0 5vw;
			min-height: 0;
		}
		.copy {
			padding: 1.6rem 0 2.5rem;
		}
		.artwork {
			position: relative;
			grid-row: 1;
			inset: auto;
			transform: none;
			width: min(100vw, 430px);
			justify-self: center;
		}
		.bar {
			position: static;
			min-height: 46px;
			grid-row: 2;
			justify-content: center;
		}
		.pager {
			width: 100%;
			justify-content: center;
		}
		.scroll {
			display: none;
		}
		h1,
		h1:lang(en) {
			font-size: clamp(2rem, 13.5vw, 4rem);
			margin-block: 1rem;
		}
		h1 bdi {
			display: inline-block;
			font-size: 1.24em;
		}
		.actions {
			margin-top: 1.25rem;
			gap: 0.7rem;
		}
		.ribbon {
			height: 50px;
		}
	}

	@media (max-width: 900px) {
		.ribbon span:nth-of-type(n + 4),
		.ribbon bdi:nth-of-type(n + 5) {
			display: none;
		}
	}
	@media (max-width: 500px) {
		.pager span {
			gap: 6px;
			margin-inline-end: 0;
		}
		.pager i {
			width: 15vw;
		}
		.ribbon span:nth-of-type(n + 3),
		.ribbon bdi:nth-of-type(n + 4) {
			display: none;
		}
		.actions .explore {
			padding-inline: 0;
			gap: 0.35rem;
		}
	}
</style>
