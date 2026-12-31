<script lang="ts">
	import PhoneInput from '#lib/components/ui/phone-input/phone-input.svelte';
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

<PhoneInput country="SY"/>