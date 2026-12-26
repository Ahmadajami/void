<script lang="ts">
	import RoomGallery from './RoomGallery.svelte';
	import first from './art/vip-01.svg';
	import second from './art/vip-02.svg';
	import { Button } from '#lib/components/ui/button/index.js';
	import { section, label, title, description, subtitle } from './styles.js';
	import { m } from '#lib/paraglide/messages.js';
	import { ArrowDown } from '@lucide/svelte';
	let { onChoose }: { onChoose: (number: string) => void } = $props();
	const rooms = [
		{ number: '01', intro: m.home_first(), request: m.home_request_one(), image: first },
		{ number: '02', intro: m.home_second(), request: m.home_request_two(), image: second }
	];
</script>

<section class={[section, 'pt-0!']} aria-labelledby="vip-heading">
	<p class={label}>{m.home_rooms()}</p>
	<h2 class={title} id="vip-heading">{m.home_room_heading()}</h2>
	<p class={description}>{m.home_seating()}</p>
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
				<Button
					variant="secondary"
					href="#visit"
					onclick={(event: MouseEvent) => {
						if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)
							onChoose(room.number);
					}}
					class="mt-4 h-auto min-h-12 w-fit max-w-full rounded-full px-5 text-center whitespace-normal"
				>
					{m.booking_room({ number: room.number })}
					<ArrowDown size={18} aria-hidden="true" />
				</Button>
			</div>
			<RoomGallery number={room.number} image={room.image} request={room.request} />
		</article>
	{/each}
</section>
