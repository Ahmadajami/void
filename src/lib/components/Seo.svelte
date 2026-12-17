<script lang="ts">
	import { page } from '$app/state';
	import { baseLocale, getLocale, locales } from '#lib/paraglide/runtime.js';
	import { absoluteUrl, origin, siteName } from '#lib/site.js';

	let { title, description }: { title: string; description: string } = $props();
	const canonical = $derived(absoluteUrl(page.url.pathname, getLocale()));
	const image = new URL('/images/icon-512.png', origin).href;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#each locales as locale (locale)}
		<link rel="alternate" hreflang={locale} href={absoluteUrl(page.url.pathname, locale)} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={absoluteUrl(page.url.pathname, baseLocale)} />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonical} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={image} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
