<script module lang="ts">
	import { gsap } from 'gsap';

	export interface AccordionGalleryItem {
		image: string;
		label?: string;
		link?: string;
		alt?: string;
	}

	export interface AccordionGalleryProps {
		items?: AccordionGalleryItem[];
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
	import { onDestroy, untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';

	let {
		items = DEFAULT_ITEMS,
		defaultIndex = 2,
		accentColor = 'var(--primary)',
		overlayColor = 'var(--card)',
		textColor = 'var(--card-foreground)',
		height = 460,
		gap = 10,
		radius = 16,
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
	let tl: gsap.core.Timeline | null = null;
	let firstRun = true;
	let mediaSize = 320;

	const vertical = $derived(orientation === 'vertical');
	const narrow = new MediaQuery('(width < 520px)');
	const stacked = $derived(vertical || narrow.current);
	const galleryHeight = $derived(vertical ? Math.round(height * 1.6) : height);
	const count = $derived(items.length);
	let active = $state(untrack(() => Math.min(Math.max(defaultIndex, 0), items.length - 1)));

	const prefersReduced =
		typeof window !== 'undefined' && window.matchMedia
			? window.matchMedia('(prefers-reduced-motion: reduce)').matches
			: false;

	const overlayBg = $derived(
		`linear-gradient(180deg, transparent 45%, color-mix(in srgb, ${overlayColor} 78%, transparent) 100%), color-mix(in srgb, ${overlayColor} calc(var(--ag-dim, 0.35) * 100%), transparent)`
	);

	const layoutDeps = () => [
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
		if (!panels.length) return;

		const r = Math.min(Math.max(expandRatio, 0.2), 0.9);
		const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;

		tl?.kill();
		const dur = animate && !prefersReduced ? duration : 0;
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
						'--ag-dim': isActive ? 0 : 0.35,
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
						{ opacity: 1, x: 0, duration: dur, ease, stagger: prefersReduced ? 0 : stagger },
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
		const ratio = expandRatio;
		const isVertical = stacked;
		layoutDeps();

		const measure = () => {
			const rect = el.getBoundingClientRect();
			const total = isVertical ? rect.height : rect.width;
			const usable = Math.max(total - g * (n - 1), 120);
			const size = Math.max(140, usable * Math.min(Math.max(ratio, 0.2), 0.9) * 1.22);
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

	onDestroy(() => {
		tl?.kill();
	});

	const handleEnter = (i: number) => {
		if (trigger === 'hover') active = i;
	};

	const handleClick = (i: number, e: MouseEvent) => {
		if (i !== active) {
			e.preventDefault();
			active = i;
		}
	};

	const handleKeyDown = (i: number, e: KeyboardEvent) => {
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
			e.preventDefault();
			active = (i + 1) % count;
		} else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
			e.preventDefault();
			active = (i - 1 + count) % count;
		}
	};
</script>

<div
	bind:this={rootEl}
	class="flex {vertical
		? 'flex-col'
		: 'flex-row'} w-full max-w-full px-(--ag-inset) max-[520px]:flex-col! {className}"
	style:gap="{gap}px"
	style:height="{galleryHeight}px"
	style:--ag-inset="calc({galleryHeight}px * tan(3deg) / 2)"
	role="list"
	aria-label="Image accordion gallery"
>
	{#each items as item, i (i)}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<svelte:element
			this={item.link ? 'a' : 'div'}
			{@attach ref(panelRefs, i)}
			class="group relative block min-h-0 min-w-0 flex-[1_1_0] -skew-x-3 cursor-pointer overflow-hidden bg-card no-underline shadow-xl outline-none focus-visible:ring-2 focus-visible:ring-ring max-[520px]:min-h-12 rtl:skew-x-3"
			style:border-radius="{radius}px"
			style:will-change="flex-grow"
			href={item.link || undefined}
			onclick={(e: MouseEvent) => handleClick(i, e)}
			onmouseenter={() => handleEnter(i)}
			onfocus={() => (active = i)}
			onkeydown={(e: KeyboardEvent) => handleKeyDown(i, e)}
			role="listitem"
			tabindex={0}
			aria-current={i === active ? 'true' : undefined}
			aria-label={item.label}
		>
			<span
				class="absolute -inset-x-(--ag-inset) inset-y-0 grid skew-x-3 grid-cols-1 grid-rows-1 place-items-center rtl:-skew-x-3"
			>
				<span
					{@attach ref(mediaRefs, i)}
					class="min-h-full min-w-full filter-[grayscale(var(--ag-gray,1))] perspective-[1400px]"
					style:width={stacked ? '100%' : 'var(--ag-media-size, 320px)'}
					style:height={stacked ? 'var(--ag-media-size, 320px)' : '100%'}
					style:will-change="transform, filter"
				>
					<img
						{@attach ref(imageRefs, i)}
						src={item.image}
						alt={item.alt || item.label || ''}
						draggable={false}
						class="block h-full w-full object-cover select-none [-webkit-user-drag:none]"
					/>
				</span>
				<span
					class="pointer-events-none absolute inset-0"
					style:background={overlayBg}
					aria-hidden="true"
				></span>
			</span>
			{#if showLabels}
				<span
					class="pointer-events-none absolute right-5 bottom-5 left-5 z-2 flex skew-x-3 items-center gap-3 rtl:-skew-x-3"
					aria-hidden="true"
				>
					<span
						{@attach ref(barRefs, i)}
						class="h-6.5 w-0.75 flex-none rounded-[3px] opacity-0"
						style:background={accentColor}
						style:box-shadow="0 0 12px color-mix(in srgb, {accentColor} 60%, transparent)"
					></span>
					<span
						{@attach ref(textRefs, i)}
						class="overflow-hidden text-[clamp(1rem,1.4vw,1.4rem)] font-semibold tracking-[0.01em] text-ellipsis whitespace-nowrap opacity-0 text-shadow-sm"
						style:color={textColor}
					>
						{item.label}
					</span>
				</span>
			{/if}
		</svelte:element>
	{/each}
</div>
