<script lang="ts">
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { mode, toggleMode } from 'mode-watcher';
	import { flushSync } from 'svelte';
	import type { ClassValue } from 'svelte/elements';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';

	interface AnimatedThemeTogglerProps {
		class?: ClassValue;
		duration?: number;
		label?: string;
	}

	let {
		class: className,
		duration = 400,
		label = m.nav_toggle_theme()
	}: AnimatedThemeTogglerProps = $props();

	async function toggleTheme(event: MouseEvent & { currentTarget: HTMLElement }) {
		if (
			!document.startViewTransition ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			toggleMode();
			return;
		}
		const { top, left, width, height } = event.currentTarget.getBoundingClientRect();
		const x = left + width / 2;
		const y = top + height / 2;
		const radius = Math.hypot(
			Math.max(x, window.innerWidth - x),
			Math.max(y, window.innerHeight - y)
		);

		const transition = document.startViewTransition(() => flushSync(toggleMode));
		try {
			await transition.ready;
		} catch (error) {
			// The browser may skip a transition when another navigation or toggle interrupts it.
			if (error instanceof DOMException && error.name === 'AbortError') return;
			throw error;
		}
		document.documentElement.animate(
			{ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
			{ duration, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
		);
	}
</script>

<Button
	variant="ghost"
	size="icon"
	type="button"
	onclick={toggleTheme}
	class={className}
	aria-label={label}
	aria-pressed={mode.current === 'dark'}
>
	{#if mode.current === 'dark'}
		<Sun aria-hidden="true" />
	{:else}
		<Moon aria-hidden="true" />
	{/if}
</Button>
