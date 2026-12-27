<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { asset, resolve } from '$app/paths';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { localizedPath, siteName, themeColor } from '#lib/site.js';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import './layout.css';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<meta name="theme-color" content={themeColor} />
	<link rel="icon" href={asset('favicon.ico')} sizes="16x16 32x32 48x48" />
	<link rel="icon" type="image/svg+xml" href={asset('images/favicon.svg')} />
	<link rel="apple-touch-icon" sizes="180x180" href={asset('images/icon-180.png')} />
	<meta name="apple-mobile-web-app-title" content={siteName} />
	<meta name="mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<link rel="manifest" href={resolve(localizedPath('/manifest.json', getLocale()))} />
</svelte:head>

<ModeWatcher synchronousModeChanges />
<Toaster />
<a
	href="#main"
	class="sr-only focus:not-sr-only focus:absolute focus:inset-s-4 focus:top-4 focus:z-60 focus:rounded-md focus:bg-primary focus:p-3 focus:text-primary-foreground"
>
	{m.nav_skip_to_content()}
</a>
{@render children()}
