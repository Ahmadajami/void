# VOID · Optimize animated backgrounds while preserving the design

Work in the existing VOID SvelteKit 5 repository. Implement, test, and report the changes. Use the current site at https://void-eta-ivory.vercel.app/ as a visual reference. The owner reports lag on opening the page on an LG screen. The exact device, browser, and cause are unconfirmed.

Keep the purple plasma around the controller, depth, lighting, typography, layout, ribbon, responsive behavior, light and dark themes, and English and Arabic RTL experience. Preserve meaningful motion on slower devices. Keep all essential text, images, links and controls server-rendered and usable even if optional effects fail. Retain Tailwind v4 and GSAP. Avoid unrelated rewrites.

## 1. Establish what costs time

Inspect the current source and existing optimizations first. Use the repository's package manager and a production build. Capture a baseline before editing. Record the same cold load, 10 seconds of idle hero animation, scroll through the gallery and back, and navigation away and back. Record viewport, DPR, browser and throttling. Include a large viewport and mobile. A large viewport alone cannot simulate a TV GPU.

- Locate the hero background, controller plasma, lightning, moving ribbon, gallery filters, carousel, Lenis and GSAP timelines. Check which effects run concurrently, including hidden slides. Treat these as candidates until measured.
- Temporarily isolate the hero background and plasma. Compare both enabled, each alone, and both disabled. Investigate other sections individually if stalls remain. Remove temporary switches after testing.
- Use the network waterfall to distinguish deferred downloads from shader compilation and initialization. Inspect frame times, long tasks, layout, paint, active animation loops and actual canvas backing dimensions. Compare dropped frames or p95 frame time under equivalent conditions. Document any unavailable measurements.

## 2. Keep the existing Lazy component API

Reuse the existing component or create it once if absent. Start from this supplied implementation.

```svelte
<script lang="ts" generics="C extends Component">
  import { onMount, type Component, type ComponentProps } from 'svelte';

  let { this: importer, ...rest }: { this: () => Promise<C | null> } & ComponentProps<C> = $props();
  let Comp = $state.raw<Component | null>(null);

  onMount(() => {
    let active = true;
    void importer().then((component) => {
      if (active) Comp = component;
    });
    return () => {
      active = false;
    };
  });
</script>

{#if Comp}
  <Comp {...rest} />
{/if}
```

Preserve the public contract. The `this` prop receives a stable function returning a promise of the default component or null. Forward all other props reactively to the child. Maintain prop inference for components with required props. Refine generic types as needed to pass the project's Svelte checks. Handle rejected imports and late completion after unmount. Keep the visual fallback available on failure. Avoid unhandled rejections and repeated retries.

Keep visibility logic in the owning section so `Lazy` stays wrapper-free. Using `onMount` alone will start every mounted importer. Gate the mount itself. Avoid static imports of the same heavy module elsewhere, eager barrel imports, and awaited effect imports in `+page.ts`.

## 3. Use motion-sv useInView for two distinct jobs

Follow this integration pattern. Adapt paths, props, and markup to the real components. Bind the existing, always-rendered section with real dimensions. Never observe a child that depends on its own visibility to mount.

```svelte
<script lang="ts">
  import { onMount } from 'svelte';
  import { useInView } from 'motion-sv';
  import Lazy from '$lib/components/Lazy.svelte';

  let section = $state<HTMLElement>();
  let hidden = $state(true);
  let reduced = $state(true);

  const near = useInView(
    () => section,
    () => ({ margin: '300px 0px', once: true })
  );
  const visible = useInView(
    () => section,
    () => ({ margin: '0px', amount: 'some' })
  );

  const loadBackground = () =>
    import('./AnimatedBackground.svelte').then((m) => m.default);

  onMount(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      hidden = document.hidden;
      reduced = media.matches;
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    media.addEventListener('change', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', sync);
    };
  });
</script>

<section bind:this={section} class="relative isolate">
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10">
    <!-- Preserve a matching SSR gradient or static glow underneath. -->
    {#if near.current && !reduced}
      <Lazy
        this={loadBackground}
        paused={hidden || !visible.current}
        dpr={1}
        opacity={0.45}
      />
    {/if}
  </div>
  <!-- Keep the original server-rendered content here. -->
</section>
```

- Reuse existing shared motion preference, visibility and WebGL capability checks where available. Keep the fallback if WebGL or viewport observation is unavailable. Preserve pointer interaction on interactive layers.
- The first observer allows one import near the viewport. The second stays reactive so rendering stops on exit. Pass `paused`, quality settings, theme, colors, speed, and other existing visual options through props. Add support inside the actual renderer when missing. Keep these props out of the generic loader's internal logic.
- For below-fold effects, defer costly GPU setup until first actual visibility even if the module arrives early. For the hero, both observers can fire immediately. Paint the controller and fallback first, then stagger heavy initialization. Avoid compiling multiple shaders in the same frame. Recheck visibility and motion preferences when delayed work runs.
- Ensure a paused effect cancels scheduled frames and stops drawing. Resume once, reset timing to avoid jumps, and avoid recreating the canvas on every scroll. Handle inactive carousel slides separately. Clean up listeners, timers, GSAP contexts, observers and GPU resources on teardown.

## 4. Reduce measured rendering costs

Optimize the most expensive measured effect first. Preserve the high-quality version on capable devices. For soft background shaders, test a lower internal resolution while keeping the same CSS size. Start with DPR 1 and approximately 800,000 backing pixels per expensive layer as trial values. Tune against visual comparisons. A DPR cap alone still allows a large 4K canvas.

If needed, test a 30 FPS cap on individual decorative renderers. Keep movement time-based and leave scrolling, input, and the global GSAP ticker alone. Check whether fewer shader passes, particles or branches help. Preserve the signature glow with a lightweight gradient and gentle transform or opacity motion if WebGL remains too costly. Respect reduced motion with a static version.

If adding automatic quality changes, use sustained frame pressure during visible animation, exclude startup and hidden tabs, and prevent rapid switching. Avoid classifying devices solely by screen width, core count, or WebGL support. Avoid a permanent monitoring loop. Keep existing optimizations that already work.

## 5. Verify and report

- Run the repository's type checks, lint, tests and production build where available. Fix regressions introduced by this work.
- Verify in Network that distant sections defer their unique effect chunks. Confirm offscreen, hidden-tab and inactive-slide renderers stop drawing, resume cleanly, and never accumulate duplicate loops after repeated navigation.
- Check reduced motion, failed imports, unsupported WebGL, rapid scrolling, and navigation during a pending import. Verify the SSR fallback, layout stability, controls and hydration.
- Compare matching before and after screenshots of the hero and affected sections on mobile and desktop, including Arabic RTL and both themes. Check contrast, layering, glow, animation timing and controller position.
- Return a concise summary of changed files, confirmed bottlenecks, before and after measurements, visual tradeoffs and remaining limitations. Clearly distinguish actual device results from simulations. If profiling is unavailable, explain what remains unverified and provide the exact reproduction steps. Do not invent results or claim the LG issue is resolved without testing that device.
