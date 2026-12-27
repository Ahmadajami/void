# VOID design system

See the [project map](../PROJECT_STRUCTURE.md), [product decisions](../VOID_DISCOVERY.md) and [implementation plan](PLAN.md).

## Visual decisions

- Keep VOID uppercase and LTR in both languages. Competitive gaming, real lounge photography, casual Damascene Arabic. Make the menu easy to reach. Avoid generic gaming illustrations, fake photography, gradients on every surface and excessive effects.
- Reuse the light and dark semantic tokens in [layout.css](../src/routes/layout.css). Treat the current violet as provisional until checked against owner artwork. Use primary for the main action, primary text for links, muted for supporting text and ring for focus. Pair sold-out styling with visible words.
- Start with Inter for Latin and a legible Arabic system fallback. Review real Arabic line breaks before adding fonts. Suggested starting sizes are 16px for body and prices, 20–24px for section headings and 32–64px for display. Allow more line height in Arabic. Keep prices and the brand isolated in mixed-direction text.
- Start from a 4px spacing scale, 16px mobile gutters, 44px touch targets and the existing radius scale. Align prices consistently. Use logical properties and reserve bottom space for the cart, focus and device safe area. Show short and long labels in each language.
- Real photos and the menu are still pending. Use a deliberate empty-image treatment and clearly identified fixtures. Keep separate sections for the two VIP rooms.

## Motion sources requested by the owner

Keep shadcn-svelte Rhea and the existing aliases in [components.json](../components.json). Use the original Svelte registries directly. The installed bits-ui primitives and David Haz’s Svelte Bits are separate projects.

The [hero](<../src/routes/(app)/_home/Hero.svelte>) loads [CrystalizedBall](../src/lib/components/svelte-bits/CrystalizedBall.svelte) behind the carousel. Preserve the [Svelte Bits license](../src/lib/components/svelte-bits/LICENSE.txt). The [theme toggle](../src/lib/components/magic/animated-theme-toggler/animated-theme-toggler.svelte) uses ModeWatcher.

Do not run a registry initializer over the project. Check generated imports against #lib and the current shadcn-svelte configuration. Use only the chosen components. Avoid continuous animation on the menu. Ensure text stays readable before hydration, with reduced motion and if a dynamic import fails. Provide visible keyboard focus independent of effects.

## Local review

Follow the [local setup](../README.md#run-locally). Check the English homepage at `/` and Arabic at `/ar` in light and dark themes. Test at 320px and desktop widths, with keyboard navigation, 200% zoom, reduced motion and JavaScript disabled.
