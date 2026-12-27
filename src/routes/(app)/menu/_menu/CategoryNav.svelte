<script lang="ts">
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import type { Category } from './types.js';
	let { categories }: { categories: Category[] } = $props();
	const links = $derived([{ id: 'all', name: m.menu_all() }, ...categories]);
	const active = $derived(links.find((link) => '#' + link.id === page.url.hash)?.id ?? 'all');
</script>

<nav
	aria-label={m.menu_categories()}
	data-lenis-prevent-touch
	class="flex w-full gap-2 overflow-x-auto border-y bg-background py-3"
>
	{#each links as link (link.id)}
		<Badge
			href={'#' + link.id}
			aria-current={link.id === active ? 'location' : undefined}
			variant={link.id === active ? 'default' : 'secondary'}
			class="h-auto min-h-11 px-5 text-base hover:underline focus-visible:-outline-offset-4"
		>
			{link.name}
		</Badge>
	{/each}
</nav>
