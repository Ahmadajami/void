<script lang="ts">
	// Lastoria Bold outlines at 20 units, with two units of horizontal padding.
	import paths from './void.json';
</script>

<svg
	class="h-full w-full overflow-visible"
	aria-hidden="true"
	viewBox="0 0 175.768 100"
	stroke="currentColor"
	fill="currentColor"
	stroke-width="2"
	stroke-linejoin="round"
>
	{#each paths as d, i (d)}
		<path {d} pathLength="1" vector-effect="non-scaling-stroke" style:--delay={i * 0.2 + 's'} />
	{/each}
</svg>

<style>
	@media (prefers-reduced-motion: no-preference) {
		path {
			stroke-dasharray: 1;
			animation: draw 0.8s ease-in-out var(--delay) backwards;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			fill-opacity: 0;
		}
		65% {
			fill-opacity: 0;
		}
		to {
			stroke-dashoffset: 0;
			fill-opacity: 1;
		}
	}
</style>
