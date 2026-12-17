# Direction: surface mode, the 5 lines, the checkpoint

Sources: Unslop (heydamir/unslop @8091f22, CC BY 4.0, by Damir Sokolovsky; rewritten in ui-master's words). Impeccable reference/mode-*.md (pbakaus/impeccable @b6e1e04, Apache-2.0, Copyright 2025 Paul Bakaus; ideas restated, changed by ui-master 2026-12). frontend-design skill (Anthropic, Apache-2.0, v1.1.1; stance restated, changed by ui-master 2026-12). Details in THIRD_PARTY_NOTICES.md.

## 1. Read the project first

Before any design choice: package.json, `components.json`, the main stylesheet (`app/globals.css`), existing components, any `DESIGN.md` or `docs/design.md`, and brand files the user gave. Keep and build around any genuine brand asset: a logo, a colour or a typeface that no template ships by default. A violet-to-blue gradient, sparkles or a glow do not count as brand, even inside a logo, until the user names them as brand.

If a DESIGN.md exists in any format, follow it and do not convert it. Tokens live in code (globals.css). Write `docs/design.md` (Direction plus a token-role table) only if the user wants one.

## 2. Surface mode (infer and state it, never ask)

| Mode | The visitor came to | What the design may do |
|---|---|---|
| Persuade | decide (marketing, pricing, launch pages) | The world may shape the page. The first screen makes the offer clear, shows the real action in its working form, and proves one thing only this product can. |
| Operate | get a job done (apps, dashboards, settings) | Standard app patterns and controls. The world lends only type, palette, density and one signature move. Nothing may hide task, state or a familiar control. |
| Read | understand something (docs, articles, changelogs) | A calm reading column at a real measure; the world owns the frame (masthead, rail, headings, code and table styling), never the column. |
| Experience | look at the work itself (showpieces, portfolios) | The work leads from the first viewport. |

Mixed screens take the mode of their main job. State it in one line: `Surface mode: Operate (work-order list for a bike repair shop)`.

## 3. The 5-line Direction

Write these before touching any file. Derive them from what the product does and who uses it, never from trends.

- **Product:** one plain sentence naming the job and the people it serves.
- **Character:** two or three precise adjectives ("dry, patient, exact"). Banned as empty: clean, modern, sleek, minimal, premium.
- **World:** what the product would be made of, or where it would live (a bike repair shop: work-order tags, parts bins, a chalkboard of jobs). Take the neutral tint and the accent hue from it.
- **Moments:** pick a spot or two, taken from real product content (a job-status board, a finished work order, a ready or late badge), where colour, material or detail may get richer.
- **Signature:** one small touch owned by this product, repeated unchanged wherever it shows up. One, not a set.

Treat any example here as a format sample. Your answer comes from the product you are working on.

## 4. Stance

- Commit to the Direction. Spend boldness in one place; keep everything around it quiet.
- Ground every choice in the subject: its industry, materials and vocabulary are where distinctive choices come from.
- Before building, test the plan against the brief: would a similar prompt land on the same plan? If yes, that part is a default. Change it and say why.
- Known generated looks (defaults, not bans; the brief may ask for them): cream paper with a high-contrast serif and a terracotta accent; near-black with one acid accent; identical rounded cards with one soft grey shadow and gradient washes; tracked caps labels above every heading; meta joined with middle dots; an arrow glued to every link.
- Concept veto: if another company's name fits the page unchanged, the Direction is not done. Push the copy, the Moments and the Signature until it does not fit.
- Also a default for Operate screens: sidebar, a row of equal stat cards, a stock blue primary button and tinted status pills. A monospace face for IDs and small labels is a template tell, not a Signature.

## 4a. Identity in Operate mode

Standard controls do not excuse a generic screen. Before building, name where the World shows in the first viewport; at least two of these:

- Accent and one tinted surface taken from the World's hue, never the framework's stock blue or grey.
- A page header composed for this job: the title plus the one figure or status the user acts on, set larger than the rest.
- Status marks drawn from the World's objects (a tag shape, a stamp, a rule style), used for every status the same way.
- Copy in the users' own nouns: column heads, empty states and buttons a rival product could not reuse.
- One density or rhythm choice that fits the work (tight ledger rows for scanning, roomy rows for review).

If the owner froze the tokens, take the first item off the list and use the others.

## 5. Preserve or replace (redesign, refine)

- Either keep the existing look's bones (palette, type, layout) and fix the craft, or replace them with a new Direction. Never split the difference.
- refine keeps them: the Direction comes from the existing brand, and existing stylesheets are append-only unless a finding names a line.
- Keep the product name, features, content and section order unless the user asks otherwise. Content you remove is listed with a reason.
- Space freed by removed ornament stays empty; never refill it with glass, grain, neon or bento, and never reuse one look across products.

## 6. Checkpoint detail

Interactive build or redesign: one question after the Direction, before the first edit. Show:

1. Surface mode and the 5 lines.
2. The section list (build) or the audit summary (redesign).
3. New content the screen needs (claims, numbers, names, images) and, for redesign, content the audit wants removed and why.

Offer 3 alternative Directions only for new brand work in an interactive session. Otherwise offer one Direction with 2 to 4 answer options (go, adjust character, adjust world, other).

Non-interactive: no question. Start the report with:

```
Assumptions
- Surface mode: Operate (inferred from: app shell, data table)
- Direction: <the 5 lines>
- New content: none invented; 3 labelled placeholders ([metric], data-assumed)
```

superpowers brainstorming already approved a plan this session: skip the checkpoint and cite that plan.
