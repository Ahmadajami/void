<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import { Signature } from '#lib/components/spell/signature/index.js';
	import { resolve } from '$app/paths';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { localizedPath, siteName } from '#lib/site.js';
	import SiteControls from '#lib/components/app/SiteControls.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { createScroll } from '#lib/hooks/use-scroll.svelte.js';
	import { m } from '#lib/paraglide/messages.js';
	import MobileNav from './mobile-nav.svelte';
	import { homeLink, navLinks } from './nav-links.js';
	const scroll = createScroll(10);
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
		<a
			class="brand text-primary-text"
			href={resolve(localizedPath('/#top', getLocale()))}
			aria-label={siteName}
			dir="ltr"
		>
			<Signature />
		</a>
		<ul class="hidden items-center gap-1 lg:flex">
			{#each navLinks() as { label, href, current } (href)}
				<li>
					<Button
						variant="ghost"
						{href}
						aria-current={current ? 'page' : undefined}
						class="h-11 text-[0.93rem] text-muted-foreground"
					>
						{label()}
					</Button>
				</li>
			{/each}
		</ul>
		<div class="flex items-center gap-1 sm:gap-4">
			<SiteControls />
			<Button
				variant="secondary"
				class="hidden h-11 rounded-full px-5 sm:flex"
				href={homeLink('#visit')}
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
