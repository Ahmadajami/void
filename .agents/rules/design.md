---
name: design
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.css'
  - 'components.json'
---

# Brand and responsive styling

- Treat `src/routes/layout.css` as the shared token source. Reuse Void brand variables for identity and semantic shadcn pairs such as `bg-primary text-primary-foreground` for controls. Check both themes before changing shared values.
- Prefer Tailwind 4 spacing and radius scales, including `rounded-lg` and `rounded-md`. Keep intentional one-off marketing treatments scoped to the relevant section.
- Use mobile-first layouts, logical spacing and flexible text widths. Avoid forced tracking on Arabic copy. Allow wrapping for translated labels and preserve the visual order of brand marks.
- Use scoped styles for local details. Review global element selectors for effects on shadcn controls and focus styles.

**Verify** English and Arabic at narrow and wide widths, including a 320px viewport. Check text wrapping, contrast and horizontal overflow.
