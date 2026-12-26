<script lang="ts">
	import { section, label, title, description } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	import BookingForm from './BookingForm.svelte';
	import type { PageData } from '../$types';
	import FaqThree from '#lib/components/efferd/faqs/faq-three.svelte';
	let { seat = $bindable(), data }: { seat: string; data: PageData['form'] } = $props();
</script>

<section class={section} id="visit">
	<p class={label}>{m.home_questions()}</p>
	<h2 class={title}>{m.home_visit()}</h2>
	<div class="grid gap-10 lg:grid-cols-2 lg:gap-[6vw]">
		<div>
			<h3 class="mb-4 text-xl font-bold">{m.home_booking()}</h3>
			<p class={description}>{m.home_confirm()}</p>
			<BookingForm bind:seat {data} />
		</div>
		<FaqThree />
	</div>
</section>
