<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
</script>

<footer class="flex flex-wrap justify-between gap-4 border-t px-[5vw] py-10 font-bold">
	<a class="flex min-h-11 items-center gap-2" href="#top">
		{m.home_top()}<ArrowUp size={18} aria-hidden="true" />
	</a><span class="self-center">{m.home_location()} · {m.home_country()}</span>
</footer>
