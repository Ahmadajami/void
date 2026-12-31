<script lang="ts">
	import { resolve } from '$app/paths';
	import { localizedPath } from '#lib/site.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { Button } from '#lib/components/ui/button/index.js';

	import { m } from '#lib/paraglide/messages.js';
	import { siteName } from '#lib/site.js';
</script>

<svelte:head>
	<title>{m.admin_title()} · {siteName}</title>
</svelte:head>
<h1 class="text-3xl font-bold">
	{m.admin_title()}
</h1>
<p class="mt-4 text-muted-foreground">
	{m.admin_unavailable()}
</p>

<form method="POST" action={resolve(localizedPath('/admin/logout', getLocale()))}>
	<Button type="submit">{m.auth_logout()}</Button>
</form>
