# Content: honesty, copy, imagery, data-viz

Sources: Unslop SKILL.md copy and details passes (CC BY 4.0, Damir Sokolovsky; rewritten). taste-skill references/copy.md and copy-tells.md (Leonxlnx/taste-skill @952435f, MIT, Copyright (c) 2026 Leonxlnx; adapted). Hallmark gates 19, 46a, 70 (MIT, Copyright (c) 2026 Hallmark contributors; adapted). frontend-design writing section (Apache-2.0; restated, changed by ui-master 2026-12). huashu-design image chain (MIT; idea only). See THIRD_PARTY_NOTICES.md.

## 1. Honesty (Floor, judged by you, never by regex)

- Never invent a metric, customer count, logo, testimonial, quote, review score, award, press line, case study or person. Keep the user's; otherwise write `[metric]`-style text or remove the element.
- Mark every assumed fact on its own element: `<span data-assumed="price">$12/mo</span>`. The report lists each one.
- No fake send or save: a form never prints "Sent", "Saved" or "Thanks" with no request behind it. Until it is wired, it says the change stays local or was not sent.
- Links: a primary CTA with `href="#"` is a stand-in and the report says so. A label never promises what is not there ("Watch demo" with no demo becomes "See how it works" pointing at a real section, or goes).
- Proof versus sample data: bracket tokens (`[metric]`) are only for marketing proof (claims, counts, quotes). App rows (sessions, orders, clients, devices) are sample data: fill every visible cell with plausible values, mark the container `data-assumed="sample data"`, and list it in the report. A visible `[city, country]` cell is a broken render, not honesty.
- A total adds one category only (outstanding, or paid); never sum drafts, paid and overdue into one figure.
- Totals and data in mockups reconcile at every width. If mobile drops rows, the total changes or the dropped rows are summarised ("+3 more").
- Contact details: `.example` domains (`hello@shop.example`); no real-format phone numbers; no invented street numbers.
- A redesign keeps product name, features and claims that the user gave. Any claim nobody can verify ("Trusted by thousands of riders", "Fixed 3x faster") is cut, or held until the user confirms it, and goes under "Missing proof".

## 2. Names and placeholders

- No placeholder copy (`placeholder-copy`, Floor): Lorem ipsum, John/Jane Doe, Acme, Northwind, "Your Company".
- Avoid the default cast models reach for (Priya, Marcus, Sarah J., Aisha; Acme, Nimbus, Lumen, Kestrel, Halcyon, Apex, Zenith, Vertex). Mock names fit the product's place and users. Person names in proof come only from the user.
- Sample figures should be believable: uneven, with units (`$1,284.50`, never `123,456` or `[X]`), and each fact appears one time.

## 3. Copy

- A headline states the product's job and its audience in plain words no other product could reuse, drawing only on facts the page already holds.
- Write from the user's side: name things by what users manage, not how the system is built.
- A button label states the outcome ("Book repair", not "Submit"); the same action keeps the same name through the flow ("Publish" then "Published").
- An error message says what went wrong and what to do next, with no apology. Empty states invite the next action.
- Sentence case throughout. Interface text takes no exclamation marks, and headings, labels, buttons and captions take no final period.
- Keep labels brief ("Search" over "Search anything..."). Any delta names its baseline: "+12% vs last month".
- Skip greeting titles ("Welcome back, Dana!"). Title the screen with its context, such as "October 2026".
- No hype words (`slop-words` list in check.md: seamless, supercharge, revolutionize, unlock, elevate, empower, effortless, cutting-edge, game-changer, next-level). Do not tag every feature "AI-powered". No rebuttal cadence ("Not a tool. A platform.").
- Use "New", "PRO" or "Beta" labels only when accurate and useful, set as muted text.
- No template punctuation: middle dots joining meta, an arrow glued to every link, decorative dots before labels.

## 4. Imagery and icons

Image source chain, in order:

1. The user's own images, screenshots or brand files.
2. The real product built in code (the actual screen, a key card, a receipt) with plausible data.
3. A labelled empty slot of the right size and aspect (`<div data-slot="hero-photo" aria-label="Photo: mechanic at the stand, to be supplied">`).

- Never remote placeholders (picsum, Unsplash hotlinks), never image generation, never fetching images at run time. Every stand-in is listed in the report.
- No decorative filler: blobs, orbs, glowing grids, floating 3D shapes, drawn browser chrome or fake OS title bars.
- Icons: one library (lucide in shadcn projects), one size and stroke, coloured by text role. No emoji as icons (`emoji-icon`). Decorative SVG gets `aria-hidden="true"`; meaningful images get real `alt`; decorative `<img>` gets `alt=""`.

## 5. Data-viz

- Match chart to question: line for change over time; bars to compare; one stacked bar or ranked bars for parts of a whole; a progress bar for one target. Exact values go in a table.
- Hierarchy: a single dominant chart; supporting data shrinks and takes another form (list or table).
- One accent per chart for the thing that matters; the rest in neutral steps. Several hues only to separate series, with a legend or direct labels.
- Muted grid, muted labels, `tabular-nums`, units on axes, sentence-case labels. No rainbow bars within one series, no glow, no 3D.
- Colour is never the only signal: pair it with position, label, pattern or icon. Check series in grayscale.
- Stat card content: a label, a figure, and a change with its comparison. Leave out decorative sparklines and icons.
- Accessible charts: a text summary or a data table nearby; SVG charts get a `role="img"` and an `aria-label` that states the takeaway.
