<script lang="ts">
	import { dev } from '$app/env';
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { siteName } from '#lib/site.js';
	import type { PageProps } from './$types';
	import Hero from './_menu/Hero.svelte';
	import CategoryNav from './_menu/CategoryNav.svelte';
	import ProductGrid from './_menu/ProductGrid.svelte';
	let { data }: PageProps = $props();
</script>

<Seo title={m.home_menu() + ' · ' + siteName} description={m.menu_description()} />
<div class="flex w-full min-w-0 flex-col gap-6 px-5 pt-7 pb-16 sm:px-7 lg:px-9">
	<Hero />
	<p class="text-center font-semibold text-primary-text">{m.menu_service()}</p>
	{#if dev && data.products.length}
		<ProductGrid {...data} />
	{:else}
		<CategoryNav categories={data.categories} />
		<div id="all" class="grid scroll-mt-28 gap-8 md:grid-cols-3">
			{#each data.categories as category, i (category.id)}
				<section id={category.id} class="scroll-mt-28 border-t pt-5 target:border-primary">
					<span aria-hidden="true" class="font-display text-xl text-primary-text">0{i + 1}</span>
					<h2 class="my-3 text-2xl font-bold">{category.name}</h2>
					<p class="leading-relaxed text-muted-foreground">{category.description}</p>
				</section>
			{/each}
		</div>
	{/if}
</div>
