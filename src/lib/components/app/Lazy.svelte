<script lang="ts" generics="P extends object">
	import { onMount, type Component } from 'svelte';

	let { this: importer, ...rest }: { this: () => Promise<Component<P> | null> } & NoInfer<P> =
		$props();
	let Comp = $state.raw<Component<P> | null>(null);

	onMount(() => {
		let active = true;
		void Promise.resolve()
			.then(() => importer())
			.then((component) => {
				if (active) Comp = component;
			})
			.catch(() => {
				/* Keep the server-rendered fallback. */
			});
		return () => {
			active = false;
		};
	});
</script>

{#if Comp}
	<!-- svelte-check types rest as Omit<Props, "this"> even though this belongs to Lazy. -->
	<!-- eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -->
	<Comp {...rest as P} />
{/if}
