<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { AnimatedThemeToggler } from '#lib/components/magic/animated-theme-toggler/index.js';
	import { LanguageSwitcher } from '#lib/components/ui/language-switcher/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import {
		getLocale,
		getTextDirection,
		isLocale,
		locales,
		setLocale
	} from '#lib/paraglide/runtime.js';
	import { localizedPath } from '#lib/site.js';

	const languages = locales.map((code) => ({
		code,
		label: m.nav_language_name({}, { locale: code })
	}));
	const iconClass = 'size-11 cursor-pointer rounded-full motion-reduce:transition-none';
	let mounted = $state(false);

	onMount(() => {
		mounted = true;
	});

	function changeLanguage(code: string) {
		if (isLocale(code) && code !== getLocale()) void setLocale(code);
	}
</script>

<div
	class="flex min-h-11 min-w-22 shrink-0 items-center justify-center text-sm font-semibold text-primary-text"
>
	{#if mounted}
		<LanguageSwitcher
			{languages}
			value={getLocale()}
			dir={getTextDirection()}
			onChange={changeLanguage}
			label={m.nav_change_language()}
			variant="ghost"
			class={iconClass}
		/>
		<AnimatedThemeToggler class={iconClass} />
	{:else}
		{#each languages as language (language.code)}
			{#if language.code !== getLocale()}
				<a
					class="inline-block py-3 hover:underline"
					href={resolve(localizedPath(page.url.pathname, language.code))}
					lang={language.code}
					hreflang={language.code}
					data-sveltekit-reload
				>
					{language.label}
				</a>
			{/if}
		{/each}
	{/if}
</div>
