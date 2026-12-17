# check.mjs: run it, read it, waive a Reflex

Tiers and waiver rule adapted from Hallmark and taste-skill (copy-lint) gates.md sections 1-2 (MIT, (c) 2026 Hallmark contributors), changed by ui-master 2026-12. Each rule takes its idea from Hallmark, taste-skill, Unslop, Vercel guidelines, XIAS, WCAG, Apple HIG, ui-ux-pro-max, huashu-design or ui-master (see THIRD_PARTY_NOTICES.md). This file documents what `scripts/check.mjs` does: the static tier and the render tier. Static-only runs end `UNVERIFIED: render unavailable`; a render run that completes says so and can be VERIFIED.

## Command line
```
node "<skill dir>/scripts/check.mjs" <path ...> [--json] [--include-vendor]
     [--render --root <dir|file> | --url <url>] [--out <dir>] [--widths ..] [--schemes ..] [--dark-class <c>] [--playwright <dir>]
     [--record <file> | --kept <file>] [--self-test]
```

Render flags: `--render` (needs `--root` or `--url`, else exit 2 `render-needs-root-or-url`); `--root <dir|file.html>` serves that folder with no server and no port (below); `--widths` default `390,768,1024,1440`, height 900; `--schemes` default `light,dark`; `--dark-class` (default `dark`, also set on `<html>` in the dark pass); `--playwright <dir>`; `--out <dir>`. Any other `--flag`, or a value flag with no value, exits 2 (`bad-arguments`).
- `<path ...>` files or folders; required unless `--self-test` (none: exit 2 `no-paths`). Extensions `.html .css .jsx .tsx .vue .svelte .astro`. A walked folder skips `node_modules .next out dist build coverage graphify-out .turbo .vercel .ui-master storybook-static`, dot folders, and plain directory names (no glob characters) in the target root `.gitignore`; a file named on the command line is always read. Files over 1 MB are not scanned: WARN `file-too-large`.
- `--json` JSON report to stdout, human summary to stderr. Without it the summary goes to stdout.
- `--include-vendor` lints the `aliases.ui` folder from `components.json` (default `components/ui`) for Reflex and WARN too.
- `--record <file>` writes a content inventory (headings, labels, numbers, section ids) of the linted files. `--kept <file>` compares against one and emits WARN `content-dropped`.  Unwritable or unreadable file: exit 2 (`record-failed`, `kept-unreadable`). `--record` is the one user-chosen write outside `--out`; it must be a `.json` path outside the skill folder, else exit 2 (`record-refused`).
- `--self-test` runs every fixture plus the exit-2 cases; prints `self-test: N passed, M failed`; exits 1 on any failure.
- `--url` only checks the origin: `http(s)://localhost`, `127.0.0.1`, `[::1]` (any port) or `file://` with an empty host pass; anything else (including `file://host/...`, a UNC/SMB leak) exits 2 (`remote-url-refused`). With `--root` the page is served from disk through Playwright `context.route` on the synthetic origin `https://ui-master.invalid/` (secure context, no socket; any request outside it is aborted and counted in `blocked_requests`, which counts distinct blocked URLs across all passes, not requests x passes; redirects and worker sockets die at a dead proxy instead and are not counted). `.html` and `index.html` map; `..`, encoded or backslash traversal, drive paths, NUL and junction escapes return 404. `file://` via `--url` renders with a WARN (modules, `fetch` and fonts may fail).
- `--out` default `<project root>/.ui-master/check/` (nearest ancestor of `--root`, else of the first path, with `package.json` or `.git`); never inside the skill folder. Add `.ui-master/` to `.gitignore` only with the owner's agreement.
- Playwright: `--playwright`, then `UI_MASTER_PLAYWRIGHT`, then installed copies (incl. next to `node`); version and path land in `render.playwright`, `render.playwright_path`. None usable: exit 2 `playwright-unavailable`, static findings intact, `UNVERIFIED: render did not run`.

## Exit codes (as implemented)
| Code | Meaning |
|---|---|
| 0 | Ran (static, or static plus render), no Floor and no unwaived Reflex finding. WARN and waived do not count. |
| 1 | Ran, at least one Floor or unwaived Reflex finding (static or any render pass). |
| 2 | Bad arguments, no paths, path missing, no lintable files, `--record`/`--kept` file error, `--render` without a target (`render-needs-root-or-url`), Playwright or Chromium missing (`playwright-unavailable`), browser launch or page load failed, or a refused `--url`. Static findings still print. |

A static-only run (no `--render`) exits 0/1 from findings alone; the UNVERIFIED line still prints. A requested render that cannot run exits 2 even with static Floor findings. Exit 2 is UNVERIFIED, never a pass. Precedence 2 over 1 over 0.

## Rules
F Floor, R Reflex, W WARN. Static rules:

| id | T | Fires on (as built) |
|---|---|---|
| `focus-ring-removed` | F | `outline: none/0`, `outline-none`/`outline-0` without a `focus-visible` replacement; exempt: `data-slot` dialog/sheet/alert-dialog/popover/drawer `-content`/`-popup` |
| `zoom-disabled` | F | `user-scalable=no`, `maximum-scale=1`, `userScalable: false` |
| `img-no-alt` | F | `<img>`/`<Image>` without `alt` (`alt=""` ok; `{...spread}` skipped) |
| `placeholder-copy` | F | Lorem ipsum, John/Jane Doe, Acme, Northwind, "Your Company" in visible copy |
| `motion-no-reduce` | R | keyframes, `animation`, transform transition, `animate-*` with no reduced-motion path in the file or a global reset (spin, pulse exempt) |
| `gradient-text` | R | `background-clip: text` + gradient; `bg-clip-text text-transparent` + gradient utility |
| `pure-black-white` | R | `#000`, `#fff`, `oklch(0 0 0)`, `oklch(1 0 0)`; `black`/`white` only in colour properties and `bg-`/`text-` utilities |
| `literal-color` | R | hex, `rgb()`, `hsl()`, `oklch()` etc. literals (svg `fill`/`stroke` skipped) |
| `arbitrary-spacing` | R | `p-[37px]`-style utilities; raw CSS only when a `--space`/`--spacing` variable exists. Only px values not a multiple of 4 fire |
| `transition-all` | R | `transition: all`, `transition-all` |
| `layout-property-animation` | R | transition or keyframes on width, height, top, left, margin, padding |
| `viewport-height` | R | `100vh`, `h-screen`, `min-h-screen`, `max-h-screen` |
| `full-viewport-width` | R | `width: 100vw`, `w-screen`, `w-[100vw]` |
| `slop-words` | R | see list below |
| `emoji-icon` | R | `Emoji_Presentation` emoji inside h1-h6, button, li, a, Button, Link, or alone in a `div/span/i/p` whose class contains `icon` |
| `tracked-caps-label` | R | Tailwind: `uppercase` + `tracking-wide/wider/widest`, font size ignored. CSS: uppercase + letter-spacing over 0.05em and font-size 15px or less, or no font-size |
| `pulse-not-loading` | W | `animate-pulse` not near skeleton/loading/aria-busy/spinner |
| `hover-scale-card` | W | `hover:scale-*` on card-like elements |
| `card-in-card` | W | `<Card>` in `<Card>`; `.card .card` |
| `click-div` | W | `<div>`/`<span>` with a click handler unless BOTH `role` and `tabIndex` are present |
| `content-dropped` | W | with `--kept`: heading, label, number or section id gone |
| `file-too-large` | W | file over 1 MB, skipped unscanned |

Render (B) rules, run in every pass; each finding carries worst value, threshold, count and up to 5 examples:

`horizontal-overflow` F page wider than viewport. `hidden-after-settle` F still hidden (opacity/visibility) after the 1.5 s settle. `tap-target-min` F target under 24 px (WCAG 2.5.8). `contrast-low` F text under 4.5:1 (3:1 at 24 px, or 18.66 px bold). `motion-reduce-ignored` F animation or hidden content in the reduced-motion pass. `tap-target-mobile` R 390 px target under 44 px. `sparse-section` R 1440 px section under 50% covered or with a 160 px+ empty band. `dark-unstyled` R body background and text identical in light and dark. `page-error` R uncaught error or failed same-origin request (once per sweep). `contrast-unknown` W text over gradient or image, ratio not computed.

Passes: each width x scheme, plus one 390 reduced-motion pass. Screenshots are full-page slices (900 px each, max 6) in `--out`: `<width>-<scheme>-<n>.png`, and `390-reduce-1.png`. JSON `render` lists them per pass.

**Slop words** (case-insensitive, whole word, hyphen-bounded): seamless, seamlessly; supercharge, supercharges, supercharged, supercharging; revolutionize/revolutionise, -s, -d, revolutionizing; unlock, unlocks, unlocked, unlocking; elevate, elevates, elevated, elevating; empower, empowers, empowered, empowering; effortless, effortlessly; cutting-edge; game-changer; next-level. Copy rules read text nodes, plus multi-word string literals in `.tsx`/`.jsx` (not on lines with `className`, `placeholder`, `cn(`, `cva(`, `clsx(`, imports). They skip `.css`, `*.test.*`, `*.spec.*`, `*.stories.*`, `__tests__/`. Comments are stripped before linting. Token blocks (`:root`, `.dark`, `[data-theme]`, `@theme`, `@layer base`) are exempt from colour rules in non-JSX files. Reflex and WARN skip `aliases.ui` unless `--include-vendor` or the file is named; Floor always scans it.
## Waivers (Reflex only)
A comment on the same line or the line above the finding:

```
/* ui-master: waive gradient-text -- the logo wordmark is a single-hue ramp from the brand file */
```

Syntax `ui-master: waive <id> -- <reason>`; a trailing `*/`, `}`, `-->` is trimmed. Accepted only if the id is Reflex, the reason is 24+ characters and not reused on another waiver (across the run). Otherwise printed `WAIVER REJECTED` with a note (`unknown rule id`, `only Reflex rules can be waived`, `reason under 24 characters`, `reason reused on another waiver`) and the finding still counts.

## Reading the output
- Line per finding: `GRADE file:line  id  excerpt`; last lines `files N, floor, reflex, warn, waived, exit` and the UNVERIFIED line.
- JSON: `summary {floor, reflex, warn, waived}`, `exit`, `static.findings[]`, `waivers[]` (`accepted`, `note`), `render {status, reason, playwright, playwright_path, blocked_requests, out, passes[{width, scheme, reducedMotion, findings, screenshots}]}`, `error`.
- Explain each Floor finding in plain words; confirm or dismiss each WARN.

## Current behaviour
- `scripts/fixtures/shadcn-stock/` must exit 0. With --include-vendor, stock shadcn reports transition-all and motion-no-reduce (genuine Reflex); the self-test runs it with vendor skipped. A create-next-app starter page.tsx reports pure-black-white x4 and literal-color x3: true positives; list them in the build report.
- focus-ring-removed: exempt only when the element's `data-slot` is a dialog/sheet/alert-dialog/popover/drawer content or popup slot (focus is set programmatically).
- pure-black-white: `bg-black/10`, `text-white/80` (any opacity suffix) does not fire. A translucent scrim is not a pure surface.
- The walk skips graphify-out, .turbo, .vercel, .ui-master, storybook-static and plain directory names from the root .gitignore. Files over 1 MB give WARN `file-too-large` and are not scanned.
- emoji-icon: also fires on an emoji alone in an icon-classed `div/span/i/p`.
- sparse-section: measured inside the section content box (padding excluded); a descendant with a background colour or image or a border counts as content.
- Tap targets: off-page elements (such as a skip link at a negative top) are not targets. `[role=checkbox|switch|radio]` with a visible label (hidden sibling `<input>` labelled by `<label for>`, or `aria-labelledby` a `<label>`) is exempt.
- dark-unstyled: when body and html are transparent, the theme is taken from the first painted ancestor of the viewport centre element.
- Security: `--root` applies CSP `connect-src 'self'`, blocks `routeWebSocket` and uses a dead proxy; `--url file://` continues only host-less non-UNC `file:` URLs; `file:////` and `file://///` are refused.
