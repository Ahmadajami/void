---

## name: tw-animate-css description: Pure-CSS animation utility library for Tailwind CSS v4 (drop-in replacement for tailwindcss-animate). Use when adding enter/exit animations, fade/zoom/spin/slide/blur/shadow effects, accordion/collapsible/caret animations, configuring animation parameters, setting up prefixed Tailwind v4 imports, or migrating from tailwindcss-animate.

# tw-animate-css

Use this skill to install, migrate to, and apply `tw-animate-css` utility classes in Tailwind CSS v4 projects.

* **Package:** `tw-animate-css` (npm) | **License:** MIT | **Repo:** https://github.com/Wombosvideo/tw-animate-css
* **Fixed Overhead:** \~1.9 KB (`@property` rules + fallbacks); unused utilities emit 0 CSS.

## When to Use

* Adding enter/exit transitions (`animate-in`, `animate-out`) in Tailwind CSS v4.
* Animating accordions, collapsibles, or blinking carets.
* Migrating a codebase from the legacy `tailwindcss-animate` JS plugin.
* Configuring animation duration, delay, timing, iteration, direction, fill mode, or play state.

## Setup Instructions

### Standard (npm)

```sh
npm install -D tw-animate-css
```

Add to `app.css` or `globals.css` (and remove `@plugin "tailwindcss-animate";` if present):

```css
@import "tailwindcss";
@import "tw-animate-css";
```

### Manual CSS

Download `https://raw.githubusercontent.com/Wombosvideo/tw-animate-css/refs/heads/main/src/tw-animate.css` next to your stylesheet:

```css
@import "./tw-animate.css";
```

### Tailwind CSS Prefix

```css
@import "tailwindcss" prefix(tw);
@import "tw-animate-css/prefix";
```

* Apply classes with the configured prefix (e.g., `tw:animate-in tw:fade-in tw:slide-in-from-top-8`).
* **Required:** Default import reads `var(--spacing)`, while prefixed Tailwind uses `var(--tw-spacing)`. Spacing-step slide utilities will break without `tw-animate-css/prefix`.

## Migration from `tailwindcss-animate`

1. Replace `@plugin "tailwindcss-animate";` with `@import "tw-animate-css";`.
2. Keep existing class names.
3. Verify the two known behavioral differences (see `docs/guides/migrating.md`):
   * Some `slide-*` steps differ.
   * `duration-*` and `ease-*` behavior alongside non-package animations differs.

## Utility Reference

### Enter / Exit & Modifiers

| Category | Class Pattern | Notes |
| --- | --- | --- |
| Lifecycle | `animate-in`, `animate-out` | Base triggers; pair with directional/effect classes |
| Fade | `fade-in-{amount}`, `fade-out-{amount}` | Starting/ending opacity |
| Zoom | `zoom-in-{amount}`, `zoom-out-{amount}` | Starting/ending scale (e.g., `zoom-in-95`) |
| Spin | `spin-in-{amount}`, `spin-out-{amount}` | Negate with `-` prefix (e.g., `-spin-out-45`) |
| Slide | `slide-in-from-{side}-{amount}`, `slide-out-to-{side}-{amount}` | `{side}`: `top`, `bottom`, `left`, `right`, `start`, `end`. Negate with `-`. Multiples of 5 in `0..100` = `%`; use `1/10`, `[10%]`, `0.5`, `px`, or `[2.5rem]` to disambiguate |
| Blur | `blur-in-{amount}`, `blur-out-{amount}` | Starting/ending blur |
| Shadow | `shadow-in-{size}`, `shadow-out-{size}` | Animates `box-shadow` |

### Animation Parameters

| Parameter | Class Pattern | CSS Property |
| --- | --- | --- |
| Duration | `animation-duration-{amount}` | `animation-duration` |
| Timing | `ease-{keyword}` | `animation-timing-function` |
| Delay | `animation-delay-{amount}` | `animation-delay` |
| Iteration | `repeat-{amount}` (`repeat-infinite`) | `animation-iteration-count` |
| Direction | `direction-{keyword}` | `animation-direction` |
| Fill mode | `fill-mode-{keyword}` | `animation-fill-mode` |
| Play state | `running`, `paused` | `animation-play-state` |

### Ready-to-Use Animations

* **Accordion:** `animate-accordion-down`, `animate-accordion-up`
* **Collapsible:** `animate-collapsible-down`, `animate-collapsible-up`
* **Caret:** `animate-caret-blink`

## Best Practices & Gotchas

* **Respect reduced motion:** Use `motion-safe:animate-in` or `motion-reduce:animate-none!`. Without `!`, state-variant classes (e.g., `data-[state=open]:animate-in`) win on specificity and keep animating.
* **Manage start/end visibility:** Elements remain visible during `animation-delay` before `animate-in` and show again after `animate-out` unless controlled (e.g., with `fill-mode-both` / `fill-mode-forwards` or layout removal). See `docs/guides/start-end-state.md`.
* **Slide unit ambiguity:** Always check whether a numeric slide value is a multiple of 5 between `0` and `100` (interpreted as `%`). Use arbitrary values or fractions when exact units are required.

## Common Patterns

```html
<!-- Fade and slide in -->
<div class="animate-in fade-in slide-in-from-top-8 animation-duration-500"></div>

<!-- State-driven enter/exit -->
<div
  class="data-[state=show]:animate-in data-[state=hide]:animate-out fade-in slide-in-from-top-8 fade-out slide-out-to-top-8 animation-duration-500"
  data-state="show"
></div>

<!-- Accordion -->
<div class="data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up"></div>

<!-- Delayed enter keeping hidden until start -->
<div class="animate-in fade-in fill-mode-both animation-delay-150"></div>
```

## Doc Pointers

* Guides: `docs/guides/start-end-state.md`, `docs/guides/migrating.md`, `docs/guides/bundle-size.md`
* Reference index: `docs/reference/README.md` (animation, transforms, effects, filters)