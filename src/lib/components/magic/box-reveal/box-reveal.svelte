<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import { prefersReducedMotion } from 'svelte/motion';
	import { motion, useInView, type Variants } from 'motion-sv';

	import { cn } from '#lib/utils.js';
	import type { Snippet } from 'svelte';

	type InViewOptions = ReturnType<NonNullable<Parameters<typeof useInView>[1]>>;

	interface BoxRevealProps {
		children?: Snippet;
		class?: ClassValue;
		width?: string;
		inline?: boolean;
		boxColor?: string;
		duration?: number;
		delay?: number;
		once?: boolean;
		inViewMargin?: InViewOptions['margin'];
	}

	let {
		children,
		class: className,
		width = 'fit-content',
		inline = false,
		boxColor = '#5046e6',
		duration = 0.5,
		delay = 0.25,
		once = false,
		inViewMargin = '-50px'
	}: BoxRevealProps = $props();

	let containerRef: HTMLElement | null = $state(null);
	const MotionElement = $derived(inline ? motion.span : motion.div);
	const view = useInView(
		() => containerRef,
		() => ({ once, amount: 'some', margin: inViewMargin })
	);

	const reveal = $derived(view.current && !prefersReducedMotion.current);
	const effectiveDuration = $derived(duration || 0.5);

	const contentVariants: Variants = {
		rest: { opacity: 1, y: 0, transition: { duration: 0 } },
		reveal: { opacity: [0, 1], y: [75, 0] }
	};
</script>

<svelte:element
	this={inline ? 'span' : 'div'}
	bind:this={containerRef}
	class={cn('relative overflow-hidden', inline && 'inline-block align-bottom', className)}
	style:width
>
	<MotionElement
		initial={false}
		animate={reveal ? 'reveal' : 'rest'}
		variants={contentVariants}
		class={inline ? 'block' : undefined}
		transition={{ duration: effectiveDuration, delay: delay + effectiveDuration / 2 }}
	>
		{#if children}
			{@render children()}
		{:else}
			Default
		{/if}
	</MotionElement>

	{#if reveal}
		<MotionElement
			aria-hidden="true"
			initial={{ insetInlineStart: '0%', opacity: 0 }}
			animate={{ insetInlineStart: '100%', opacity: 1 }}
			transition={{
				duration: effectiveDuration,
				delay,
				ease: 'easeIn',
				opacity: { duration: 0, delay }
			}}
			class="pointer-events-none absolute inset-y-1 z-40 w-full"
			style={{ backgroundColor: boxColor }}
		/>
	{/if}
</svelte:element>
