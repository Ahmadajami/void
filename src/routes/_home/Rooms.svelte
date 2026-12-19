<script lang="ts">
	import { section, label, title, description, subtitle } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	type Photo = { src: string; alt: string };
	const rooms: { number: string; intro: string; request: string; photos: Photo[] }[] = [
		{ number: '01', intro: m.home_first(), request: m.home_request_one(), photos: [] },
		{ number: '02', intro: m.home_second(), request: m.home_request_two(), photos: [] }
	];
	const frame =
		'relative grid min-h-[clamp(16rem,26vw,30rem)] min-w-0 shrink-0 basis-full snap-start scroll-mt-24 content-center bg-secondary text-secondary-foreground';
</script>

<section class={section} id="rooms">
	<p class={label}>{m.home_spaces()}</p>
	<h2 class={title}>{m.home_room_heading()}</h2>
	<p class={[description, 'mb-8 text-[clamp(1rem,1.4vw,1.25rem)]']}>{m.home_seating()}</p>
	<div class="flex flex-wrap items-center gap-4">
		{#each rooms as room (room.number)}<a
				class="flex min-h-12 items-center gap-4 rounded-full bg-accent px-5 font-semibold text-accent-foreground hover:bg-primary hover:text-primary-foreground"
				href={'#room-' + room.number}
			>
				{m.home_room({ number: room.number })}<ArrowDown size={16} aria-hidden="true" />
			</a>{/each}
	</div>
	{#each rooms as room, index (room.number)}
		<article
			class={[
				'mt-8 grid scroll-mt-24 grid-cols-1 items-center gap-4 border-t pt-8 min-[761px]:mt-12 min-[761px]:gap-[7vw] min-[761px]:pt-12',
				index % 2 ? 'min-[761px]:grid-cols-[3fr_2fr]' : 'min-[761px]:grid-cols-[2fr_3fr]'
			]}
			id={'room-' + room.number}
		>
			<div class={{ 'min-[761px]:order-last': index % 2 === 1 }}>
				<h3 class={subtitle}>{m.home_room({ number: room.number })}</h3>
				<p class={description}>{room.intro}</p>
				<a
					class="inline-flex items-center gap-2 py-4 font-semibold text-primary-text hover:underline"
					href="#visit"
				>
					{m.home_booking()}
					<ArrowDown size={18} aria-hidden="true" />
				</a>
			</div>
			<div class="min-w-0">
				<div
					class="flex snap-x snap-mandatory [scrollbar-width:thin] [scrollbar-color:var(--primary)_var(--muted)] overflow-x-auto rounded-2xl"
					role="region"
					aria-label={m.home_room_gallery({ number: room.number })}
				>
					{#each room.photos as photo, i (photo.src)}
						<figure class={frame} id={'photo-' + room.number + '-' + i}>
							<img
								class="absolute inset-0 size-full object-cover"
								src={photo.src}
								alt={photo.alt}
								loading="lazy"
								width="1200"
								height="750"
							/>
						</figure>
					{:else}
						<figure
							class={[
								frame,
								'place-items-center overflow-hidden bg-radial from-primary/30 to-transparent'
							]}
							id={'poster-' + room.number}
							dir="ltr"
						>
							<b
								class="text-[clamp(7rem,15vw,17rem)] leading-none font-black tracking-[-0.09em] italic"
								aria-hidden="true"
							>
								{room.number}
							</b>
							<figcaption class="text-xs font-bold tracking-[0.3em]">VOID / VIP</figcaption>
						</figure>
					{/each}
					<figure class={[frame, 'gap-4 p-[10%]']} id={'request-' + room.number}>
						<figcaption class={label}>{m.home_example()}</figcaption>
						<blockquote class="text-[clamp(1.1rem,1.7vw,2rem)] leading-[1.55]">
							{room.request}
						</blockquote>
					</figure>
				</div>
				<div class="flex flex-wrap gap-x-5 text-sm font-semibold text-primary-text">
					{#each room.photos as photo, i (photo.src)}
						<a class="py-4 hover:underline" href={'#photo-' + room.number + '-' + i}>{photo.alt}</a>
					{:else}
						<a class="py-4 hover:underline" href={'#poster-' + room.number}>{m.home_art()}</a>
					{/each}
					<a class="py-4 hover:underline" href={'#request-' + room.number}>{m.home_example()}</a>
				</div>
			</div>
		</article>
	{/each}
</section>
