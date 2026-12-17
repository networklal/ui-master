# Build gates: build, and refine or redesign where they touch these parts

Sources: Unslop (rewritten) and Hallmark (adapted); see the SKILL.md rows in THIRD_PARTY_NOTICES.md. Changed by ui-master 2026-12.

These are the most common misses. Check each one before the verdict. refine and redesign apply the items for the parts they change (forms, tables, controls, nav, totals).

- Request checklist: before the first edit, list every field, column, action, state and mode the request names. The report ticks each one. "Per row" means every row; if one row behaves differently (the current item, a locked record), it keeps the control and labels the difference.
- Scope: in an existing app, add only the screen asked for. No new site header, nav or footer when the app already has a shell, and never a filler footer. A new nav lists only the current screen and items the request names; no invented sections.
- No meta copy on the page: no footer, banner or caption saying the page is a sample, a preview, not connected, or runs in the browser. Stand-ins go in the report. The only on-screen note is a status line after a real action.
- Markup first: every requested row, field and label is in the HTML. Script filters, sorts and totals what is already there, so the content still shows with JS off.
- "Keep the existing tokens" means no existing token value or font variable changes. Identity then comes from composition, copy and the Signature (direction.md section 4).
- One lead: of a group of totals or stats, the one the user acts on is larger or accented; the rest step down. Each total sums one category only, and the user can check it from what is shown: if it depends on a field the list hides (a paid date), show that field or name the basis in the label.
- Not the default layout: a row of equal stat cards or a stack of identical Cards is the template answer. Set totals in the page header or as one ruled strip, group settings by the user's task, and name in the report the two direction.md 4a items you used.
- Phone first screen: at 390 x 844 the main job (the list, table or form) starts above the fold. Totals collapse to a compact strip with the lead figure first.
- Every named state is visible on screen: selected option, active filter, error, empty, loading. A radio or toggle group always shows its current value.
- Forms validate on blur and on submit. A status line claims only what happened; with no backend it says the change is local or not saved. Settings forms open filled with current (sample) values, never empty. Fields in one group share one width. A live preview shows the user's input; an empty required input shows its error, never a silent default.
- Controls: filters, tabs, segmented controls and links that act as buttons are at least 44px tall at every width. At 390 a group of options fits one row (shorter labels or a `<select>`), never a ragged 3+2 wrap.
- Tables: keep `<table>` markup from 768 up. Dates, amounts, IDs and status pills never wrap (`white-space: nowrap`). Never hide a requested column at any width: if the table is squeezed (768 to 1023, or a sidebar at 1024), collapse the sidebar, tighten cell padding, or set a secondary field as a muted second line inside its row. Cells never break into two lines. Phone layouts that restack rows restore `role="table|row|cell"` or use a list with `<dl>` pairs. Column heads are never clipped.
- Phone nav shows every item: wrap it, or use a menu button. A sideways scroller needs a visible edge cue.
- Any transition or animation ships with a `prefers-reduced-motion: reduce` block, even a hover fade.
- Code finish: match the file's indentation and the project's formatter; no inline style that repeats a class; no decorative extras (a two-tone wordmark, double-underlined figures, an oversized number that repeats nearby text). In a fresh Next app, replace the template metadata title and description.
- Look at the 768, 1024 and 390 screenshots yourself before the critic (SKILL.md verification loop step 5); list every hidden column, wrapped cell, clipped label, empty band and muted-text-on-muted-surface pair, and fix them.
