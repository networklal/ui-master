# Motion: decision ladder, tokens, reduced motion, libraries

Sources: Emil Kowalski skills (emilkowalski/skills, MIT, Copyright (c) 2026 Emil Kowalski; frequency-first ladder, interruptible transitions; ideas restated). Hallmark craft.md section 5 and microinteractions.md (Nutlope/hallmark @04977e1, MIT, Copyright (c) 2026 Hallmark contributors; durations, exit ratio, loop and focus-ring rules adapted). Impeccable reference/animate.md (pbakaus/impeccable @b6e1e04, Apache-2.0, Copyright 2025 Paul Bakaus; timing bands, hover-child rule and reduced-motion stance adapted, changed by ui-master 2026-12). Unslop (CC BY 4.0, Damir Sokolovsky; easing value kept as data). taste-skill references/motion.md (Leonxlnx/taste-skill @952435f, MIT, Copyright (c) 2026 Leonxlnx; one-line purpose per motion). Motion (motiondivision, MIT) and GSAP skills: API names only. See THIRD_PARTY_NOTICES.md.

Stack wiring (tw-animate-css import, `@theme` tokens, fail-open reveals) is in stack-next-shadcn.md sections 2 and 6. Rule ids are in check.md.

## 1. Decision ladder

First ask how often a user sees it:

- Many times an hour (typing, keyboard shortcuts, command palette, list selection, tab switch): no motion, or a colour change only.
- A few times a session (menus, dialogs, sheets, toasts, toggles, accordions): a short transition, nothing more.
- Rarely (first load of a Persuade page, onboarding, a completed task): one authored moment may be earned.

Then ask what is lost if it were instant. Nothing: cut it. The report gives each kept motion a one-line purpose. Motion already present (stock shadcn dialog): retime it to section 2 and add the section 4 reduce path; not a new authored moment, no checkpoint.

Climb only as far as needed:

0. **No motion.** The default for anything frequent.
1. **CSS transition** on a state change: `transition-colors`, `transition-opacity`, `transition-[transform,opacity]`. Transitions retarget when interrupted, so use them for anything a user can toggle quickly.
2. **CSS keyframes** for enter and exit: tw-animate-css classes on shadcn primitives (`data-[state=open]:animate-in fade-in-0 zoom-in-95`, `data-[state=closed]:animate-out`), or a project `@keyframes`.
3. **A library** (Motion, GSAP) only for timelines, shared layout, gestures or scroll-linked work that CSS cannot express, and only per section 5.

## 2. Tokens

Define once in `@theme` (Tailwind v4) or `:root`; components use the tokens, never raw numbers.

```css
@theme {
  --transition-duration-instant: 120ms;  /* press, tick, colour feedback */
  --transition-duration-fast: 150ms;     /* hover, tooltip, menu, toggle */
  --transition-duration-base: 260ms;     /* dialog, sheet, accordion, toast */
  --transition-duration-slow: 600ms;     /* the one authored moment, once */
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1); /* arrivals */
  --ease-exit: cubic-bezier(0.55, 0, 1, 0.45);     /* exits */
  --ease-move: cubic-bezier(0.65, 0, 0.35, 1); /* moving between two on-screen places */
}
```

- Arrivals use `--ease-out-quint`. Exits run at 60 to 75% of the entrance time with `--ease-exit`.
- `linear` only for progress bars and loops. No bounce, spring or overshoot on UI state unless the Direction names it.
- Stagger: 30 to 50 ms per item, 8 items at most, under 500 ms in total, once.
- Over 300 ms on a frequent action reads as lag.

## 3. Rules

- Limit animation to `transform` and `opacity`, with colour changes allowed for state. Layout properties and `transition-all` are Reflex (`layout-property-animation`, `transition-all`).
- One authored motion moment per screen. Everything else is quiet feedback.
- Hover moves only for a fine pointer: `@media (hover: hover) and (pointer: fine)`. Keep the hovered element still and move a child, so the target does not slide away from the pointer. Never move a neighbour.
- Focus rings never animate. Tooltips: no delay on focus.
- Loops: only loaders, or one ambient loop the Direction names. A loop that runs past 5 s gets a visible pause control. Every loop stops when off-screen.
- No parallax on text, no scroll-jacking, no smooth-scroll library, no stock fade-up on every section.
- `will-change` only while the element animates.

## 4. Reduced motion (must pass check.mjs)

`motion-no-reduce` (Reflex, static) passes when the file has a `prefers-reduced-motion` query or a `motion-reduce:` / `motion-safe:` class, or when the project stylesheet (`app/globals.css`, `src/app/globals.css`, `styles/globals.css`, `src/index.css` and similar) holds a reduce media query. `motion-reduce-ignored` (Floor, render pass at 390) fails on any infinite animation still running, or any content still hidden.

Add this once to the project stylesheet unless an equivalent exists:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    --tw-enter-scale: 1 !important; --tw-exit-scale: 1 !important; --tw-enter-rotate: 0 !important; --tw-exit-rotate: 0 !important;
    --tw-enter-translate-x: 0 !important; --tw-enter-translate-y: 0 !important; --tw-exit-translate-x: 0 !important; --tw-exit-translate-y: 0 !important;
  }
}
```

- Put a hidden start state in the keyframes `from`, never in a class (`opacity-0`). With `motion-reduce:animate-none` a class-hidden element stays hidden and fails.
- JS reveals: under reduce, add the visible class at once, or never hide.
- Spinners: render checks do not exempt `animate-spin`. Add `motion-reduce:animate-none` and keep a text or `aria-label` "Loading".
- Reduced means less movement, not no feedback: keep opacity and colour changes that confirm an action.
- Motion: `<MotionConfig reducedMotion="user">` at the app root, or `useReducedMotion()`. GSAP: `gsap.matchMedia()` with a reduce branch.

## 5. Libraries

- shadcn projects already have tw-animate-css: use it first.
- Use Motion (`motion/react`) or GSAP only when it is already in package.json. GSAP in React: `useGSAP` scoping; defer API detail to the GSAP skills.
- Adding any animation library is a checkpoint (see the checkpoint rule in SKILL.md). Interactive: ask once with options (CSS version, add the library, skip the effect). Not interactive: never add it; ship the CSS version and record that under Assumptions.
- Never a CDN script, never a second library beside an existing one, never a library for one effect.

## 6. Verify and report

- Measure timing from the built CSS or `check.mjs --root`; never start a server or open a port. Run check.mjs static, then `--render`; read the `reducedMotion: true` pass and look at `390-reduce-1.png`. Done means no `motion-no-reduce`, `motion-reduce-ignored`, `layout-property-animation` or `transition-all` finding (or an accepted waiver for the Reflex ones).
- Motion reviews report one Before / After / Why row per finding; format in critique.md section 5.
