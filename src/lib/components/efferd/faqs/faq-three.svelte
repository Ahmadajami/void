<script lang="ts">
	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import { DecorIcon } from '#lib/components/ui/decor-icon/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { onMount } from 'svelte';
	const rtl = getLocale() === 'ar';
	const faqs = [
		{ id: 'location', title: m.home_where(), content: m.home_address() },
		{ id: 'rates', title: m.home_rates(), content: m.home_seating() },
		{ id: 'duration', title: m.home_time(), content: m.home_duration() },
		{ id: 'gaming', title: m.home_pc(), content: m.home_console() },
		{ id: 'orders', title: m.home_delivery(), content: m.home_inside() }
	];
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
</script>

<div class="relative self-start">
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-y-0 inset-s-3 w-px bg-border"
	></div>
	{#if ready}
		<Accordion.Root type="single" value="location" class="rounded-none border-x-0 border-y">
			{#each faqs as item (item.id)}
				<Accordion.Item value={item.id} class="group relative ps-5">
					<DecorIcon
						position={rtl ? 'bottom-right' : 'bottom-left'}
						class="size-3 group-last:hidden ltr:left-3.25 rtl:right-3.25"
					/>
					<Accordion.Trigger class="min-h-14 focus-visible:underline">
						{item.title}
					</Accordion.Trigger>
					<Accordion.Content class="leading-relaxed text-muted-foreground">
						{item.content}
					</Accordion.Content>
				</Accordion.Item>
			{/each}
		</Accordion.Root>
	{:else}
		<dl class="divide-y border-y">
			{#each faqs as item (item.id)}
				<div class="py-4 ps-9 pe-4">
					<dt class="font-medium">{item.title}</dt>
					<dd class="mt-2 leading-relaxed text-muted-foreground">{item.content}</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>
