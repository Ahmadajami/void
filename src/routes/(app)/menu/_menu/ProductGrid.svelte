<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import type { Category, Product } from './types.js';
	import ProductCard from './ProductCard.svelte';
	import CategoryNav from './CategoryNav.svelte';
	import MenuSearch from './MenuSearch.svelte';

	let { products, categories }: { products: Product[]; categories: Category[] } = $props();
	let query = $state('');
	let enhanced = $state(false);
	onMount(() => {
		enhanced = true;
	});

	function normalize(value: string) {
		return value
			.normalize('NFD')
			.replace(/\p{M}|ـ/gu, '')
			.toLowerCase()
			.trim();
	}
	const term = $derived(normalize(query));
	function matches(product: Product) {
		if (!term) return true;
		const names = Object.values(product.options ?? {})
			.flat()
			.map((option) => option.name);
		return [product.name, product.description, ...names].some(
			(text) => normalize(text.en).includes(term) || normalize(text.ar).includes(term)
		);
	}
	const sections = $derived(
		categories
			.map((category) => ({
				...category,
				items: products.filter((product) => product.category === category.id && matches(product))
			}))
			.filter((section) => section.items.length)
	);
</script>

<div id="all" class="flex scroll-mt-28 flex-col gap-3">
	<p class="text-sm text-muted-foreground">{m.menu_preview()}</p>
	{#if enhanced}<MenuSearch bind:query />{/if}
</div>
{#if sections.length}
	<CategoryNav categories={sections} />
	{#each sections as section (section.id)}
		<section id={section.id} class="scroll-mt-28">
			<h2 class="mb-4 flex items-baseline gap-3 text-2xl font-bold sm:text-3xl">
				{section.name}<span class="text-sm text-primary-text">({section.items.length})</span>
			</h2>
			<ul class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
				{#each section.items as product (product.id)}
					<li><ProductCard {product} {enhanced} /></li>
				{/each}
			</ul>
		</section>
	{/each}
{:else}
	<p role="status" class="py-12 text-center">{m.menu_empty()}</p>
{/if}
