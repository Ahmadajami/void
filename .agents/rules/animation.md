---
name: animation
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.css'
  - 'src/lib/**/*.ts'
---

# GSAP and reduced motion

- Use CSS for simple hover and focus effects. Load GSAP and plugins only in features that need them. Keep primary content readable before scripts run and when motion is disabled.
- Create DOM animations after mount. Scope selectors to a bound component element and group animations with `gsap.context` or `gsap.matchMedia`. Revert the owned context on teardown. Clean up listeners, observers and timers as well.
- When importing asynchronously, return cleanup synchronously from `onMount` and guard against work starting after unmount. Avoid global cleanup that destroys another component's animations.
- Respect `prefers-reduced-motion` in CSS and JavaScript. Prefer opacity and transforms. Account for RTL direction and avoid changing layout or keyboard focus during decorative motion.

**Verify** with reduced motion enabled and disabled. Navigate away and back, resize and switch locale. Check that triggers and listeners do not accumulate.
