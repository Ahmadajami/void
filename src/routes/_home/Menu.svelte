<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	const menu = [
		[m.home_coffee(), m.home_mix()],
		[m.home_snacks(), m.home_order()],
		[m.home_shisha(), m.home_flavor()]
	];
</script>

<section id="menu">
	<div class="drink">
		<enhanced:img
			src="./art/latte.png"
			alt={m.home_latte()}
			loading="lazy"
			sizes="(max-width:760px) 90vw, 40vw"
		/>
	</div>
	<div>
		<p class="label">{m.home_menu()}</p>
		<h2>{m.home_food()}</h2>
		<div class="grid gap-6 pt-3">
			{#each menu as [title, detail] (title)}
				<div class="border-t pt-6">
					<h3>{title}</h3>
					<p>{detail}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<style>
	#menu {
		background: var(--muted);
		color: var(--foreground);
		display: grid;
		grid-template-columns: 44% 1fr;
		align-items: center;
		gap: 7vw;
	}
	.drink {
		border-radius: 50%;
		mask-image: radial-gradient(ellipse, #000 57%, transparent 72%);
	}
	:global(.dark) .drink {
		mix-blend-mode: screen;
	}
	@media (max-width: 760px) {
		#menu {
			grid-template-columns: 100%;
			gap: 0;
		}
		.drink {
			max-width: 360px;
			justify-self: center;
		}
	}
</style>
