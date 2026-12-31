<script lang="ts">
	import { resolve } from '$app/paths';
	import { MediaQuery } from 'svelte/reactivity';
	import type { Snippet } from 'svelte';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import { Button } from '#lib/components/ui/button/index.js';
	import { mode } from 'mode-watcher';
	import Lazy from '#lib/components/app/Lazy.svelte';
	import SiteControls from '#lib/components/app/SiteControls.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { localizedPath, siteName } from '#lib/site.js';

	let { title, description, children }: { title: string; description: string; children: Snippet } =
		$props();
	const motion = new MediaQuery('(min-width: 64rem) and (prefers-reduced-motion: no-preference)');
</script>

<svelte:head>
	<title>{title} · {siteName}</title><meta name="robots" content="noindex,nofollow" />
</svelte:head>
<main id="main" tabindex="-1" class="relative min-h-dvh lg:grid lg:grid-cols-2">
	<div
		class="relative hidden h-full flex-col border-e bg-secondary p-10 lg:flex dark:bg-secondary/20"
	>
		<div
			class="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-background"
		></div>

		<a
			aria-label={m.home_nav()}
			class="relative z-10 me-auto"
			href={resolve(localizedPath('/', getLocale()))}
		>
			<strong>{siteName}</strong>
		</a>

		<div class="z-10 mt-auto">
			<blockquote class="flex flex-col gap-2">
				<p class="text-xl">{m.auth_tagline()}</p>
				<footer class="font-mono text-sm font-semibold">{siteName}</footer>
			</blockquote>
		</div>

		{#if motion.current}
			<div aria-hidden="true" class="pointer-events-none absolute inset-0">
				<Lazy
					this={() =>
						import('#lib/components/svelte-bits/WebThread.svelte').then((module) => module.default)}
					colors={['var(--primary)', 'var(--color-brand-text)']}
					coreColor="var(--foreground)"
					lightMode={mode.current === 'light'}
					spread={0.12}
				/>
			</div>
		{/if}
	</div>

	<div class="relative flex min-h-svh flex-col px-5 sm:px-8">
		<div aria-hidden="true" class="absolute inset-0 isolate -z-10 opacity-60 contain-strict">
			<div
				class="absolute top-0 right-0 h-320 w-140 -translate-y-87.5 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,--theme(--color-foreground/.06)_0,hsla(0,0%,55%,.02)_50%,--theme(--color-foreground/.01)_80%)]"
			></div>
			<div
				class="absolute top-0 right-0 h-320 w-60 [translate:5%_-50%] rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)]"
			></div>
			<div
				class="absolute top-0 right-0 h-320 w-60 -translate-y-87.5 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)]"
			></div>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-2 py-5">
			<Button href={resolve(localizedPath('/', getLocale()))} variant="ghost">
				<ChevronLeftIcon class="rtl:rotate-180" data-icon="inline-start" />{m.home_nav()}
			</Button>
			<SiteControls />
		</div>
		<div class="mx-auto my-auto flex w-full max-w-sm flex-col gap-4 pb-16">
			<strong class="lg:hidden">{siteName}</strong>
			<div class="flex flex-col gap-1">
				<h1 class="text-2xl font-bold">{title}</h1>
				<p class="text-base text-muted-foreground">{description}</p>
			</div>
			{@render children()}
		</div>
	</div>
</main>
