<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { Snippet } from 'svelte';
	import AppHeader from './app-header.svelte';
	import AppSidebar from './app-sidebar.svelte';

	let {
		children,
		navigation,
		actions,
		fallback,
		title,
		rtl
	}: {
		children: Snippet;
		navigation: Snippet<[close?: () => void]>;
		actions: Snippet;
		fallback: Snippet;
		title: string;
		rtl: boolean;
	} = $props();
</script>

<Sidebar.Provider class="motion-reduce:[&_*]:transition-none">
	<AppSidebar {navigation} />
	<Sidebar.Inset id="main" tabindex={-1} class="min-w-0 md:peer-data-[variant=inset]:mx-2!">
		<AppHeader {title} {actions} {navigation} {fallback} {rtl} />
		<div class="flex flex-1 flex-col gap-4 p-4 md:p-6">
			{@render children()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
