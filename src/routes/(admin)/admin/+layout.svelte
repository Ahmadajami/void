<script lang="ts">
	import SiteControls from '#lib/components/app/SiteControls.svelte';
	import { resolve } from '$app/paths';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { localizedPath, siteName } from '#lib/site.js';
	import type { LayoutProps } from './$types';
	let { children }: LayoutProps = $props();
</script>

<svelte:head><meta name="robots" content="noindex,nofollow" /></svelte:head>
<header class="flex flex-wrap items-center justify-between gap-3 border-b px-[5vw] py-3">
	<nav aria-label={m.nav_main()} class="flex flex-wrap items-center gap-5">
		<a class="font-bold text-primary-text" href={resolve(localizedPath('/', getLocale()))}>
			{siteName}
		</a>
		<a
			class="py-3 underline-offset-4 hover:underline"
			href={resolve(localizedPath('/menu', getLocale()))}
		>
			{m.home_menu()}
		</a>
	</nav>
	<SiteControls />
</header>
<main id="main" tabindex="-1" class="mx-auto w-full max-w-6xl px-[5vw] py-16">
	{@render children()}
</main>
