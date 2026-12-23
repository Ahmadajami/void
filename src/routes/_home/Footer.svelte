<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import ArrowUp from '@lucide/svelte/icons/a-arrow-up';
</script>

<footer class="flex flex-wrap justify-between gap-4 border-t px-[5vw] py-10 font-bold">
	<div class="flex w-full flex-wrap items-center justify-between gap-6 pb-6">
		<bdi dir="ltr" class="font-display text-[clamp(4rem,10vw,10rem)] leading-none">VOID</bdi>
		<div class="flex flex-wrap gap-x-6 text-primary-text">
			<a class="py-3 hover:underline" href="#rooms">{m.home_spaces()}</a><a
				class="py-3 hover:underline"
				href="#menu"
			>
				{m.home_menu()}
			</a><a class="py-3 hover:underline" href="#visit">{m.home_visit()}</a>
		</div>
	</div>
	<a class="flex min-h-11 items-center gap-2" href="#top">
		{m.home_top()}<ArrowUp size={18} aria-hidden="true" />
	</a><span class="self-center">{m.home_location()} · {m.home_country()}</span>
</footer>
