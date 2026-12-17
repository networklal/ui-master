# Type, spacing, layout, responsive

Sources: Impeccable reference/craft-floor.md (pbakaus/impeccable @b6e1e04, Apache-2.0, Copyright 2025 Paul Bakaus; numbers restated, changed by ui-master 2026-12). Hallmark gates.md, craft.md, layout.md (Nutlope/hallmark @04977e1, MIT, Copyright (c) 2026 Hallmark contributors; adapted). Unslop tokens.md (CC BY 4.0, Damir Sokolovsky; rewritten). frontend-design (Apache-2.0; ideas restated; changed by ui-master 2026-12). Vercel web-design-guidelines and ECC accessibility (ideas only, no text). See THIRD_PARTY_NOTICES.md.

## 1. Type

- Use a single interface family and add no more than one companion face (display for large headlines, or mono for code and figures). Keep the project's face when it belongs to a real brand.
- No font ban. A default face (Inter, system UI) picked with no product reason is a Reflex: name the reason or choose a face that fits the Character. Prefer fonts already configured in the project or `next/font/local`. `next/font/google` downloads fonts from Google at build time; adding a new Google font is an owner choice. Never load fonts from a CDN at run time.
- Weights: 400 and 500, 600 for rare emphasis. Hierarchy comes from size and colour first.
- Sentence case for labels, buttons, nav and table heads. Uppercase with wide tracking on small text is the `tracked-caps-label` Reflex.
- No single accented word in a heading (one word in another colour, weight or italic). A heading is one style.

| Use | Size / line height | Notes |
|---|---|---|
| Meta, counts, small labels | 12 / 16 | tabular figures; mono only if the content is code or data |
| Captions, helper lines | 13 to 14 / 20 | |
| Body (app) | 14 to 16 / 1.45 to 1.6 | Operate mode |
| Body (reading) | 16 to 18 / 1.5 to 1.65 | Read and Persuade |
| Big numbers on a card | 28 to 32 / 1 | `tabular-nums` |
| Page heading (h1) | 28 to 36 / 1.15 | |
| Hero headline | 36 to 44 mobile, 56 to 72 desktop / 1.02 to 1.08 | display max 6rem |

- Measure: running text 65 to 75ch (`max-w-prose` or `max-width: 65ch`); a short lede may sit from 28ch.
- Tracking: 0 under 16px; display from 40px may go to -0.02em, from 56px to -0.03em; never below -0.04em.
- Running text never under 12px, functional text never under 11px, even in a mobile preview.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- `tabular-nums` and one number format across a screen (`$48,210` and `$124,860`, not mixed decimals).
- Real typography: curly quotes, the ellipsis character, non-breaking spaces between a number and its unit.

## 2. Spacing

- Spacing steps sit on a 4px grid: every multiple of 4 from 4 through 24, steps of 8 from 32 through 48, then 64, 80, 96 and 128. No scale in the project yet? Define it in `@theme`. Any value off that grid (a list row with `p-[37px]`) triggers `arbitrary-spacing`.
- Spacing shows grouping: items in a group sit closer than separate groups, and a heading hugs the content it opens, not the content above.
- Identical things get identical sizes: rows of a list share height and gap, cards in a row share padding.
- Density: page edges go from 16 (mobile) to 32 (desktop); inside, a card takes 20 to 24 and a compact panel 16.
- Radius: panels 14 to 20, then cards 12 to 16, then controls 8 to 10; only small controls may be pills. Nested radius = outer minus padding, never below 4.
- Elevation is declared once: a border or a shadow, not a hairline under a wide soft shadow.

## 3. Layout by surface mode

- **Persuade** (budgets checked against Hallmark @04977e1 craft.md:67, layout.md:33, gate 58): headline 7 words or fewer, a subhead of one sentence, a single primary action plus no more than one secondary; about 80 words per 900px-tall window at 1440; 6 to 9 sections including hero and footer; about 450 visible words per page. Plan the first viewport as one composition: no empty band over 160px between hero content and the fold. Left-align headlines longer than two lines; centre only one or two short ones.
- **Operate:** known app patterns. The shell spans the viewport: sidebar 240 to 280, fluid content with a cap near 1440 to 1600, header 56 to 64. Stat cards in one row share a height and hold a label, a figure and a delta with its baseline. One main chart is clearly largest (it spans two thirds of the width or more); secondary data takes a different form (list or table) at a smaller size. Let the shell fill the desktop width; no reading-width cap on it.
- **Read:** one column at 60 to 75ch, headings in a clear hierarchy, contents or prev/next for wayfinding.
- Structure carries information: numbers (01/02/03) only for real sequences; no eyebrow label above every heading; no card inside a card.

## 4. Responsive

- Check at 390, 768, 1024 and 1440 wide (check.mjs widths). Single column below 768 unless the content is a real table.
- Overflow is a Floor failure (`horizontal-overflow`). Use `min-width: 0` on flex and grid children, `minmax(0, 1fr)` tracks, `overflow-wrap: break-word` on long headings.
- Heights: `min-h-dvh` / `100dvh` or `svh`, never `100vh` or `h-screen` (`viewport-height`). Widths: `w-full`, never `100vw` (`full-viewport-width`).
- Mobile: single stack in reading order, with the visual after the actions. Simplify a dense preview (fewer rows and columns) rather than scaling it down. Totals and data must still add up at every width.
- Targets: at least 24 x 24 CSS px everywhere (Floor, `tap-target-min`); 44 x 44 at 390 wide (Reflex, `tap-target-mobile`). Inline text links and controls with a clickable label are exempt.
- Never disable zoom (`zoom-disabled`). Content must reflow at 400% zoom without loss.
- Phones: `env(safe-area-inset-*)` padding on fixed bars, `touch-action: manipulation` on controls, `overscroll-behavior: contain` on drawers and modals.
- Content a phone never gets is a defect: do not hide 40+ words at 390 that 1440 shows.
- Tables: the 1024 width with a sidebar is the usual break. Give the table `min-width: 0` room by collapsing the sidebar to a top bar below about 1200, tightening cell padding, or moving a secondary field to a muted second line in its row. Never hide a requested column; keep dates, amounts and status on one line. At 768 a table that fits stays a table; cards only below 640, with role restore or `<dl>` pairs. No truncated column heads at 390.
