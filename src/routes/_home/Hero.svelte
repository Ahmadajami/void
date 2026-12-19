<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { onMount } from 'svelte';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Sparkle from '@lucide/svelte/icons/sparkle';
	import Utensils from '@lucide/svelte/icons/utensils';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import { Button } from '#lib/components/ui/button/index.js';
	import Lazy from '#lib/components/app/Lazy.svelte';

	const slides = ['controller', 'sign', 'latte'];
	let current = $state(0);
	const slide = $derived(slides[current]);
	let interactive = $state(false);
	onMount(() => {
		interactive = true;
	});

	async function loadBall() {
		const gl = document.createElement('canvas').getContext('webgl2');
		if (!gl) return null;
		gl.getExtension('WEBGL_lose_context')?.loseContext();
		try {
			return (await import('#lib/components/svelte-bits/CrystalizedBall.svelte')).default;
		} catch {
			// The carousel works even if the optional WebGL bundle fails to load.
			return null;
		}
	}
</script>

<div class="hero">
	<div class="copy">
		<p class="eyebrow"><MapPin size={16} aria-hidden="true" />{m.home_location()}</p>
		<h1 class="text-start">{m.home_headline()} <bdi dir="ltr">VOID</bdi></h1>
		<p class="intro">{m.home_intro()}</p>
		<div class="actions">
			<Button
				href="#menu"
				class="h-14 gap-3 rounded-full bg-primary px-7 text-base font-bold text-primary-foreground hover:bg-primary-hover"
			>
				<Utensils aria-hidden="true" />{m.home_button()}
			</Button>
			<a class="explore" href="#rooms">
				{m.home_explore()}<ArrowDown size={18} aria-hidden="true" />
			</a>
		</div>
	</div>
	<div class="artwork" aria-live="polite">
		<div class="plasma" aria-hidden="true">
			<svelte:boundary>
				<Lazy
					this={loadBall}
					preset="plasma"
					color=" #b862ff"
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
		{#key slide}
			<div class="frame" class:neon={slide === 'sign'}>
				{#if slide === 'controller'}
					<enhanced:img
						src="./art/controller.png"
						alt={m.home_controller()}
						sizes="(max-width: 760px) 100vw, 58vw"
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
						src="../../../static/Void-Logo.png"
						alt={m.home_sign()}
						sizes="(max-width: 800px) 100vw, 60vw"
					/>
				{:else}
					<enhanced:img
						src="./art/latte.png"
						alt={m.home_latte()}
						sizes="(max-width: 760px) 100vw, 58vw"
					/>
				{/if}
			</div>
		{/key}
	</div>
	<div class="bar">
		<a href="#rooms" class="scroll"><ArrowDown size={17} aria-hidden="true" />{m.home_scroll()}</a>
		{#if interactive}
			<div class="pager">
				<span dir="ltr" aria-hidden="true">
					0{current + 1} <i style:--step={current} style:--count={slides.length}></i>
					0{slides.length}
				</span>
				<button
					aria-label={m.home_previous()}
					onclick={() => (current = (current + slides.length - 1) % slides.length)}
				>
					<ArrowLeft size={20} aria-hidden="true" class="rtl:rotate-180" />
				</button>
				<button
					aria-label={m.home_next()}
					onclick={() => (current = (current + 1) % slides.length)}
				>
					<ArrowRight size={20} aria-hidden="true" class="rtl:rotate-180" />
				</button>
			</div>
		{/if}
	</div>
</div>
<div class="ribbon" aria-hidden="true">
	{#each [m.home_lounge(), m.home_rooms(), m.home_drinks(), m.home_snacks(), m.home_shisha()] as item (item)}
		<Sparkle fill="currentColor" size={19} /><span>{item}</span>
	{/each}
	<Sparkle fill="currentColor" size={19} />
</div>

<style>
	.hero {
		--spot: 69%;
		background:
			radial-gradient(ellipse at var(--spot) 50%, var(--accent), transparent 56%), var(--background);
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
	.hero:dir(rtl) {
		--spot: 31%;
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
		font-family: Anton, 'Compact fallback', Impact, sans-serif;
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
	.ribbon {
		background: var(--primary);
		color: var(--primary-foreground);
		padding-inline: 2vw;
		overflow: hidden;
		white-space: nowrap;
		justify-content: space-around;
		height: 60px;
		font-size: clamp(1.15rem, 1.7vw, 2rem);
		font-weight: bold;
		letter-spacing: normal;
	}
	.ribbon :global(svg) {
		flex-shrink: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.frame {
			animation: arrive 0.6s ease-out;
		}
		@keyframes arrive {
			from {
				opacity: 0.3;
				transform: translateY(10px) rotate(-3deg);
			}
		}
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
		}
		.hero {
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
			margin: 0 auto;
			justify-self: center;
			margin-inline: 0;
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
		.ribbon :global(svg:nth-of-type(n + 5)) {
			display: none;
		}
	}
	@media (max-width: 500px) {
		.ribbon span:nth-of-type(n + 3),
		.ribbon :global(svg:nth-of-type(n + 4)) {
			display: none;
		}
		.actions .explore {
			padding-inline: 0;
			gap: 0.35rem;
		}
	}
</style>
