# Tokens and colour

Sources: author's earlier unpublished web-design skill (MIT, Copyright (c) 2026 networklal; colour roles, fill vs stroke, glare test, second ramp; adapted). Hallmark references/dark-mode.md and gates 7a, 22, 23, 48 (Nutlope/hallmark @04977e1, MIT, Copyright (c) 2026 Hallmark contributors; adapted). Unslop tokens.md (CC BY 4.0, Damir Sokolovsky; rewritten). meodai/skill.color-expert (CC BY 4.0; ideas rewritten, no text). Changed by ui-master 2026-12. See THIRD_PARTY_NOTICES.md.

## 1. One token source

- Tokens live in the project's own token layer. shadcn: semantic variables in `:root` and `.dark` in `app/globals.css`, mapped to utilities in `@theme inline` (see stack-next-shadcn.md). Never add a second token system, a JS theme object, or per-page colour constants.
- Every refinement is a token or shared-component edit, not a one-section patch. If a change touches one section's classes only, say whether it is truly local or drift.
- Components use role utilities (`bg-background`, `text-muted-foreground`, `border-border`). Colour literals outside token blocks fire `literal-color`; `#000`/`#fff`/`bg-white` fire `pure-black-white`.

## 2. Roles, not a palette

| Role | Job | shadcn variable |
|---|---|---|
| background | page ground | `--background` |
| surface | cards, panels, popovers; must differ from background | `--card`, `--popover` |
| raised | active row, input, hover fill | `--muted`, `--accent` (shadcn's accent is a hover fill) |
| border | hairlines, input edges | `--border`, `--input` |
| text / muted text | primary and secondary ink | `--foreground`, `--muted-foreground` |
| brand stroke | links, icons, small marks, focus | `--ring` or a new `--brand` |
| brand fill + its ink | primary button ground and label | `--primary`, `--primary-foreground` |
| semantic | success, warning, destructive, chart series | `--destructive`, `--chart-1..5` |

- Three text roles at most: primary, secondary, muted. Muted is for meta and captions and still meets contrast on every surface it sits on: check each muted-text and raised-surface pair (`--muted`, `--accent`, tints), not only the page background.
- Keep a single accent in the chrome and ration it: primary action, current selection, the key figure. Operate mode: the accent covers about 5% or less of any viewport. Persuade: the accent may carry the Moments.
- Use semantic colours (success, warning, error) only for their meaning, and mute them to fit the palette.
- Brand stroke and brand fill are separate tokens from the start, even when equal in light mode.

## 3. OKLCH

- Write tokens in OKLCH: `oklch(L C H)`. Choose L for contrast, C for intensity, H for the world. Keep H fixed across a ramp and across modes.
- Neutrals are tinted toward the anchor hue: chroma 0.005 to 0.015. Zero-chroma grey on a page with an anchor hue is a Reflex. In Operate mode surfaces stay near grey; the World appears through the accent, charts and Moments only.
- Out-of-gamut colour: lower chroma at the same L and H rather than letting the browser clip it.
- Use CSS Color 4/5 where it saves tokens: `color-mix(in oklch, var(--primary) 12%, transparent)` for tints, `light-dark()` only when the project has no class-based dark mode.
- Text on any fill reaches 4.5:1 (3:1 for 24px+ or 18.66px bold). If the accent fails with white text, darken the fill or use dark ink.
- Gradients: a gradient may only step lightness within a single hue. Hue-to-hue gradients on surfaces and gradient text are Reflex (`gradient-text`). No coloured glows, colour blobs or neon borders.

## 4. Dark mode: a second designed ramp, never an inversion

| Token | Dark value |
|---|---|
| background | L 0.12 to 0.18, anchor-tinted (C 0.008 to 0.015). Never pure black. |
| surface steps | lighter than the ground, about +0.03 L per level. A card darker than its ground reads as a hole. |
| text | L 0.92 to 0.96, tinted. Never pure white. |
| border | visible on the card, not only on the ground (check against surface). |
| accent / brand stroke | chroma down 0.02 to 0.04, L up 0.05 to 0.10. |
| brand fill | 1 to 2 steps darker than the stroke value. A large saturated fill glares on dark. |

- Pick the dark ground's temperature on its own; the light ramp's paper can become the dark ramp's ink.
- Glare test: a solid fill more than about 45 to 50 L* above its ground glares even when WCAG passes. Strokes at that value are fine.
- Ration chroma by area: the bigger the surface, the lower its chroma. A full-bleed band at 3x the chroma of its neighbours reads as a slab.
- On dark themes, build depth with lighter surface levels and thin borders; avoid drop shadows.
- Set `color-scheme: light dark` (or per mode) so form controls and scrollbars follow.
- Plain CSS with both a system default and a class toggle: write each colour token once as `light-dark(<light>, <dark>)` and switch with `color-scheme` on `:root`, `.light` and `.dark`. Never paste the dark ramp twice (media query plus class).
- After a theme switch, wait about 500 ms before measuring colours; transitions return mid values.
- Re-check every text and fill pair in both modes; a ramp swap invalidates every ratio.

## 5. shadcn defaults

shadcn's stock `:root` uses pure white and near-black. check.mjs exempts token blocks from `pure-black-white`, but during build and redesign tint them (Reflex, not Floor):

```css
:root {
  --background: oklch(0.985 0.004 85);   /* paper, warm tint */
  --foreground: oklch(0.22 0.012 85);
  --card: oklch(0.995 0.003 85);
  --muted-foreground: oklch(0.50 0.012 85);
  --border: oklch(0.90 0.006 85);
  --primary: oklch(0.46 0.11 160);       /* brand fill */
  --primary-foreground: oklch(0.985 0.004 85);
  --ring: oklch(0.52 0.12 160);          /* brand stroke */
}
.dark {
  --background: oklch(0.16 0.01 85);
  --foreground: oklch(0.94 0.008 85);
  --card: oklch(0.19 0.01 85);
  --muted-foreground: oklch(0.72 0.01 85);
  --border: oklch(0.30 0.01 85);
  --primary: oklch(0.58 0.09 160);       /* fill: darker than the stroke */
  --primary-foreground: oklch(0.16 0.01 85);
  --ring: oklch(0.68 0.10 160);
}
```

Values are an example of the method, not a house palette. Verify contrast of every pair before shipping.

## 6. Charts

Give a chart one accent and draw the other series in neutral steps, unless series must be told apart. View categorical ramps in grayscale; when two series blend, vary L rather than H alone. Dark mode: chart marks re-derive like accents (chroma down, L up), gridlines from the dark border.
