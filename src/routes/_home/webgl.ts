let supported: Promise<boolean> | undefined;

function probe() {
	if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') {
		const gl = document
			.createElement('canvas')
			.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
		return Promise.resolve(!!gl);
	}
	return new Promise<boolean>((resolve) => {
		const worker = new Worker(new URL('./webgl.worker.ts', import.meta.url), { type: 'module' });
		function finish(result: boolean) {
			worker.terminate();
			resolve(result);
		}
		worker.onmessage = (event: MessageEvent<boolean>) => finish(event.data);
		worker.onerror = () => finish(false);
	}).catch(() => false);
}

// Share a single capability check across all three optional backgrounds.
export function canAnimateWebGL() {
	return (supported ??= probe());
}
