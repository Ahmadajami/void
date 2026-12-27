<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { siteName } from '#lib/site.js';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<Seo title={m.home_menu() + ' · ' + siteName} description={m.menu_description()} />
<div class="mx-auto w-full max-w-7xl px-[6vw] pb-16">
	<div class="relative isolate grid min-h-64 items-center py-16 sm:min-h-96">
		<div class="z-10 max-w-[65%]">
			<p class="font-bold text-primary-text">{m.menu_service()}</p>
			<h1
				class="mt-4 text-[clamp(2rem,7vw,6rem)] leading-tight font-bold text-balance [&:lang(en)]:font-display [&:lang(en)]:font-normal [&:lang(en)]:uppercase"
			>
				{m.home_menu()}
			</h1>
		</div>
		<enhanced:img
			src="../_home/art/latte.png?w=240;480;720;900"
			alt=""
			sizes="(max-width:1280px) 36vw, 460px"
			class="absolute inset-e-0 w-2/5 mask-[radial-gradient(ellipse,currentColor_48%,transparent_72%)] dark:mix-blend-screen"
		/>
	</div>
	<div class="grid gap-8 md:grid-cols-3">
		{#each data.categories as category, i (category.id)}
			<section id={category.id} class="scroll-mt-28 border-t pt-5 target:border-primary">
				<span aria-hidden="true" class="font-display text-xl text-primary-text">0{i + 1}</span>
				<h2 class="my-3 text-2xl font-bold">{category.name}</h2>
				<p class="leading-relaxed text-muted-foreground">{category.description}</p>
			</section>
		{/each}
	</div>
</div>
