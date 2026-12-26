<script lang="ts">
	import { section, label, title, description } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	import { onMount } from 'svelte';
	import FaqThree from '#lib/components/efferd/faqs/faq-three.svelte';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	let draft = $state('');
	function prepare(form: HTMLFormElement) {
		const data = new FormData(form);
		const field = (name: string) => {
			const value = data.get(name);
			return typeof value === 'string' ? value : '';
		};
		const seat =
			field('seat') === 'lounge'
				? m.booking_couch({ players: field('players') })
				: m.home_room({ number: field('seat') });
		const duration = data.has('open')
			? m.booking_open()
			: m.booking_length({ hours: field('hours') });
		draft = m.booking_message({ seat, duration, date: field('date'), time: field('time') });
	}
	let lounge = $state(true);
	let openTime = $state(false);
</script>

<section class={section} id="visit">
	<p class={label}>{m.home_questions()}</p>
	<h2 class={title}>{m.home_visit()}</h2>
	<div class="grid gap-10 lg:grid-cols-2 lg:gap-[6vw]">
		<div>
			<h3 class="mb-4 text-xl font-bold">{m.home_booking()}</h3>
			<p class={description}>{m.home_confirm()}</p>
			{#if ready}
				<form
					class="mt-6 rounded-2xl border border-primary/35 bg-primary/5 p-4 sm:p-7"
					oninput={() => {
						draft = '';
					}}
					onsubmit={(event) => {
						event.preventDefault();
						prepare(event.currentTarget);
					}}
				>
					<Field.Group class="grid grid-cols-1 gap-5 sm:grid-cols-2">
						<Field.Field class={{ 'col-span-full': !lounge }}>
							<Field.Label for="seat">{m.booking_seat()}</Field.Label>
							<select
								id="seat"
								class="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground"
								name="seat"
								onchange={(event) => {
									lounge = event.currentTarget.value === 'lounge';
								}}
							>
								<option value="lounge">{m.space_lounge()}</option>
								{#each ['01', '02'] as number (number)}
									<option value={number}>{m.home_room({ number })}</option>
								{/each}
							</select>
						</Field.Field>
						{#if lounge}<Field.Field>
								<Field.Label for="players">{m.booking_players()}</Field.Label><Input
									class="h-11"
									id="players"
									name="players"
									type="number"
									min="1"
									value="2"
									required
								/>
							</Field.Field>{/if}
						<Field.Field>
							<Field.Label for="date">{m.booking_date()}</Field.Label><Input
								class="h-11"
								id="date"
								name="date"
								type="date"
								required
							/>
						</Field.Field>
						<Field.Field>
							<Field.Label for="time">{m.booking_time()}</Field.Label><Input
								class="h-11"
								id="time"
								name="time"
								type="time"
								required
							/>
						</Field.Field>
						<Field.Field orientation="horizontal" class="min-h-11 self-end">
							<input
								id="open"
								type="checkbox"
								name="open"
								bind:checked={openTime}
								class="size-5 accent-primary"
							/><Field.Label for="open">{m.booking_open()}</Field.Label>
						</Field.Field>
						<Field.Field data-disabled={openTime || undefined}>
							<Field.Label for="hours">{m.booking_hours()}</Field.Label><Input
								class="h-11"
								id="hours"
								type="number"
								name="hours"
								min="1"
								value="1"
								disabled={openTime}
								required={!openTime}
							/>
						</Field.Field>
						<Button
							variant="secondary"
							type="submit"
							size="lg"
							class="col-span-full h-auto min-h-12 whitespace-normal"
						>
							{m.booking_build()}
						</Button>
						<div class="col-span-full empty:hidden" role="status">
							{#if draft}<p class="leading-relaxed select-all">{draft}</p>
								<p class="mt-3 text-sm text-muted-foreground">{m.booking_note()}</p>{/if}
						</div>
					</Field.Group>
				</form>
			{/if}
		</div>
		<FaqThree />
	</div>
</section>
