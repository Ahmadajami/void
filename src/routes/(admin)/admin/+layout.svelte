<script lang="ts">
	import AdminShell from '#lib/components/app/AdminShell.svelte';
	import type { LayoutProps } from './$types';
	let { children }: LayoutProps = $props();
</script>

<svelte:head><meta name="robots" content="noindex,nofollow" /></svelte:head>
<AdminShell>{@render children()}</AdminShell>
