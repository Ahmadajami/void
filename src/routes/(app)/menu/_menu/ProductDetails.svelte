<script lang="ts">
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import type { Product } from './types.js';
	let { product, price }: { product: Product; price: string } = $props();
	const groups = {
		sizes: m.menu_sizes,
		flavors: m.menu_flavors,
		mixes: m.menu_mixes,
		extras: m.menu_extras
	};
	const keys = ['sizes', 'flavors', 'mixes', 'extras'] as const;
</script>

<div class="flex flex-col gap-4">
	<p class="flex flex-wrap justify-between gap-2 font-bold">
		<span class="text-primary-text">{price}</span>{product.available
			? m.menu_available()
			: m.menu_sold_out()}
	</p>
	{#each keys as key (key)}
		{@const choices = product.options?.[key]}
		{#if choices?.length}
			<div class="border-t pt-3">
				<h3 class="font-semibold">{groups[key]()}</h3>
				<dl>
					{#each choices as choice (choice.id)}
						<div class="mt-2 flex flex-wrap justify-between gap-2">
							<dt>{choice.name[getLocale()]}</dt>
							<dd>
								{key === 'extras'
									? m.menu_extra({ amount: choice.price })
									: m.menu_price({ amount: choice.price })}
							</dd>
						</div>
					{/each}
				</dl>
			</div>
		{/if}
	{/each}
</div>
