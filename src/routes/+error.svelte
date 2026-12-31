<script lang="ts">
	import { resolve } from '$app/paths';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { localizedPath, siteName } from '#lib/site.js';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<svelte:head>
	<title>{error.status} · {siteName}</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main
	id="main"
	tabindex="-1"
	class="grid min-h-svh place-items-center bg-background px-6 py-12 text-foreground"
>
	<div class="w-full max-w-xl text-start">
		<p class="font-mono text-sm font-semibold text-primary">
			<bdi dir="ltr">{siteName} / {error.status}</bdi>
		</p>
		<h1 class="mt-5 text-3xl leading-tight font-semibold text-balance sm:text-5xl">
			{error.message}
		</h1>
		{#if error.incidentId}
			<p class="mt-5 text-sm text-muted-foreground">
				{m.error_reference()} <bdi class="font-mono wrap-anywhere">{error.incidentId}</bdi>
			</p>
		{/if}
		<a
			class="mt-8 inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-medium text-primary-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
			href={resolve(localizedPath('/', getLocale()))}
			data-sveltekit-reload
		>
			{m.error_home()}
		</a>
	</div>
</main>
