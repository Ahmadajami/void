<script lang="ts">
	import { untrack } from 'svelte';
	import { superForm, type SuperValidated } from 'sveltekit-superforms';
	import { zod4Client } from 'sveltekit-superforms/adapters';
	import { m } from '#lib/paraglide/messages.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import { signupSchema, type SignupData } from '#lib/schemas/auth/auth.schema.js';
	import AuthField from '../../AuthField.svelte';
	let { data }: { data: SuperValidated<SignupData> } = $props();
	let failed = $state(false);
	const form = superForm(
		untrack(() => data),
		{
			validators: zod4Client(signupSchema()),
			onSubmit() {
				failed = false;
			},
			onError() {
				failed = true;
				$values.password = '';
				$values.confirmPassword = '';
			}
		}
	);
	const { form: values, errors, enhance, submitting } = form;
</script>

<form method="POST" use:enhance class="flex flex-col gap-4">
	<AuthField
		{form}
		name="name"
		label={m.auth_name_label()}
		type="text"
		autocomplete="name"
		bind:value={$values.name}
	/>
	<AuthField
		{form}
		name="phone"
		label={m.auth_phone_label()}
		type="tel"
		autocomplete="tel"
		bind:value={$values.phone}
	/>
	<AuthField
		{form}
		name="password"
		label={m.auth_password_label()}
		type="password"
		autocomplete="new-password"
		bind:value={$values.password}
		help={m.auth_policy()}
	/>
	<AuthField
		{form}
		name="confirmPassword"
		label={m.auth_confirm()}
		type="password"
		autocomplete="new-password"
		bind:value={$values.confirmPassword}
	/>
	{#if failed || $errors._errors?.length}<p role="alert" class="text-sm text-destructive">
			{failed ? m.error_unexpected() : $errors._errors?.join(' ')}
		</p>{/if}
	<Form.Button disabled={$submitting} class="w-full">{m.auth_join()}</Form.Button>
</form>
