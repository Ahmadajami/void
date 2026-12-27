<script lang="ts">
	import { resolve } from '$app/paths';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { localizedPath } from '#lib/site.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { section, label, title, description, subtitle } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	import Coffee from '@lucide/svelte/icons/coffee';
	import { Utensils } from '@lucide/svelte';
	import Wind from '@lucide/svelte/icons/wind';
	const menu = [
		['coffee', Coffee, m.home_coffee(), m.home_mix()],
		['snacks', Utensils, m.home_snacks(), m.home_order()],
		['shisha', Wind, m.home_shisha(), m.home_flavor()]
	] as const;
</script>

<section
	class={[
		section,
		'grid grid-cols-1 items-center min-[761px]:grid-cols-[44%_1fr] min-[761px]:gap-[7vw]'
	]}
	id="menu"
>
	<div
		class="rounded-full mask-[radial-gradient(ellipse,currentColor_57%,transparent_72%)] max-[761px]:max-w-90 max-[761px]:justify-self-center dark:mix-blend-screen"
	>
		<enhanced:img
			src="./art/latte.png?w=360;480;600;720;900;1080;1254"
			alt={m.home_latte()}
			loading="lazy"
			sizes="(max-width:760px) min(90vw, 360px), 37.84vw"
		/>
	</div>
	<div>
		<p class={label}>{m.home_menu()}</p>
		<h2 class={title}>{m.home_food()}</h2>
		<div class="grid gap-6 pt-3">
			{#each menu as [id, Icon, item, detail] (id)}
				<div class="flex gap-4 border-t pt-6">
					<Icon class="mt-1 shrink-0 text-primary-text" aria-hidden="true" />
					<div>
						<h3 class={subtitle}>
							<a class="hover:underline" href={resolve(localizedPath('/menu#' + id, getLocale()))}>
								{item}
							</a>
						</h3>
						<p class={description}>{detail}</p>
					</div>
				</div>
			{/each}
			<Button
				variant="secondary"
				href={resolve(localizedPath('/menu', getLocale()))}
				class="h-auto min-h-12 w-fit max-w-full rounded-full px-5 text-center whitespace-normal"
			>
				{m.menu_explore()}
			</Button>
		</div>
	</div>
</section>
