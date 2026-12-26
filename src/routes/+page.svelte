<script lang="ts">
	import displayFont from './_home/art/anton.woff2?url';
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { absoluteUrl, origin, siteName } from '#lib/site.js';
	import Hero from './_home/Hero.svelte';
	import GamingSpaces from './_home/GamingSpaces.svelte';
	import Rooms from './_home/Rooms.svelte';
	import Menu from './_home/Menu.svelte';
	import Visit from './_home/Visit.svelte';
	import Footer from './_home/Footer.svelte';
	import type { PageProps } from './$types';
	let { data, form }: PageProps = $props();
	let booking = $derived(form?.form ?? data.form);
	let seat = $derived<string>(booking.data.seat);
	const business = {
		'@context': 'https://schema.org',
		'@type': 'LocalBusiness',
		'@id': origin + '/#void',
		name: siteName,
		logo: new URL('/images/icon-512.png', origin).href,
		url: absoluteUrl('/', getLocale()),
		description: m.home_description(),
		image: new URL('/Void-Logo.png', origin).href,
		address: { '@type': 'PostalAddress', addressLocality: m.home_city(), addressCountry: 'SY' },
		areaServed: m.home_district()
	};
	const jsonLd =
		'<script type="application/ld+json">' +
		JSON.stringify(business).replaceAll('<', '\\u003c') +
		'\x3c/script>';
</script>

<Seo title={m.home_title()} description={m.home_description()} />
<svelte:head>
	<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href={displayFont} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- Local data with HTML delimiters escaped. -->
	{@html jsonLd}
</svelte:head>

<Hero />
<GamingSpaces />
<Rooms
	onChoose={(number: string) => {
		seat = number;
	}}
/>
<Menu />
<Visit bind:seat data={booking} />
<Footer />
