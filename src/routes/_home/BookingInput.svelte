<script lang="ts">
	import { untrack } from 'svelte';
	import {
		formFieldProxy,
		type Infer,
		type SuperForm,
		type FormPathLeaves
	} from 'sveltekit-superforms';
	import type { BookingSchema } from '#lib/schemas/booking.schema.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import { Input } from '#lib/components/ui/input/index.js';

	type Booking = Infer<BookingSchema>;
	let {
		form,
		field,
		label,
		required = true,
		disabled = false
	}: {
		form: SuperForm<Booking, string>;
		field: Exclude<FormPathLeaves<Booking, string | number | undefined>, 'seat'>;
		label: string;
		required?: boolean;
		disabled?: boolean;
	} = $props();

	const { value, errors, constraints } = untrack(() => formFieldProxy(form, field));
	const type = $derived(field === 'date' || field === 'time' ? field : 'number');
</script>

<Form.Field
	{form}
	name={field}
	data-disabled={disabled || undefined}
	data-invalid={!disabled && $errors?.length ? true : undefined}
>
	<Form.Control id={field}>
		{#snippet children({ props })}
			<Form.Label>{label}</Form.Label>
			<Input
				{...$constraints}
				{...props}
				{type}
				class="h-11"
				bind:value={$value}
				{required}
				{disabled}
				min={type === 'number' ? 1 : undefined}
				step={type === 'number' ? 1 : undefined}
				aria-invalid={disabled ? undefined : props['aria-invalid']}
			/>
		{/snippet}
	</Form.Control>
	{#if !disabled}
		<Form.FieldErrors />
	{/if}
</Form.Field>
