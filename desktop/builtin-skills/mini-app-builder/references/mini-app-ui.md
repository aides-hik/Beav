# Mini App UI

The Host does not inject Tailwind, React, lucide, shadcn, or `desktop/src/index.css` into the sandbox. Remote CSS, fonts, and scripts are blocked. The shared look is this reference plus [shell.css](shell.css): copy the stylesheet into the version as `styles.css` (or inline the same tokens) and adapt the layout to the job.

The built-in packages are readable references: `miniapp://subtitle-extractor/` (link in → result out), `miniapp://image-metadata-cleaner/` (upload batch queue), `miniapp://media-transcriber/`. Read their `manifest.json` for the current version, then the files under `versions/<version>/`. Copy their standards, not their title or copy.

## What is available

Use only:

- Static HTML/CSS/JS in the immutable version directory
- System fonts: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Segoe UI", sans-serif`
- Inline SVG icons
- Package-local images under `versions/<version>/`
- `window.redbox` for state, invoke, notify, and close

Do not use:

- CDN Tailwind, Google Fonts, npm, React, lucide, or Host component classes
- `fetch`, remote images, or `@import` of http(s) stylesheets
- Native form POST (CSP blocks `form-action`); `preventDefault` is fine
- A sticky in-app title bar that repeats the Host sidebar chrome
- English product eyebrows (`DOUYIN · ASR`), onboarding essays, or settings dashboards

## Visual standards

These come from 专注计时器 and the Host paper theme. Keep the family; change composition per job.

- **Paper, not gray.** Warm wash (`#f3eee6` with a soft peach radial), not `#f7f7f5` or flat white.
- **Frosted surfaces.** Translucent cards (`rgba(255,255,255,.56)` + `backdrop-filter: blur(22px)`), 22–28px radius. Not opaque `#fff` boxes with a 1px `#e5e5df` border.
- **Warm primary.** One CTA: gradient `#f0a24d → #dd7f30`, white label. Secondary actions are frosted chips. Never a black `#171717` button unless the user asked for a stark look.
- **Sidebar first.** The preview is a narrow pane (~280–420px). One column. No 720px two-column admin layout.
- **One hero.** The first glance is the job: a large value, one input, or one result. Title is short; skip a second header.
- **Type.** 13–15px UI text; titles 18–22px with slight negative tracking. Tabular nums for clocks and counts. Chinese labels.
- **Density.** 8–12px control gaps, 24–32px page padding. Few controls. Preset chips beat dropdowns.
- **Light and dark.** `color-scheme: light dark` and `prefers-color-scheme`. Honor `prefers-reduced-motion` and `prefers-reduced-transparency`.
- **States.** Empty, loading, success, and failure on the same surface. No fake done.

## Layout recipes

Pick one. Do not stack all three.

1. **Hero** — timer, score, player. Centered value, chip presets, one primary + one secondary.
2. **Capture** — paste/choose in, result out. Input row, then the result. Progress is a short status line, not a 4-step bar unless the job has four real Host steps.
3. **List** — composer on top, list below. Filters as chips. No sidebar navigation.

Accent hue may shift to match the job (sage for notes, teal for media) as long as it stays warm/muted and the paper/frost/chip language remains. Do not default to purple-blue SaaS gradients.

## When to apply

- New functional version after draft bootstrap: always ship with the shell.
- Revision: keep the current look unless the user asked to restyle, the UI is still the blank draft, or the current UI is a generic gray/black admin skin that fights this Host.
- Do not ask the user about colors, fonts, or radius. Use the shell.
