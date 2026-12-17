# Slop catalogue: Floor, Reflex and Finish tells

Sources: Hallmark references/gates.md sections 1, 4 and 5 (tier model; judged clauses 6b, 29, 38iii, 47c, 54, 63, 66, 68, 69, 70, 73, 76; F-checks; Nutlope/hallmark @04977e1, MIT, Copyright (c) 2026 Hallmark contributors; adapted). Unslop references/signs.md (heydamir/unslop @8091f22, CC BY 4.0, by Damir Sokolovsky; ideas rewritten in ui-master's words, no text). taste-skill copy-lint idea (Leonxlnx/taste-skill @952435f, MIT). Changed by ui-master 2026-12. See THIRD_PARTY_NOTICES.md.

Tiers (see check.md): Floor is never waived. Reflex is fixed, or waived with a reason tied to this page. Finish is reported, never blocking. WARN is confirmed or dismissed. Column By: S static and B browser are check.mjs rules (definitions in check.md); J is model judgement, never regex. `j-` ids are report labels only: check.mjs does not know them, so a waiver comment cannot name them. A J Reflex you keep gets its reason written in the report.

## Floor

| id | By | Tell | Fix in |
|---|---|---|---|
| `focus-ring-removed`, `zoom-disabled`, `img-no-alt` | S | focus, zoom, alt | a11y.md |
| `tap-target-min`, `contrast-low`, `motion-reduce-ignored` | B | size, contrast, reduced motion | a11y.md |
| `horizontal-overflow` | B | page wider than the viewport | type-layout.md responsive |
| `hidden-after-settle` | B | content still invisible after load and scroll | reveals start visible; motion.md |
| `placeholder-copy` | S | Lorem ipsum, Jane Doe, Acme | content.md section 2 |
| `j-invented-proof` | J | metric, customer count, logo row, testimonial, star score, award or person with no source from the user | content.md section 1 |
| `j-imitation-proof` | J | a code-drawn dashboard or chart whose made-up figures stand as evidence; a sample not marked as one | label as sample, `data-assumed`, or cut |
| `j-fake-send` | J | a form that reports success with no request behind it | content.md section 1 |
| `j-empty-promise` | J | a label offering what is absent ("Watch demo", no demo); primary CTA `href="#"` with no stand-in note | content.md section 1 |
| `j-totals-break` | J | a sum or count that stops adding up at some width | content.md section 1 |
| `j-real-contact` | J | real-looking phone, street or email | `.example` domains; content.md |
| `j-text-covered` | J | a line of text painted under another box, image or text (sticky chrome excepted) | give it its own space |
| `j-broken-image` | J | an `<img>` with no source, or one that fails to load | real file or labelled slot |

## Reflex

| id | By | Tell | Fix in |
|---|---|---|---|
| `gradient-text`, `pure-black-white`, `literal-color` | S | colour outside the token layer | tokens-color.md |
| `arbitrary-spacing` | S | off-scale one-off spacing | type-layout.md spacing |
| `tracked-caps-label` | S | small uppercase with wide tracking | type-layout.md type |
| `emoji-icon` | S | emoji doing an icon's job | content.md section 4 |
| `slop-words` | S | hype vocabulary | content.md section 3 |
| `viewport-height`, `full-viewport-width` | S | `100vh`, `w-screen` | `dvh`/`svh`, container width |
| `transition-all`, `layout-property-animation`, `motion-no-reduce` | S | catch-all or layout-moving motion, no reduce path | motion.md |
| `tap-target-mobile`, `sparse-section`, `dark-unstyled`, `page-error` | B | small phone target, empty band, dead dark theme, runtime error | check.md render rules |
| `j-hue-gradient` | J | page grounds, cards, buttons or the selected nav entry filled with a hue-to-hue gradient (violet to blue is typical) | tokens-color.md gradients |
| `j-glow-wash` | J | coloured glow or shadow, radial colour wash, blurred blob behind content | use lightness steps and hairlines for depth |
| `j-glass-card` | J | frosted card with a bright inner edge and a tinted shadow | plain raised surface plus hairline |
| `j-tint-soup` | J | many near-equal tints of one hue used as text colours | three text roles, tokens-color.md |
| `j-accent-everywhere` | J | the accent on most elements, so none leads | tokens-color.md accent budget |
| `j-heavy-heading` | J | headings at 800 or 900 | type-layout.md weights |
| `j-accented-word` | J | a single heading word in accent colour, bold or highlight band | type-layout.md type |
| `j-icon-drift` | J | icons in mixed sizes, colours or libraries; icons off their column | stack-next-shadcn.md icons |
| `j-sparkle-ai` | J | a sparkle glyph marking anything AI | drop it, or an icon that explains |
| `j-greeting-title` | J | "Welcome back" style screen titles | content.md section 3 |
| `j-eyebrow` | J | small line above a heading that carries no fact, place or id; delete it and nothing is lost | fold a real label into the heading |
| `j-generic-headline` | J | a headline that still fits after swapping in a rival's name | content.md section 3 |
| `j-badge-noise` | J | "Introducing" pill over the headline; PRO, New, Beta badges with emoji | cut, or one muted text label |
| `j-echo` | J | the same fact repeated in hero, cards, FAQ and footer | say it once where it works |
| `j-decor-text` | J | rotated labels, scroll cues, version pills, city or weather strips | keep facts, drop decoration |
| `j-centred-stack` | J | badge, headline, subline, buttons and picture stacked on one centre line | direction.md; asymmetric split or product view |
| `j-cta-pileup` | J | three or more actions, or chips and avatars under the buttons | a single primary, at most one secondary |
| `j-twin-cards` | J | a row of same-size cards with the same inner layout | vary widths; one lead item |
| `j-stat-garnish`, `j-rainbow-chart` | J | sparklines or icons on stat cards; many hues in one series | content.md section 5 |
| `j-pill-everything` | J | full pill radius on search, cards and buttons alike | type-layout.md radius |
| `j-decor-filler` | J | orbs, blobs, glowing grids, 3D shapes, robots, brains | content.md section 4 |
| `j-wireframe-set` | J | a row of empty frames standing in for promised material | set it in type; one or two labelled slots |
| `j-motion-noise` | J | parallax, floating loops, cards flying in from all sides, springy overshoot | motion.md |
| `j-meta-copy` | J | on-page text about the page itself ("sample invoices", "this preview is not connected", "runs in your browser") | cut; stand-ins go in the report |
| `j-split-wordmark` | J | a wordmark split into two colours or weights, or figures with decorative double underlines | one style; identity from the Signature |
| `j-template-look` | J | the page fits another product unchanged | concept veto, critique.md section 3 |

WARNs to confirm or dismiss: `pulse-not-loading`, `hover-scale-card`, `card-in-card`, `click-div`, `content-dropped`, `contrast-unknown`, `hover-reveal`, `file-too-large`.

## Finish (all J, never blocking)

| id | Tell |
|---|---|
| `j-straight-quotes`, `j-dot-ellipsis` | straight quotes or `...` in prose (type-layout.md) |
| `j-loose-figures` | display figures without `tabular-nums` |
| `j-twin-primaries` | two filled buttons side by side, or two primary button recipes |
| `j-icon-coin` | an icon sitting in a coloured circle |
| `j-unthemed-chrome` | committed palette but no `::selection`, `caret-color` or `scrollbar-color` |
| `j-orphan-item` | one item alone on a grid's last row under a full row |
| `j-widow` | a one-word last line in a paragraph or heading at 390 |
| `j-radius-math` | inner radius not outer minus padding (type-layout.md) |
| `j-shadow-hairline` | a hairline border under a wide soft shadow on one surface |
