<script lang="ts" generics="T extends Record<string, unknown>">
	import type { FormPathLeaves, SuperForm } from 'sveltekit-superforms';
	import * as Form from '#lib/components/ui/form/index.js';
	import * as InputGroup from '#lib/components/ui/input-group/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import Lock from '@lucide/svelte/icons/lock';
	import User from '@lucide/svelte/icons/user';
	let {
		form,
		name,
		label,
		value = $bindable(),
		autocomplete,
		type = 'text',
		help
	}: {
		form: SuperForm<T>;
		name: FormPathLeaves<T>;
		label: string;
		value: string;
		autocomplete: 'tel' | 'username' | 'name' | 'new-password' | 'current-password';
		type?: 'text' | 'tel' | 'password';
		help?: string;
	} = $props();
	const id = $props.id();

	type PhoneComponent = typeof import('#lib/components/ui/phone-input/index.js').PhoneInput;
	let PhoneInput = $state.raw<PhoneComponent>();

	// Keep the native field if the picker fails to load or the user already started typing.
	function enhancePhone(input: HTMLInputElement) {
		void import('#lib/components/ui/phone-input/index.js')
			.then((module) => {
				if (
					input.isConnected &&
					document.activeElement !== input &&
					input.value === (value ?? '')
				) {
					PhoneInput = module.PhoneInput;
				}
			})
			.catch(() => {
				// Native submission uses the same phone schema.
			});
	}

	// svelte-tel-input filters out non-ASCII digits before parsing.
	function normalizePhone(event: Event) {
		const input = event.target;
		if (!(input instanceof HTMLInputElement) || input.type !== 'tel') return;
		const normalized = input.value
			.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16))
			.replace(/^00963/, '+963');
		if (normalized === input.value) return;
		const caret =
			(input.selectionStart ?? input.value.length) + normalized.length - input.value.length;
		input.value = normalized;
		input.setSelectionRange(caret, caret);
	}

	function labelCountry(node: HTMLDivElement) {
		node.querySelector('button')?.setAttribute('aria-label', m.auth_phone_country());
	}
</script>

<Form.Field {form} {name}>
	<Form.Control {id}>
		{#snippet children({ props })}
			<Form.Label>{label}</Form.Label>
			{#if type === 'tel'}
				{#if PhoneInput}
					<div dir="ltr" oninputcapture={normalizePhone} {@attach labelCountry}>
						<PhoneInput
							{...{ ...props, autocomplete }}
							defaultCountry="SY"
							options={{ allowedCountries: ['SY'] }}
							required
							bind:value={() => value ?? '', (next) => (value = next)}
						/>
					</div>
				{:else}
					<Input
						{...props}
						{@attach enhancePhone}
						{type}
						{autocomplete}
						required
						dir="ltr"
						bind:value
					/>
				{/if}
			{:else}
				<InputGroup.Root>
					<InputGroup.Input
						{...props}
						{type}
						{autocomplete}
						required
						dir={autocomplete === 'name' ? 'auto' : 'ltr'}
						bind:value
					/>
					<InputGroup.Addon align="inline-start">
						{#if type === 'password'}<Lock aria-hidden="true" />{:else}<User
								aria-hidden="true"
							/>{/if}
					</InputGroup.Addon>
				</InputGroup.Root>
			{/if}
		{/snippet}
	</Form.Control>
	{#if help}<Form.Description>{help}</Form.Description>{/if}
	<Form.FieldErrors aria-live="polite" />
</Form.Field>
