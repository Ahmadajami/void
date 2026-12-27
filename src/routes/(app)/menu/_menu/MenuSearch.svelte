<script lang="ts">
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';
	let { query = $bindable() }: { query: string } = $props();
	let input: HTMLInputElement | null = $state(null);
</script>

<search class="flex items-center gap-2">
	<Input
		type="search"
		class="h-11"
		aria-label={m.menu_search()}
		placeholder={m.menu_search()}
		bind:value={query}
		bind:ref={input}
	/>
	{#if query}
		<Button
			variant="outline"
			class="h-11"
			onclick={() => {
				query = '';
				input?.focus();
			}}
		>
			{m.menu_clear()}
		</Button>
	{/if}
</search>
