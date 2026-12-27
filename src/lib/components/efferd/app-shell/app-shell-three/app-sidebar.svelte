<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { Snippet } from 'svelte';
	let { navigation }: { navigation: Snippet<[close?: () => void]> } = $props();
	const sidebar = Sidebar.useSidebar();
</script>

{#if !sidebar.isMobile}
	<!-- The desktop primitive uses logical start for its default side. -->
	<Sidebar.Root collapsible="icon" variant="inset">
		<Sidebar.Content>{@render navigation()}</Sidebar.Content>
	</Sidebar.Root>
{/if}
