<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { m } from '#lib/paraglide/messages.js';
	import ProductDetails from './ProductDetails.svelte';
	import type { Product } from './types.js';

	let { product, enhanced }: { product: Product; enhanced: boolean } = $props();
	const locale = getLocale();
	const price = $derived(
		product.starting
			? m.menu_from({ amount: product.price })
			: m.menu_price({ amount: product.price })
	);
</script>

{#snippet summary()}
	<span class="flex w-full items-center gap-3 p-3 text-start md:p-5">
		{#if product.image}
			<enhanced:img
				src="../../_home/art/latte.png?w=80;160;240"
				alt=""
				sizes="(min-width:768px) 96px,64px"
				loading="lazy"
				class="size-16 shrink-0 rounded-lg object-cover md:size-24"
			/>
		{/if}
		<span class="flex min-w-0 flex-1 flex-col gap-1 wrap-anywhere">
			<strong class="text-lg leading-tight">{product.name[locale]}</strong>
			<span class="text-sm text-muted-foreground">{product.description[locale]}</span>
			<span class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
				<span class="text-primary-text">{price}</span>
				{#if product.available}
					<span class="sr-only">{m.menu_available()}</span>
				{:else}
					<span class="rounded-md bg-secondary px-2 py-1 text-secondary-foreground">
						{m.menu_sold_out()}
					</span>
				{/if}
			</span>
		</span>
		<ChevronRight aria-hidden="true" class="size-4 shrink-0 rtl:rotate-180" />
	</span>
{/snippet}

<Card.Root
	size="sm"
	class="h-full py-0 focus-within:ring-2 focus-within:ring-ring hover:ring-primary"
>
	<Card.Content class="flex-1 px-0">
		{#if enhanced}
			<Dialog.Root>
				<Dialog.Trigger class="flex size-full cursor-pointer items-center">
					{@render summary()}
				</Dialog.Trigger>
				<Dialog.Content
					showCloseButton={false}
					data-lenis-prevent
					class="max-h-[85dvh] overflow-y-auto motion-reduce:animate-none!"
				>
					<Dialog.Header class="text-start">
						<div class="flex items-center justify-between gap-3">
							<Dialog.Title>{product.name[locale]}</Dialog.Title>
							<Dialog.Close
								class="min-h-11 shrink-0 cursor-pointer rounded-full bg-secondary px-4 text-secondary-foreground"
							>
								{m.space_close()}
							</Dialog.Close>
						</div>
						<Dialog.Description>{product.description[locale]}</Dialog.Description>
					</Dialog.Header>
					<ProductDetails {product} {price} />
				</Dialog.Content>
			</Dialog.Root>
		{:else}
			<details>
				<summary class="cursor-pointer list-none rounded-xl">{@render summary()}</summary>
				<div class="p-4"><ProductDetails {product} {price} /></div>
			</details>
		{/if}
	</Card.Content>
</Card.Root>
