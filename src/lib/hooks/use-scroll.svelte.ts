import { onMount } from 'svelte';

class ScrollState {
	#scrolled = $state(false);
	#y = $state(0);
	#scrollingDown = $state(false);

	readonly #downThreshold: number;
	readonly #upThreshold: number;

	constructor(downThreshold: number, upThreshold?: number) {
		this.#downThreshold = downThreshold;
		this.#upThreshold = upThreshold ?? downThreshold / 2;

		onMount(() => {
			let lastScrollY = Math.max(0, window.scrollY);
			const handleScroll = () => {
				const y = Math.max(0, window.scrollY);
				if (y !== lastScrollY) this.#scrollingDown = y > lastScrollY;
				lastScrollY = y;
				this.#y = y;
				// Hysteresis Logic: Only update scrolled state when crossing thresholds in the appropriate direction
				this.#scrolled = this.#scrolled
					? y > this.#upThreshold // currently scrolled → only reset below upThreshold
					: y > this.#downThreshold; // currently not scrolled → only set above downThreshold
			};

			window.addEventListener('scroll', handleScroll, { passive: true });
			handleScroll();

			return () => window.removeEventListener('scroll', handleScroll);
		});
	}

	get y(): number {
		return this.#y;
	}

	get scrollingDown(): boolean {
		return this.#scrollingDown;
	}

	get scrolled(): boolean {
		return this.#scrolled;
	}
}

export function createScroll(downThreshold: number, upThreshold?: number): ScrollState {
	return new ScrollState(downThreshold, upThreshold);
}
