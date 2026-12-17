<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	const questions = [
		[m.home_where(), m.home_address()],
		[m.home_how(), m.home_confirm()],
		[m.home_time(), m.home_duration()],
		[m.home_pc(), m.home_console()],
		[m.home_delivery(), m.home_inside()]
	];
</script>

<section id="visit">
	<p class="label">{m.home_questions()}</p>
	<h2>{m.home_visit()}</h2>
	{#each questions as [question, answer] (question)}
		<details open={question === m.home_where() || question === m.home_how()}>
			<summary>{question}</summary>
			<p>{answer}</p>
		</details>
	{/each}
</section>

<style>
	details {
		border-top: 1px solid var(--border);
	}
	summary {
		font-size: clamp(1.1rem, 1.6vw, 1.6rem);
		font-weight: 600;
		padding-block: 1.4rem;
		cursor: pointer;
	}
	details p {
		padding-bottom: 2rem;
	}
</style>
