<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import House from '@lucide/svelte/icons/house';
	import Coffee from '@lucide/svelte/icons/coffee';
	import AppShell from '#lib/components/efferd/app-shell/app-shell-three/app-shell.svelte';
	import SiteControls from './SiteControls.svelte';
	import { getLocale, getTextDirection } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import { localizedPath, siteName, unlocalizedPath } from '#lib/site.js';

	let { children }: { children: Snippet } = $props();
	const links = $derived([
		{
			label: m.admin_title(),
			icon: LayoutDashboard,
			reload: true,
			href: resolve(localizedPath('/admin', getLocale())),
			active: unlocalizedPath(page.url) === '/admin'
		},
		{ label: siteName, icon: House, href: resolve(localizedPath('/', getLocale())), active: false },
		{
			label: m.home_menu(),
			icon: Coffee,
			href: resolve(localizedPath('/menu', getLocale())),
			active: false
		}
	]);
</script>

<AppShell title={m.admin_title()} rtl={getTextDirection() === 'rtl'} {children}>
	{#snippet actions()}<SiteControls />{/snippet}
	{#snippet navigation(close)}
		<nav aria-label={m.nav_main()} class="flex flex-col gap-1 p-2">
			{#each links as link (link.href)}
				<a
					href={link.href}
					data-sveltekit-reload={link.reload ? true : undefined}
					onclick={close}
					aria-label={link.label}
					title={link.label}
					aria-current={link.active ? 'page' : undefined}
					class="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground [&:nth-child(2)]:mt-5"
				>
					<link.icon class="size-5 shrink-0" /><span class="group-data-[collapsible=icon]:sr-only">
						{link.label}
					</span>
				</a>
			{/each}
		</nav>
	{/snippet}
	{#snippet fallback()}
		<nav aria-label={m.nav_main()} class="flex flex-wrap gap-4 px-4 md:hidden">
			{#each links.slice(1) as link (link.href)}<a class="py-3 underline" href={link.href}>
					{link.label}
				</a>{/each}
		</nav>
	{/snippet}
</AppShell>
