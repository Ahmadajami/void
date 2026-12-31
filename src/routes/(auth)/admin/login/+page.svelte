<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import AuthFive from '#lib/components/efferd/auth/auth-five.svelte';
	import type { PageProps } from './$types';
	import AdminLoginForm from './AdminLoginForm.svelte';
	let { data, form }: PageProps = $props();
</script>

<AuthFive title={m.auth_staff()} description={m.auth_staff_help()}>
	<AdminLoginForm data={form?.form ?? data.form} />
</AuthFive>
