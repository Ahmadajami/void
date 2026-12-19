<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { page } from '$app/state';
	import { baseLocale, getLocale, locales } from '#lib/paraglide/runtime.js';
	import { absoluteUrl, origin, siteName } from '#lib/site.js';

	let { title, description }: { title: string; description: string } = $props();
	const canonical = $derived(absoluteUrl(page.url.pathname, getLocale()));
	const image = new URL('/Void-Logo.png', origin).href;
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
	<meta property="og:image:alt" content={m.home_sign()} />
	<meta name="twitter:image:alt" content={m.home_sign()} />
	<meta property="og:image:width" content="1344" />
	<meta property="og:image:height" content="756" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
