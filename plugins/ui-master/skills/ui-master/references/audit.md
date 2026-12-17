# Audit, refine, redesign: procedures and report

Sources: Unslop SKILL.md triage and pass order (heydamir/unslop @8091f22, CC BY 4.0, by Damir Sokolovsky; rewritten in ui-master's words). Hallmark references/redesign.md, record-before and kept-after, the four-line read, dropped-with-reason (Nutlope/hallmark @04977e1, MIT, Copyright (c) 2026 Hallmark contributors; adapted). Impeccable reference/audit.md (pbakaus/impeccable @b6e1e04, Apache-2.0, Copyright 2025 Paul Bakaus; systemic patterns, positive findings, verify before reporting; ideas restated, changed by ui-master 2026-12). See THIRD_PARTY_NOTICES.md.

`CHECK` below means `node "<skill dir>/scripts/check.mjs"`. Flags, exit codes and waivers: check.md. Tells: slop-catalogue.md. Baseline: a11y.md. Critic: critique.md.

## 1. Triage: heavy, light or none

Walk slop-catalogue.md over the screenshots and the code. Group the Reflex tells you confirm: colour, type, icons, copy, layout, motion.

| Verdict | When | Next command |
|---|---|---|
| heavy | confirmed tells in 3 or more groups, or the concept veto holds (critique.md section 3) | redesign |
| light | tells in 1 or 2 groups, and the look has bones worth keeping | refine |
| none | no Reflex tell after WARNs are settled | none: say so, offer at most 3 small suggestions, each with its exact value, applied only if the user says yes |

- Any Floor finding makes the verdict at least light. Floor is fixed at every slop level.
- A screen that works is left alone. Being different is not a reason to edit.

## 2. audit (report only, no file changes)

1. Change nothing in the project: no edit, format, rename, new file or `.gitignore` line. Point `--out` outside the project (the session scratchpad or the OS temp folder), because the default `--out` is inside it. Never pass `--record` in an audit.
2. Run `CHECK <paths> --render --root <dir|file> --out <outside dir> --json` (`--url` only for a server the project already runs). No renderable target: run static only and say so.
3. Look at the screenshots before reading the findings, so the script does not write the verdict. Then write the read in four lines: what the screen is for; what works and stays (at least one thing); what reads as generated; what is broken.
4. Walk the judgement tells in slop-catalogue.md and the manual checks in a11y.md: what the script cannot see.
5. Verify each script finding in context. Confirm or dismiss every WARN with one line why; name false positives.
6. Triage (section 1), then write the report (section 5) and stop. A later request for fixes becomes refine.

## 3. refine

1. Run `CHECK <paths> --render --root <dir|file> --json`. Look at `390-light-1` and `1440-light-1`, run the a11y.md manual pass, then list the findings plus the catalogue walk.
2. Plan one fix per finding. The Direction is the existing brand: keep its palette, type and layout. Fix at the token or shared component first (tokens-color.md section 1).
3. Checkpoint (SKILL.md): the finding list and the fix plan. Non-interactive: an Assumptions block.
4. Apply only the listed fixes. Existing stylesheets are append-only unless a finding names a line.
5. Verification loop (SKILL.md). Larger ideas go in the report under Suggestions, never into the diff.

## 4. redesign

Input is the screen's files or a saved HTML file. Only a screenshot: first rebuild it as a single static HTML page, treat that file as the original, and state that in the report.

1. Record before any edit: `CHECK <paths> --render --root <target> --record "<project>/.ui-master/before.json" --json`. The record path must end in `.json` and sit outside the skill folder. Keep this JSON summary as the Before counts.
2. Audit: section 2 steps 3 to 5 (this run may write to the project's `.ui-master/`).
3. Direction (direction.md). Keep the old bones or replace them; never half of each.
4. Checkpoint: audit summary, Direction, and every item the audit wants removed (invented proof, content.md section 1) with the reason.
5. Fix in passes, complete one pass on every part of the screen, then begin the next: (1) spacing, (2) colour, (3) icons, (4) copy, (5) type, (6) layout, (7) details, (8) visuals, (9) motion. Rhythm goes first because it changes how the rest reads; copy precedes type and layout because text length sets size and position; imagery and animation go in at the end, on a screen that already holds together.
6. Keep the product name, features, section order and the wiring: every link target, form field, handler, `id`, `name`, `key` and `data-testid` a script or test reads. Add no feature, claim or data. A removed ornament is not swapped for a fresh trend (glass, grain, bento).
7. Kept check: `CHECK <same paths> --render --root <target> --kept "<project>/.ui-master/before.json" --json`. Content moved into new files: add those files to the paths. `content-dropped` is a WARN, so exit 0 does not prove nothing was lost: read every one. Restore each item, or list it under Removed content with a reason tied to this page (`"Used by 10,000 teams": no source, cut as invented proof`).
8. Verification loop (SKILL.md), then the fresh-context critic (critique.md sections 1 and 2).

## 5. Report

Use the order in SKILL.md "Report format". Additions for these commands:

- Header: target, surface mode, check command line, exit code, JSON and screenshot paths.
- The four-line read (audit, redesign).
- Findings, worst first, one per line: `file:line - severity - problem - fix - <rule id or reference section>`, or `- my judgment` when uncited. Render findings use `(rendered) <width>-<scheme>` in place of `file:line`.
  - Critical: any Floor finding, any a11y failure (a11y.md). Major: an unwaived Reflex, a visible defect. Minor: Finish tells.
- Patterns: a tell in 3 or more places is one finding that names the token or shared component to fix.
- What works: at least one thing to keep.
- WARNs: each confirmed or dismissed, with the reason.
- audit ends with `Triage: <heavy|light|none> -> <redesign|refine|none>` above the verdict line.
- refine: each finding with its fix and `file:line`; then Suggestions.
- redesign: a Before/After block with Floor and Reflex counts from the two JSON summaries, kept counts per kind (headings, labels, numbers, sections), per-pass changes, and Removed content with reasons.

## 6. Verdict line

- Quote the `summary` of the last check.mjs JSON. Never count findings by hand.
- `VERIFIED: check.mjs exit 0 (static + render), N waivers` only if the last run exits 0, render status is ok, and no judged Floor problem (invented proof, a11y.md manual Floor) is open.
- Otherwise `UNVERIFIED: <reasons>`, all of them: `2 Floor findings left after 3 rounds: contrast-low, tap-target-min`; `render unavailable: <render.reason>` (exit 2); `invented proof left: <what>`.
- audit fixes nothing, so an audit with any Floor finding ends UNVERIFIED and lists the ids. Floor must reach 0 in refine and redesign, or the verdict is UNVERIFIED with the reasons.
