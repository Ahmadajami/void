---
name: accessibility
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.css'
  - 'src/app.html'
---

# Accessible markup and interaction

- Use native links for destinations and buttons for actions. Keep one main landmark, a clear page heading and a logical heading order. Give meaningful images localized alternatives and decorative images empty alt text.
- Give controls accessible names and visible keyboard focus. Preserve labels and error associations when composing shadcn primitives. Hide decorative icons from assistive technology.
- Keep menu state synchronized with `aria-expanded` and active links with `aria-current`. Make dismissible overlays keyboard operable and restore focus when closed.
- Preserve contrast and usable touch targets. Support reduced motion, text zoom and logical reading order in both directions.

**Verify** using Tab, Shift+Tab, Enter, Space and Escape as appropriate. Check the mobile menu and language switcher at 200% zoom. Resolve relevant Svelte accessibility warnings.
