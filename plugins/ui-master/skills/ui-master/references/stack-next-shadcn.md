# Stack: Next.js + Tailwind v4 + shadcn/ui + next-themes + lucide

Sources: shadcn/ui docs "Tailwind v4", "Theming", "Dark mode / Next.js" (shadcn-ui/ui, MIT, Copyright (c) 2023 shadcn; @c666d3c). Unslop (CC BY 4.0, Damir Sokolovsky; rewritten, icon rule). Tailwind CSS and next-themes docs cited for API names only. Magic UI (idea: View Transitions theme toggle, no text). author's earlier unpublished web-design skill (MIT, (c) 2026 networklal; reveal rule adapted). Checked on Next 16.5 + Tailwind 4.3 + shadcn 4.24 (base-nova). Changed by ui-master 2026-12. See THIRD_PARTY_NOTICES.md.

## 0. Detect the stack first

- Next.js version from package.json; App Router if `app/` exists.
- Tailwind v4 if the stylesheet has `@import "tailwindcss"` and `@theme`; v3 if there is a `tailwind.config.*` with `theme.extend`. Do not migrate versions unasked.
- shadcn if `components.json` exists. Read `style`, `aliases.ui` (default `components/ui`), `aliases.utils`, `iconLibrary`, `tailwind.css`, `tailwind.baseColor`.
- Next 16 defaults that touch UI code: Turbopack, and Cache Components on by default (dynamic reads such as `cookies()` outside `<Suspense>` fail the build). Keep theme and toggle code client-side.
- Theme provider: `next-themes` in package.json, and where `ThemeProvider` is mounted.

## 1. Tokens in globals.css

shadcn keeps semantic colour variables in `:root` and `.dark`, written in OKLCH: `--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1..5`, `--sidebar-*`, plus `--radius`. Change values there (see tokens-color.md). Never hard-code colours in components.

## 2. `@theme inline` maps variables to utilities

```css
@import "tailwindcss";
@import "tw-animate-css";
@custom-variant dark (&:is(.dark *));
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --radius-lg: var(--radius);
}
@theme {
  --spacing: 0.25rem;                 /* 4px scale */
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
  --transition-duration-fast: 150ms; /* utility: duration-fast */
}
```

New tokens (spacing roles, durations as `--transition-duration-*`, easings, radius) go in `@theme` so they become utilities. Never redefine `--ease-in` or `--ease-in-out`: shadcn uses them. A new semantic colour gets a variable in `:root` and `.dark` and a `--color-*` line in `@theme inline`.

## 3. Dark mode with next-themes

```tsx
// components/theme-provider.tsx
"use client";
import { ThemeProvider as NextThemesProvider } from "next-themes";
export function ThemeProvider(props: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />;
}

// app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <body>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </ThemeProvider>
  </body>
</html>
```

- Design the dark ramp, do not invert (tokens-color.md section 4). Set `color-scheme` so controls follow: `:root { color-scheme: light; } .dark { color-scheme: dark; }`.
- Render the toggle once; read the theme only after mount (`useTheme` with a mounted guard) to avoid a hydration mismatch.
- Optional View Transitions toggle: wrap `setTheme` in `document.startViewTransition` when it exists; under `prefers-reduced-motion: reduce`, or without the API, switch instantly.

## 4. Icons
lucide-react (shadcn's default, `components.json` `iconLibrary`). Icons: 16 or 18 px, one stroke width, coloured like the text beside them. No emoji as icons. Decorative icons get `aria-hidden="true"`; icon-only buttons get an `aria-label` or `sr-only` text.

## 5. Components

- Read `components.json` `style` and the existing `components/ui/*.tsx` BEFORE writing any trigger, dialog, menu or popover. Copy the usage the files show; do not write from memory.
- Base UI styles (`base-nova` and other `base-*`; imports `@base-ui/react/...`): composition uses the `render` prop. `<DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>`. No `asChild`.
- Radix styles (`new-york`, `default`; never mix the two families; imports `radix-ui` or `@radix-ui/react-*`): composition uses `asChild`. `<DialogTrigger asChild><Button>Open</Button></DialogTrigger>`.
- Use existing project components first, then shadcn primitives (`npx shadcn add` is an owner action: ask, never run it unattended), then new code.
- Known shadcn CLI bug: generated `components/ui` imported `cn` from the unrelated npm package `cn`. Check: `grep -rn "from \"cn\"" components/ui` must be empty; every file imports `cn` from `aliases.utils` (`@/lib/utils`). Fix the import by hand and tell the owner the stray `cn` dependency in package.json can go (owner removes it).
- Extend primitives through variants (`cva`) and tokens, not by forking styles per page. Merge classes with `cn()`.
- Server components by default. Add `"use client"` only where state, effects or browser APIs are needed, as low in the tree as possible.
- Forms: a visible `<Label>` per field (placeholder is never the label), errors tied with `aria-describedby`.

## 6. Motion

shadcn's Tailwind v4 setup uses `tw-animate-css`. Prefer it and CSS transitions (`transition-colors`, `transition-[transform,opacity]`, never `transition-all`). Motion (`motion/react`) or GSAP only for timelines or scroll work, only if the project already has it or the user agrees. Every animation has a `motion-reduce:` or `prefers-reduced-motion` path. Reveals fail open: content is visible without JS; hide it only under a class the script sets, and never wrap the LCP element in a reveal.

## 7. Known clashes in stock tokens
Stock `:root` uses pure white and near-black values. check.mjs exempts token blocks from `pure-black-white`; tint them during build and redesign (Reflex, not Floor). Stock `text-muted-foreground` passes 4.5:1 only on `bg-background` and `bg-card`; on `bg-muted`, `bg-accent`, `bg-secondary` or a tinted surface it can fall to about 4.3:1 (Floor `contrast-low`). There, use `text-foreground` or a pair checked to reach 4.5:1 in light and dark. If the render sweep is unavailable, compute those pairs from the `:root` and `.dark` values in globals.css before relying on the static check, which cannot see the surface behind text.

## 8. Static export for checks

If the project can export (`output: "export"` in `next.config`), `next build` writes `out/`, which check.mjs can sweep with `--root out` and no server. With `next/image`, export needs `images: { unoptimized: true }`. If the app cannot export, use `--url` against a dev server the project already runs on localhost; never start one.

## 9. Vendored primitives

Files in the `aliases.ui` folder (default `components/ui`) are shadcn's own code. check.mjs skips them for Reflex and WARN rules unless `--include-vendor` is set or a file is passed by name. Floor rules still scan them. Never edit a vendored file just to silence a finding; fix the usage, change the variant, or report it.
