<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import AuthFive from '#lib/components/efferd/auth/auth-five.svelte';
	import type { PageProps } from './$types';
	import { resolve } from '$app/paths';
	import { localizedPath } from '#lib/site.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import LoginForm from './LoginForm.svelte';
	let { data, form }: PageProps = $props();
</script>

<AuthFive title={m.auth_signin()} description={m.auth_member()}>
	<LoginForm data={form?.form ?? data.form} />
	<a
		class="text-sm underline underline-offset-4"
		href={resolve(localizedPath('/club/signup', getLocale()))}
		data-sveltekit-reload
	>
		{m.auth_join()}
	</a>
</AuthFive>
