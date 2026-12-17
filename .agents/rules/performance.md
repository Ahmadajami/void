---
name: performance
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.ts'
  - 'src/**/*.css'
  - 'static/images/**/*'
  - 'package.json'
  - 'vite.config.ts'
---

# Page weight and rendering

- Keep feature-specific dependencies out of the root layout. Prefer route-local or deferred loading for optional interactions. Keep critical text and images available without waiting for animation or client fetching.
- Size images for their display area and reserve dimensions. Use responsive assets where practical. Prioritize the measured above-the-fold image and lazy-load offscreen media. Avoid preloading every font or image.
- Limit large blurs and backdrop filters, especially on repeated cards and sticky surfaces. Transition only the properties that change. Avoid continuously animating decorative content.
- Compare production output before and after adding a heavy dependency. Record the route, device profile, transferred bytes and observed loading or layout changes when measuring a regression.

**Verify** with `pnpm build` and a cold mobile-width load in `pnpm preview`. Inspect network requests, layout shifts and the largest visible element. Use measured baselines before setting project budgets.
