<script module lang="ts">
	import type { Snippet } from 'svelte';

	export interface AccordionGalleryItem {
		image: string;
		label?: string;
		link?: string;
		alt?: string;
	}

	export interface AccordionGalleryProps {
		items?: AccordionGalleryItem[];
		ariaLabel?: string;
		onSelect?: (index: number) => void;
		caption?: Snippet<[number, boolean]>;
		defaultIndex?: number;
		accentColor?: string;
		overlayColor?: string;
		textColor?: string;
		height?: number;
		gap?: number;
		radius?: number;
		expandRatio?: number;
		orientation?: 'horizontal' | 'vertical';
		duration?: number;
		ease?: string;
		parallax?: number;
		tilt?: number;
		stagger?: number;
		trigger?: 'hover' | 'click';
		showLabels?: boolean;
		grayscale?: boolean;
		class?: string;
	}

	const DEFAULT_ITEMS: AccordionGalleryItem[] = [
		{ image: 'https://picsum.photos/id/1015/900/1200', label: 'Canyon', link: '#' },
		{ image: 'https://picsum.photos/id/1018/900/1200', label: 'Ridgeline', link: '#' },
		{ image: 'https://picsum.photos/id/1039/900/1200', label: 'Falls', link: '#' },
		{ image: 'https://picsum.photos/id/1043/900/1200', label: 'Harbour', link: '#' },
		{ image: 'https://picsum.photos/id/1044/900/1200', label: 'Skyline', link: '#' }
	];

	const ref = (list: (HTMLElement | null)[], i: number) => (el: HTMLElement) => {
		list[i] = el;
		return () => {
			if (list[i] === el) list[i] = null;
		};
	};
</script>

<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';

	let {
		items = DEFAULT_ITEMS,
		ariaLabel,
		onSelect,
		caption,
		defaultIndex = 2,
		accentColor = 'var(--primary)',
		overlayColor = 'var(--card)',
		textColor = 'var(--card-foreground)',
		height = 460,
		gap = 10,
		radius = 0,
		expandRatio = 0.52,
		orientation = 'horizontal',
		duration = 0.6,
		ease = 'power3.out',
		parallax = 0.5,
		tilt = 8,
		stagger = 0.06,
		trigger = 'hover',
		showLabels = true,
		grayscale = true,
		class: className = ''
	}: AccordionGalleryProps = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	const panelRefs: (HTMLElement | null)[] = [];
	const mediaRefs: (HTMLElement | null)[] = [];
	const imageRefs: (HTMLElement | null)[] = [];
	const barRefs: (HTMLElement | null)[] = [];
	const textRefs: (HTMLElement | null)[] = [];
	let gsap = $state.raw<typeof import('gsap').gsap>();
	let tl: gsap.core.Timeline | undefined;
	let ready = $state(false);
	let firstRun = true;
	let mediaSize = 320;

	const vertical = $derived(orientation === 'vertical');
	const narrow = new MediaQuery('(width < 768px)');
	const stacked = $derived(vertical || narrow.current);
	const galleryHeight = $derived(vertical ? Math.round(height * 1.6) : height);
	const count = $derived(items.length);
	let active = $state(untrack(() => Math.min(Math.max(defaultIndex, 0), items.length - 1)));

	const reduced = new MediaQuery('(prefers-reduced-motion: reduce)');
	const ratio = $derived(Math.min(Math.max(expandRatio, 0.2), 0.9));
	const grow = $derived(count > 1 ? (ratio * (count - 1)) / (1 - ratio) : 1);

	const overlayBg = $derived(
		`linear-gradient(180deg, transparent 45%, color-mix(in srgb, ${overlayColor} 78%, transparent) 100%), color-mix(in srgb, ${overlayColor} calc(var(--ag-dim, 0.35) * 100%), transparent)`
	);

	const layoutDeps = () => [
		gsap,
		reduced.current,
		active,
		count,
		expandRatio,
		duration,
		ease,
		stacked,
		narrow.current,
		tilt,
		parallax,
		grayscale,
		showLabels,
		stagger
	];

	const applyLayout = (animate: boolean) => {
		const panels = panelRefs.slice(0, count);
		if (!panels.length || !gsap) return;

		tl?.kill();
		const dur = animate && !reduced.current ? duration : 0;
		const timeline = gsap.timeline();

		panels.forEach((panel, i) => {
			if (!panel) return;
			const isActive = i === active;
			const media = mediaRefs[i];
			const bar = barRefs[i];
			const text = textRefs[i];

			timeline.to(panel, { flexGrow: isActive ? grow : 1, duration: dur, ease }, 0);

			const image = imageRefs[i];
			if (image) {
				const rot = isActive || narrow.current ? 0 : i < active ? tilt : -tilt;
				timeline.to(
					image,
					{
						rotateX: stacked ? -rot : 0,
						rotateY: stacked ? 0 : rot,
						scale: rot ? 1.06 : 1,
						duration: dur,
						ease
					},
					0
				);
			}

			if (media) {
				const drift = Math.max(-1.5, Math.min(1.5, active - i));
				const shift = drift * parallax * mediaSize * 0.06;
				const gray = grayscale ? (isActive ? 0 : 1) : 0;
				timeline.to(
					media,
					{
						x: stacked ? 0 : isActive ? 0 : shift,
						y: stacked ? (isActive ? 0 : shift) : 0,
						'--ag-gray': gray,

						duration: dur,
						ease
					},
					0
				);
			}

			if (showLabels && bar && text) {
				if (isActive) {
					timeline.to(
						[bar, text],
						{ opacity: 1, x: 0, duration: dur, ease, stagger: reduced.current ? 0 : stagger },
						0
					);
				} else {
					timeline.to([bar, text], { opacity: 0, x: -14, duration: dur * 0.6, ease }, 0);
				}
			}
		});

		tl = timeline;
	};

	$effect(() => {
		const el = rootEl;
		if (!el) return;
		const g = gap;
		const n = count;
		const fraction = ratio;
		const isVertical = stacked;

		const measure = () => {
			const rect = el.getBoundingClientRect();
			const total = isVertical ? rect.height : rect.width;
			const usable = Math.max(total - g * (n - 1), 120);
			const size = Math.max(140, usable * fraction * 1.22);
			mediaSize = size;
			el.style.setProperty('--ag-media-size', `${size}px`);
			untrack(() => applyLayout(!firstRun));
		};

		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	});

	$effect(() => {
		layoutDeps();
		untrack(() => applyLayout(!firstRun));
		firstRun = false;
	});

	onMount(() => {
		ready = true;
		let disposed = false;
		if (typeof IntersectionObserver === 'undefined') return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting || reduced.current) return;
				observer.disconnect();
				void import('gsap')
					.then((module) => {
						if (!disposed) gsap = module.gsap;
					})
					.catch(() => {
						/* Native selection remains available without animation. */
					});
			},
			{ rootMargin: '160px' }
		);
		if (rootEl) observer.observe(rootEl);
		return () => {
			observer.disconnect();
			disposed = true;
			tl?.kill();
		};
	});

	function select(i: number) {
		active = i;
		onSelect?.(i);
	}

	function handleKeyDown(i: number, e: KeyboardEvent) {
		const rtl = rootEl?.matches(':dir(rtl)');
		const next = stacked ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
		const prev = stacked ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
		if (e.key !== next && e.key !== prev) return;
		e.preventDefault();
		const index = (i + (e.key === next ? 1 : -1) + count) % count;
		panelRefs[index]?.focus();
		select(index);
	}
</script>

<div
	bind:this={rootEl}
	class="flex {vertical
		? 'flex-col'
		: 'flex-row'} w-full max-w-full px-(--ag-inset) [--ag-angle:12deg] max-md:flex-col! max-md:px-[calc(var(--ag-inset)*var(--ag-stack-share))] {className}"
	style:gap="{gap}px"
	style:height="{galleryHeight}px"
	style:--ag-stack-share={count > 1 ? Math.max(ratio, (1 - ratio) / (count - 1)) : 1}
	style:--ag-inset="calc({galleryHeight}px * tan(var(--ag-angle)) / 2)"
	role="group"
	aria-label={ariaLabel}
>
	{#each items as item, i (i)}
		{@const link = ready && onSelect ? undefined : item.link}
		<svelte:element
			this={link ? 'a' : 'button'}
			role={link ? 'link' : 'button'}
			{@attach ref(panelRefs, i)}
			class="group relative block min-h-0 min-w-0 flex-[1_1_0] -skew-x-(--ag-angle) cursor-pointer overflow-hidden bg-card no-underline shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-ring aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-background max-md:min-h-20 rtl:skew-x-(--ag-angle)"
			style:border-radius="{radius}px"
			style:flex-grow={!gsap ? (active === i ? grow : 1) : undefined}
			type={link ? undefined : 'button'}
			href={link}
			onclick={() => select(i)}
			onmouseenter={() => {
				if (trigger === 'hover') select(i);
			}}
			onfocus={() => {
				if (trigger === 'hover') select(i);
			}}
			onkeydown={(e: KeyboardEvent) => handleKeyDown(i, e)}
			aria-pressed={link ? undefined : i === active}
			aria-current={link && i === active ? 'true' : undefined}
			aria-label={item.label}
		>
			<span
				class="absolute -inset-x-(--ag-inset) inset-y-0 grid skew-x-(--ag-angle) grid-cols-1 grid-rows-1 place-items-center rtl:-skew-x-(--ag-angle)"
			>
				<span
					{@attach ref(mediaRefs, i)}
					class="min-h-full min-w-full filter-[grayscale(var(--ag-gray,0))] perspective-[1400px]"
					style:width={stacked ? '100%' : 'var(--ag-media-size, 320px)'}
					style:height={stacked ? 'var(--ag-media-size, 320px)' : '100%'}
					style:will-change="transform, filter"
				>
					<img
						{@attach ref(imageRefs, i)}
						src={item.image}
						width="760"
						height="510"
						decoding="async"
						alt={item.alt ?? item.label ?? ''}
						loading="lazy"
						draggable={false}
						class="block h-full w-full object-cover select-none [-webkit-user-drag:none]"
					/>
				</span>
				<span
					class="pointer-events-none absolute inset-0"
					style:--ag-dim={active === i ? 0 : 0.35}
					style:background={overlayBg}
					aria-hidden="true"
				></span>
			</span>
			{#if caption}
				{@render caption(i, i === active)}
			{:else if showLabels}
				<span
					class="pointer-events-none absolute right-5 bottom-5 left-5 z-2 flex skew-x-(--ag-angle) items-center gap-3 rtl:-skew-x-(--ag-angle)"
					aria-hidden="true"
				>
					<span
						{@attach ref(barRefs, i)}
						class="h-6.5 w-0.75 flex-none rounded-[3px]"
						style:opacity={!gsap ? Number(active === i) : undefined}
						style:background={accentColor}
						style:box-shadow="0 0 12px color-mix(in srgb, {accentColor} 60%, transparent)"
					></span>
					<span
						{@attach ref(textRefs, i)}
						class="overflow-hidden text-[clamp(1rem,1.4vw,1.4rem)] font-semibold tracking-[0.01em] text-ellipsis whitespace-nowrap text-shadow-sm"
						style:opacity={!gsap ? Number(active === i) : undefined}
						style:color={textColor}
					>
						{item.label}
					</span>
				</span>
			{/if}
		</svelte:element>
	{/each}
</div>
