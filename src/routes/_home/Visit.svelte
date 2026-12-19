<script lang="ts">
	import { section, label, title, description } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	const questions = [
		[m.home_where(), m.home_address()],
		[m.home_how(), m.home_confirm()],
		[m.home_time(), m.home_duration()],
		[m.home_pc(), m.home_console()],
		[m.home_delivery(), m.home_inside()]
	];
</script>

<section class={section} id="visit">
	<p class={label}>{m.home_questions()}</p>
	<h2 class={title}>{m.home_visit()}</h2>
	{#each questions as [question, answer] (question)}
		<details class="border-t" open={question === m.home_where() || question === m.home_how()}>
			<summary class="cursor-pointer py-5.5 text-[clamp(1.1rem,1.6vw,1.6rem)] font-semibold">
				{question}
			</summary>
			<p class={[description, 'pb-8']}>{answer}</p>
		</details>
	{/each}
</section>
