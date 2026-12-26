<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import { onMount, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import { slide } from 'svelte/transition';
	import { superForm, type Infer, type InferIn, type SuperValidated } from 'sveltekit-superforms';
	import { zod4Client } from 'sveltekit-superforms/adapters';
	import { bookingSchema, type BookingSchema } from '#lib/schemas/booking.schema.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import BookingInput from './BookingInput.svelte';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as NativeSelect from '#lib/components/ui/native-select/index.js';
	let {
		seat = $bindable(),
		data
	}: { seat: string; data: SuperValidated<Infer<BookingSchema>, string, InferIn<BookingSchema>> } =
		$props();
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
	let feedback = $state('');
	const form = superForm(
		untrack(() => data),
		{
			resetForm: false,
			invalidateAll: false,
			applyAction: false,
			validators: zod4Client(bookingSchema()),
			onError() {
				feedback = m.booking_failed();
			}
		}
	);
	const { form: formData, enhance, submitting, errors, message } = form;
	function clearDraft() {
		$message = undefined;
		feedback = '';
	}
	// Room links can change the selection without a select input event.
	$effect(() => {
		const next = seat;
		if (next === '01' || next === '02' || next === 'lounge') {
			untrack(() => {
				if ($formData.seat !== next) {
					$formData.seat = next;
					clearDraft();
				}
			});
		}
	});
	const sideBySide = new MediaQuery('(min-width: 40rem)');
	let showPlayers = $derived(!ready || $formData.seat === 'lounge');
	async function copyDraft() {
		const current = $message;
		if (!current) return;
		try {
			await navigator.clipboard.writeText(current);
			if ($message === current) feedback = m.booking_copied();
		} catch {
			if ($message === current) feedback = m.booking_manual();
		}
	}
</script>

<form
	method="POST"
	action="#visit"
	use:enhance
	novalidate
	class="mt-6 rounded-2xl border border-primary/35 bg-primary/5 p-4 sm:p-7"
	oninput={clearDraft}
>
	<Field.Group class="grid grid-cols-1 gap-5 sm:grid-cols-2">
		<div class="col-span-full flex flex-col sm:flex-row">
			<Form.Field
				{form}
				name="seat"
				data-invalid={!!$errors.seat?.length || undefined}
				class="min-w-0 sm:flex-1"
			>
				<Form.Control id="seat">
					{#snippet children({ props })}
						<Form.Label>{m.booking_seat()}</Form.Label>
						<NativeSelect.Root
							{...props}
							class="w-full [&_select]:h-11 rtl:[&_select]:pr-2.5 rtl:[&_select]:pl-8 rtl:[&_svg]:right-auto rtl:[&_svg]:left-2.5"
							onchange={(event: Event) => {
								if (event.currentTarget instanceof HTMLSelectElement)
									seat = event.currentTarget.value;
							}}
							bind:value={$formData.seat}
						>
							<NativeSelect.Option value="lounge">{m.space_lounge()}</NativeSelect.Option>
							{#each ['01', '02'] as number (number)}
								<NativeSelect.Option value={number}>
									{m.home_room({ number })}
								</NativeSelect.Option>
							{/each}
						</NativeSelect.Root>
					{/snippet}
				</Form.Control>
				<Form.FieldErrors />
			</Form.Field>
			{#if showPlayers}
				<div
					class="mt-5 min-w-0 sm:ms-5 sm:mt-0 sm:w-[calc(50%-0.625rem)] sm:shrink-0"
					transition:slide={{
						axis: sideBySide.current ? 'x' : 'y',
						duration: prefersReducedMotion.current ? 0 : 220
					}}
				>
					<BookingInput
						{form}
						field="players"
						label={m.booking_players()}
						required={$formData.seat === 'lounge'}
					/>
				</div>
			{/if}
		</div>
		<BookingInput {form} field="date" label={m.booking_date()} />
		<BookingInput {form} field="time" label={m.booking_time()} />
		<Form.Field {form} name="open" class="self-end">
			<Field.Field
				orientation="horizontal"
				class="min-h-11"
				data-invalid={!!$errors.open?.length || undefined}
			>
				<Form.Control id="open">
					{#snippet children({ props })}
						{#if ready}
							<Checkbox
								{...props}
								aria-required={undefined}
								bind:checked={$formData.open}
								onCheckedChange={clearDraft}
								class="size-5"
							/>
						{:else}
							<input
								{...props}
								type="checkbox"
								aria-required={undefined}
								bind:checked={$formData.open}
								class="size-5 accent-primary"
							/>
						{/if}
						<Form.Label>{m.booking_open()}</Form.Label>
					{/snippet}
				</Form.Control>
			</Field.Field>
			<Form.FieldErrors />
		</Form.Field>
		<BookingInput
			{form}
			field="hours"
			label={m.booking_hours()}
			required={!$formData.open}
			disabled={ready && $formData.open}
		/>
		<Form.Button
			variant="secondary"
			disabled={$submitting}
			size="lg"
			class="col-span-full h-auto min-h-12 whitespace-normal"
		>
			{m.booking_build()}
		</Form.Button>
		<div class="col-span-full empty:hidden" role="status">
			{#if $message}
				<p class="leading-relaxed select-all">{$message}</p>
				<p class="mt-3 text-sm text-muted-foreground">{m.booking_note()}</p>

				{#if ready}<Button
						type="button"
						variant="outline"
						class="mt-4 min-h-11"
						onclick={copyDraft}
					>
						{m.booking_copy()}
					</Button>{/if}
			{/if}
			{#if feedback}<p class="mt-2 text-sm">{feedback}</p>{/if}
		</div>
	</Field.Group>
</form>
