<script lang="ts">
	import { section, label, title, description, subtitle } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	const menu = [
		[m.home_coffee(), m.home_mix()],
		[m.home_snacks(), m.home_order()],
		[m.home_shisha(), m.home_flavor()]
	];
</script>

<section
	class={[
		section,
		'grid grid-cols-1 items-center min-[761px]:grid-cols-[44%_1fr] min-[761px]:gap-[7vw]'
	]}
	id="menu"
>
	<div
		class="rounded-full [mask-image:radial-gradient(ellipse,currentColor_57%,transparent_72%)] max-[761px]:max-w-90 max-[761px]:justify-self-center dark:mix-blend-screen"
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
			{#each menu as [item, detail] (item)}
				<div class="border-t pt-6">
					<h3 class={subtitle}>{item}</h3>
					<p class={description}>{detail}</p>
				</div>
			{/each}
		</div>
	</div>
</section>
