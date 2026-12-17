<script lang="ts" generics="C extends Component">
	import { onMount, type Component, type ComponentProps } from 'svelte';

	let { this: importer, ...rest }: { this: () => Promise<C | null> } & ComponentProps<C> = $props();
	let Comp = $state.raw<Component | null>(null);

	onMount(() => {
		let active = true;
		void importer().then((component) => {
			if (active) Comp = component;
		});
		return () => {
			active = false;
		};
	});
</script>

{#if Comp}
	<Comp {...rest} />
{/if}
