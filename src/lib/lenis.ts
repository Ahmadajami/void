import { browser } from '$app/env';
import Lenis from 'lenis';

let lenis: Lenis | null = null;

if (browser) {
	lenis = new Lenis({
		autoRaf: true,
		lerp: 0.08, // Lower = smoother & longer glide (default is 0.1)
		wheelMultiplier: 1, // Try 1.2 if it feels too slow
		smoothWheel: true,
		syncTouch: false,
		touchMultiplier: 1.8
	});
}

const easeInOutCubic = (x = 0): number => {
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

const easeExpoInOut = (t: number): number => {
	if (t === 0) return 0;
	if (t === 1) return 1;
	if (t < 0.5) {
		return Math.pow(2, 20 * t - 10) / 2;
	}
	return (2 - Math.pow(2, -20 * t + 10)) / 2;
};

export { lenis, easeInOutCubic, easeExpoInOut };
