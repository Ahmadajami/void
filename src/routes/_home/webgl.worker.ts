// Creating even a throwaway WebGL context can block hydration for hundreds of ms.
const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { failIfMajorPerformanceCaveat: true });
const info = gl?.getExtension('WEBGL_debug_renderer_info');
const renderer = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
const hardware = !!gl && !/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer);
gl?.getExtension('WEBGL_lose_context')?.loseContext();
postMessage(hardware);
export {};
