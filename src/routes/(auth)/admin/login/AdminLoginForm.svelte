<script lang="ts">
	import { untrack } from 'svelte';
	import { superForm, type SuperValidated } from 'sveltekit-superforms';
	import { zod4Client } from 'sveltekit-superforms/adapters';
	import { m } from '#lib/paraglide/messages.js';
	import * as Form from '#lib/components/ui/form/index.js';
	import { adminLoginSchema, type AdminLoginData } from '#lib/schemas/auth/auth.schema.js';
	import AuthField from '../../AuthField.svelte';
	let { data }: { data: SuperValidated<AdminLoginData> } = $props();
	let failed = $state(false);
	const form = superForm(
		untrack(() => data),
		{
			validators: zod4Client(adminLoginSchema()),
			onSubmit() {
				failed = false;
			},
			onError() {
				failed = true;
				$values.password = '';
			}
		}
	);
	const { form: values, errors, enhance, submitting } = form;
</script>

<form method="POST" use:enhance class="flex flex-col gap-4">
	<AuthField
		{form}
		name="username"
		label={m.auth_username_label()}
		type="text"
		autocomplete="username"
		bind:value={$values.username}
	/>
	<AuthField
		{form}
		name="password"
		label={m.auth_password_label()}
		type="password"
		autocomplete="current-password"
		bind:value={$values.password}
	/>
	{#if failed || $errors._errors?.length}<p role="alert" class="text-sm text-destructive">
			{failed ? m.error_unexpected() : $errors._errors?.join(' ')}
		</p>{/if}
	<Form.Button disabled={$submitting} class="w-full">{m.auth_signin()}</Form.Button>
</form>
