<script lang="ts">
	import { resolve } from '$app/paths';
	import { localizedPath } from '#lib/site.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import AuthFive from '#lib/components/efferd/auth/auth-five.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<AuthFive title={m.auth_profile()} description={m.auth_review()}>
	<p class="wrap-anywhere"><bdi>{data.profile.name}</bdi></p>
	<form method="POST" action={resolve(localizedPath('/club/logout', getLocale()))}>
		<Button type="submit">{m.auth_logout()}</Button>
	</form>
</AuthFive>
