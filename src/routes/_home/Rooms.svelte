<script lang="ts">
	import { m } from '#lib/paraglide/messages.js';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	type Photo = { src: string; alt: string };
	const rooms: { number: string; intro: string; request: string; photos: Photo[] }[] = [
		{ number: '01', intro: m.home_first(), request: m.home_request_one(), photos: [] },
		{ number: '02', intro: m.home_second(), request: m.home_request_two(), photos: [] }
	];
</script>

<section id="rooms">
	<p class="label">{m.home_spaces()}</p>
	<h2>{m.home_play()}</h2>
	<p class="lead">{m.home_seating()}</p>
	<div class="choices">
		{#each rooms as room (room.number)}<a class="choice" href={'#room-' + room.number}>
				{m.home_room({ number: room.number })}<ArrowDown size={16} aria-hidden="true" />
			</a>{/each}
	</div>
	{#each rooms as room (room.number)}
		<article id={'room-' + room.number}>
			<div>
				<h3>{m.home_room({ number: room.number })}</h3>
				<p>{room.intro}</p>
				<a
					class="inline-flex items-center gap-2 py-4 font-semibold text-primary-text hover:underline"
					href="#visit"
				>
					{m.home_booking()}
					<ArrowDown size={18} aria-hidden="true" />
				</a>
			</div>
			<div class="min-w-0">
				<div class="gallery" role="region" aria-label={m.home_gallery({ number: room.number })}>
					{#each room.photos as photo, i (photo.src)}
						<figure id={'photo-' + room.number + '-' + i}>
							<img src={photo.src} alt={photo.alt} loading="lazy" width="1200" height="750" />
						</figure>
					{:else}
						<figure class="poster" id={'poster-' + room.number} dir="ltr">
							<b aria-hidden="true">{room.number}</b>
							<figcaption>VOID / VIP</figcaption>
						</figure>
					{/each}
					<figure class="ticket" id={'request-' + room.number}>
						<figcaption class="label">{m.home_example()}</figcaption>
						<blockquote>{room.request}</blockquote>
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

<style>
	.ticket .label {
		color: var(--color-brand-text);
	}
	.lead {
		font-size: clamp(1rem, 1.4vw, 1.25rem);
		margin-bottom: 2rem;
	}
	article {
		display: grid;
		grid-template-columns: 2fr 3fr;
		align-items: center;
		gap: 7vw;
		border-top: 1px solid var(--border);
		padding-top: 3rem;
		margin-top: 3rem;
	}
	.gallery {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		border-radius: 1rem;
		scrollbar-width: thin;
		scrollbar-color: var(--primary) var(--muted);
	}
	figure {
		flex: 0 0 100%;
		min-width: 0;
		scroll-snap-align: start;
		display: grid;
		align-content: center;
		position: relative;
		color: var(--secondary-foreground);
		background: var(--secondary);
		min-height: clamp(16rem, 26vw, 30rem);
	}
	figure img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.poster {
		isolation: isolate;
		color: white;
		overflow: hidden;
		place-items: center;
		background: radial-gradient(ellipse at 55% 45%, #7326c5, #0c0718 74%);
	}
	.poster::before {
		content: '';
		position: absolute;
		inset: -70%;
		background: repeating-radial-gradient(
			ellipse closest-side,
			#cea7ff99 0 1px,
			transparent 2px 13px
		);
		transform: rotate(-35deg) scaleY(0.31);
		z-index: -1;
	}
	article:nth-of-type(2) .poster {
		background: radial-gradient(ellipse at 45% 55%, #4230b7, #09091a 75%);
	}
	article:nth-of-type(2) .poster::before {
		transform: rotate(35deg) scaleY(0.4);
	}
	.poster b {
		font-size: clamp(7rem, 15vw, 17rem);
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.09em;
		font-style: italic;
		text-shadow: 0 0 40px #b187ff;
	}
	.poster figcaption {
		letter-spacing: 0.3em;
		font-size: 0.8rem;
		font-weight: 700;
	}
	.ticket {
		padding: 10%;
		gap: 1rem;
	}
	blockquote {
		font-size: clamp(1.1rem, 1.7vw, 2rem);
		line-height: 1.55;
	}
	.choices,
	.choice {
		display: flex;
		gap: 1rem;
		align-items: center;
		flex-wrap: wrap;
	}
	.choice {
		min-height: 46px;
		background: var(--accent);
		color: var(--accent-foreground);
		padding: 0 1.2rem;
		border-radius: 99px;
		font-weight: 600;
	}
	.choice:hover {
		background: var(--primary);
		color: var(--primary-foreground);
	}
	@media (min-width: 761px) {
		article:nth-of-type(2) {
			grid-template-columns: 3fr 2fr;
		}
		article:nth-of-type(2) > div:first-child {
			grid-column: 2;
			grid-row: 1;
		}
	}
	@media (max-width: 760px) {
		article {
			grid-template-columns: 100%;
		}
		article {
			margin-top: 2rem;
			padding-top: 2rem;
			gap: 1rem;
		}
	}
</style>
