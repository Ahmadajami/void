# VOID animation task checkpoint

Resume from the working tree based on `06ab31e`. Preserve all edits and the [original task](VOID-Animation-Optimization.md). The project uses Svelte 5 and SvelteKit 3. The changes are uncommitted.

## Implemented

- [x] Keep Lazy wrapper-free, infer required props from the importer, handle rejection and ignore late resolution. A temporary type probe confirmed a missing required title was rejected.
- [x] Use motion-sv in the shared section helper for near imports (300px) and visible playback. Hero, ribbon and Gaming Spaces keep their server-rendered content. Pause Embla and the ribbon when out of view or hidden. Each slide shares the same plasma canvas.
- [x] Schedule one renderer setup per frame after a paint, defer Lightning until visible, cancel paused frames, and cap the three buffers at about 800k pixels each. Scale LightStreaks blur passes with the backing size. Keep Lenis, GSAP timing, the shaders and interactive plasma. The fallback halo pulses gently unless reduced motion is enabled.
- [x] Update the project map and dependencies. The client hook conditionally imports the deprecated intersection-observer polyfill because the installed router and Embla require it. Keep optional effects gated on native support.

## Production measurements

Headless Chrome 159.0.8154.112, no explicit network or CPU throttle. The browser harness forced SwiftShader past the normal software-renderer guard to stress the shaders. Each cold page load included a 10-second idle wait, scroll to the gallery and back, Arabic navigation and history back. These single runs had very few frames and competing CPU work. They cannot predict LG performance.

| Viewport        | Before and after idle p95 frame interval | Before and after backing sizes                                                    |
| --------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| 1920×1080 DPR 1 | 4633 → 3533 ms (5 → 6 samples)           | Streaks 1920×936 → 1281×624, Lightning 1920×881 → 1321×606, plasma stayed 884×884 |
| 390×844 DPR 2   | 1917 → 900 ms (19 → 28 samples)          | Plasma 780×780 → 390×390, streaks stayed 390×774                                  |

On desktop, initial resource transfers measured 785 → 788 KiB and mobile 802 → 805 KiB. Lightning alone still stalled in software. With Lightning blocked, desktop baseline p95 was 5850 ms for streaks alone, 2483 ms for plasma alone and 1400 ms with both blocked. Timings include startup. The most reliable improvement is reduced pixel work. Smaller buffers may soften fine glow detail.

## Verification after restart

- [x] Production build and Svelte checks passed with zero type errors or warnings. Changed-source ESLint, applicable Prettier checks and git diff checks passed. Repository lint stopped on 34 unrelated formatting failures, including the supplied task. Graphify updated with partial Svelte parsing warnings.
- [x] At 320×400, Arabic SSR retained the heading and all three images. Keyboard activation advanced to slide 02. Missing native observation, failed shader downloads and ordinary software fallback retained the carousel. Navigation during delayed downloads produced no observed page error.
- [x] Simulating a hidden document held streak and plasma draw counts at 84 and 17. On resume they reached 196 and 41. Two scroll cycles fetched Lightning once, only after scrolling. Enabling reduced motion removed all three canvases.
- [x] At 390×700, first contentful paint occurred at 248 ms. Streaks and plasma downloads finished at 413 and 415 ms. Their first shader compilation calls occurred at 462 and 511 ms. Lightning was within the preload margin and waited for scrolling to draw. Repeated English → Arabic → English loads retained three canvas elements per page.
- [x] Compared fallback screenshots at 390 and 1440 pixels wide in both languages and themes. Checked the live mobile reference and a forced WebGL mobile render. The final fallback glow was softened after comparison. Hardware shader fidelity and real background-tab behavior still need device verification.

## Reproduce

Run `pnpm check`, `pnpm lint`, `pnpm build` and `pnpm preview --port 4176`. In a second terminal run the following from the saved local evidence directory.

```sh
cd ~/.local/share/void-animation-checkpoint
npm ci
node verify.cjs
node navigation.cjs
node offscreen.cjs
```

This directory also contains the raw before and post measurements, isolation runs, Playwright scripts and English/Arabic light/dark screenshots. The scripts use local Chrome. The original profiling scripts use ports 4173 and 4175. No test script is defined in package.json.

- [ ] On the actual LG device, record model, browser and DPR. Capture a cold Performance and Network trace with screenshots, 10 seconds idle, gallery scroll and return, then language navigation and back. Inspect paint, GPU timing, long tasks, active canvases and duplicate animation loops. Compare both themes against the original. LG hardware and reliable GPU/paint timings remain unavailable locally.
