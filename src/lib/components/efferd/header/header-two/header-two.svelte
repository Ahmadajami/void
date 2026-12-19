<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import Lazy from '#lib/components/app/Lazy.svelte';
	import { siteName } from '#lib/site.js';
	import SiteControls from '#lib/components/app/SiteControls.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { createScroll } from '#lib/hooks/use-scroll.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import MobileNav from './mobile-nav.svelte';
	import { navLinks } from './nav-links.js';
	const scroll = createScroll(10);

	async function loadSignature() {
		try {
			return (await import('#lib/components/spell/signature/index.js')).Signature;
		} catch {
			return null;
		}
	}
</script>

<header
	class="sticky top-0 z-40 border-b bg-background text-foreground"
	class:scrolled={scroll.scrolled}
	class:shy={scroll.scrollingDown && scroll.y > 200}
	class:floating={scroll.y > 300}
>
	<nav
		aria-label={m.nav_main()}
		class="flex min-h-17 items-center justify-between gap-2 px-[4vw] sm:min-h-21 sm:px-[6vw]"
	>
		<a class="brand text-primary-text" href="#top" aria-label={siteName} dir="ltr">
			<span class="font-black tracking-tight italic">{siteName}</span>
			<Lazy
				this={loadSignature}
				text={siteName}
				color="currentColor"
				fontSize={20}
				duration={0.8}
				class="h-full w-full"
			/>
		</a>
		<ul class="hidden items-center gap-1 lg:flex">
			{#each navLinks as { label, href } (href)}
				<li>
					<Button variant="ghost" {href} class="h-11 text-[0.93rem] text-muted-foreground">
						{label()}
					</Button>
				</li>
			{/each}
		</ul>
		<div class="flex items-center gap-1 sm:gap-4">
			<SiteControls />
			<Button
				variant="outline"
				class="hidden h-11 rounded-full border-primary px-5 text-primary-text hover:bg-accent hover:text-accent-foreground sm:flex"
				href="#visit"
			>
				{m.home_visit()}<ArrowUpRight aria-hidden="true" class="rtl:-scale-x-100" />
			</Button>
			<MobileNav />
		</div>
	</nav>
</header>

<style>
	.brand {
		display: grid;
		place-items: center;
		width: clamp(5.25rem, 10vw, 7.75rem);
		height: clamp(3rem, 6vw, 4.5rem);
		font-size: clamp(1.5rem, 3vw, 2rem);
		filter: drop-shadow(0 0 8px color-mix(in oklch, var(--primary) 35%, transparent));
	}
	.brand > *,
	.brand :global(svg) {
		grid-area: 1/1;
	}
	.brand:has(:global(path)) span {
		display: none;
	}
	header:has(:global(details[open])) {
		position: relative;
	}
	header.shy:not(:focus-within, :has(:global(details[open]))) {
		translate: 0 -100%;
	}
	.floating {
		box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
	}
	@media (prefers-reduced-motion: no-preference) {
		header {
			transition: translate 200ms ease;
		}
	}
	.scrolled {
		background: color-mix(in oklch, var(--background) 92%, transparent);
		backdrop-filter: blur(12px);
	}
</style>
