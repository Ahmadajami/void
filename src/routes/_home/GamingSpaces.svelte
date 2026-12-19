<script lang="ts">
	import { onMount } from 'svelte';
	import { canAnimateWebGL } from './webgl.js';
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';

	import { mode } from 'mode-watcher';
	import Lazy from '#lib/components/app/Lazy.svelte';
	import { themeColor } from '#lib/site.js';
	import Check from '@lucide/svelte/icons/check';
	import Plus from '@lucide/svelte/icons/plus';
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import AccordionGallery from '#lib/components/svelte-bits/AccordionGallery.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { m } from '#lib/paraglide/messages.js';
	import lounge from './art/lounge.svg';
	import first from './art/vip-01.svg';
	import second from './art/vip-02.svg';
	import { section, label, description } from './styles.js';

	let nearby = $state(false);
	function observeBackdrop(node: HTMLElement) {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					nearby = true;
					observer.disconnect();
				}
			},
			{ rootMargin: '160px' }
		);
		observer.observe(node);
		return () => observer.disconnect();
	}
	const compact = new MediaQuery('(width < 768px)');
	const light = $derived(mode.current === 'light');

	async function loadLightning() {
		if (!(await canAnimateWebGL())) return null;
		try {
			return (await import('#lib/components/svelte-bits/Lightning.svelte')).default;
		} catch {
			// Keep the global background visible when the optional effect cannot load.
			return null;
		}
	}

	const spaces = [
		{ label: m.space_lounge(), image: lounge, link: '#visit', request: m.space_request(), alt: '' },
		{ label: 'VIP 01', image: first, link: '#room-01', request: m.home_request_one(), alt: '' },
		{ label: 'VIP 02', image: second, link: '#room-02', request: m.home_request_two(), alt: '' }
	];
	let selected = $state(0);
	let current = $derived(spaces[selected]);
	let preview: HTMLDialogElement;
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
</script>

<section id="rooms" class={[section, 'relative isolate pb-0!']} aria-labelledby="spaces-title">
	<div
		{@attach observeBackdrop}
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 -z-10 overflow-hidden mask-t-from-65% mask-t-to-100% mask-b-from-80% mask-b-to-100%"
	>
		{#if nearby && !prefersReducedMotion.current}
			<Lazy
				this={loadLightning}
				color={themeColor}
				lightMode={light}
				bolts={compact.current ? 3 : 4}
				spread={2.5}
				angle={12}
				fade={0.25}
				opacity={light ? 0.35 : 0.48}
				speed={0.35}
				flicker={0}
				branches={0.35}
				dpr={1}
				mouseInteraction={false}
				clickStrike={false}
				intro={false}
			/>
		{/if}
	</div>
	<div class="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
		<div>
			<p class={label}>{m.home_spaces()}</p>
			<h2
				id="spaces-title"
				class="mt-4 text-[clamp(2.45rem,6.8vw,6.5rem)] leading-[1.4] font-black text-balance [&:lang(en)]:font-display [&:lang(en)]:leading-[1.1] [&:lang(en)]:font-normal [&:lang(en)]:uppercase"
			>
				{m.space_pick()} <span class="text-primary-text">{m.space_spot()}</span>
			</h2>
		</div>
		<p class={[description, 'lg:w-80']}>{ready ? m.space_guide() : m.home_seating()}</p>
	</div>
	<AccordionGallery
		items={spaces.map((space, index) => ({
			...space,
			label: '0' + (index + 1) + ' / 0' + spaces.length + ' ' + space.label
		}))}
		ariaLabel={m.home_spaces()}
		trigger="click"
		defaultIndex={0}
		onSelect={(index: number) => (selected = index)}
		height={460}
		gap={16}
		duration={0.45}
		overlayColor="var(--primary-foreground)"
		grayscale={false}
	>
		{#snippet caption(index: number, active: boolean)}
			<span
				aria-hidden="true"
				class="pointer-events-none absolute inset-0 flex flex-col justify-between px-5 py-3 text-start text-image-foreground md:py-6"
			>
				<span
					class="w-fit skew-x-(--ag-angle) rounded-full bg-primary-foreground/70 px-2 py-1 font-mono text-xs rtl:-skew-x-(--ag-angle)"
				>
					<bdi dir="ltr">0{index + 1} / 0{spaces.length}</bdi>
				</span>
				<span
					class="flex skew-x-(--ag-angle) items-center justify-between gap-1 rtl:-skew-x-(--ag-angle)"
				>
					<bdi
						class="text-[clamp(1.25rem,2.45vw,2.875rem)] leading-tight font-bold text-shadow-sm [&:lang(en)]:font-display [&:lang(en)]:font-normal [&:lang(en)]:uppercase"
					>
						{spaces[index].label}
					</bdi>
					<span
						class={[
							'grid size-9 shrink-0 place-items-center rounded-full',
							active ? 'bg-primary text-primary-foreground' : 'border bg-primary-foreground/70'
						]}
					>
						{#if active}<Check size={18} />{:else}<Plus size={18} />{/if}
					</span>
				</span>
			</span>
		{/snippet}
	</AccordionGallery>
	<div class="flex flex-col gap-5 pt-7 md:flex-row md:items-center md:justify-between">
		<!-- Stack the options so the tallest translation reserves space at any width. -->
		<div class="grid min-w-0" aria-live="polite" aria-atomic="true">
			{#each spaces as space, index (space.link)}
				<div
					class={['col-start-1 row-start-1', { invisible: selected !== index }]}
					inert={selected !== index}
				>
					<h3 class="text-2xl font-bold"><bdi>{space.label}</bdi></h3>
					<p class={description}>{index === 0 ? m.space_rate() : m.space_vip_rate()}</p>
					{#if index !== 0}
						<a
							href={'#room-0' + index}
							class="inline-flex min-h-11 items-center font-semibold text-primary-text hover:underline"
						>
							{m.home_room({ number: index === 1 ? '01' : '02' })} ↓
						</a>
					{/if}
				</div>
			{/each}
		</div>
		{#if ready}
			<Button
				class="min-h-12 rounded-full px-5"
				onclick={() => preview.showModal()}
				aria-haspopup="dialog"
			>
				{m.space_preview()}
				<ArrowUpRight class="rtl:-scale-x-100" aria-hidden="true" />
			</Button>
		{:else}
			<a href="#visit" class="inline-flex min-h-12 items-center font-bold text-primary-text">
				{m.home_booking()}
			</a>
		{/if}
	</div>
	<dialog
		bind:this={preview}
		aria-labelledby="preview-title"
		class="fixed inset-0 m-auto w-[min(92%,30rem)] rounded-2xl border bg-popover p-6 text-popover-foreground shadow-xl backdrop:bg-primary-foreground/70"
	>
		<h3 id="preview-title" class="text-xl font-bold">{m.home_example()}</h3>
		<blockquote class="my-5 rounded-xl bg-muted p-4 leading-relaxed">{current.request}</blockquote>
		<p class={description}>{m.space_notice()}</p>
		<form method="dialog" class="mt-6 flex justify-end">
			<Button type="submit">{m.space_close()}</Button>
		</form>
	</dialog>
</section>
