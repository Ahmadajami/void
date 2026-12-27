<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import { onMount, type Snippet } from 'svelte';
	let {
		title,
		actions,
		navigation,
		fallback,
		rtl
	}: {
		title: string;
		actions: Snippet;
		navigation: Snippet<[close?: () => void]>;
		fallback: Snippet;
		rtl: boolean;
	} = $props();
	const sidebar = Sidebar.useSidebar();
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

<header
	class="sticky top-0 z-20 flex min-h-14 flex-wrap items-center gap-2 border-b bg-background px-3"
>
	{#if mounted}
		{#if sidebar.isMobile}
			<Sheet.Root bind:open={() => sidebar.openMobile, sidebar.setOpenMobile}>
				<Sheet.Trigger class="grid size-11 place-items-center" aria-label={m.nav_open()}>
					<Menu />
				</Sheet.Trigger>
				<Sheet.Content
					side={rtl ? 'right' : 'left'}
					showCloseButton={false}
					class="overflow-y-auto motion-reduce:animate-none!"
				>
					<Sheet.Header class="flex-row items-center justify-between">
						<Sheet.Title>{m.nav_main()}</Sheet.Title>
						<Sheet.Description class="sr-only">{m.nav_description()}</Sheet.Description>
						<Sheet.Close class="grid size-11 place-items-center" aria-label={m.nav_close()}>
							<X />
						</Sheet.Close>
					</Sheet.Header>
					{@render navigation(() => sidebar.setOpenMobile(false))}
				</Sheet.Content>
			</Sheet.Root>
		{:else}
			<Sidebar.Trigger
				class="size-11 rtl:[&_svg]:-scale-x-100"
				aria-label={sidebar.open ? m.nav_close() : m.nav_open()}
				aria-expanded={sidebar.open}
			/>
		{/if}
	{/if}
	<span class="me-auto text-sm font-medium">{title}</span>
	{@render actions()}
</header>
{#if !mounted}{@render fallback()}{/if}
