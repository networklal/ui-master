# ui-master

A skill for web front-end UI work (.tsx, .jsx, .html, .css). It has seven commands:

- build: create pages or components
- refine: tighten typography, spacing and layout
- redesign: rework an existing UI
- audit: review accessibility and quality
- critique: review design with screenshots
- motion: add or review UI motion
- check: run static and browser checks on phone and desktop viewports

## Install

One line for both agents (vercel skills CLI, Node 22.20+). It installs to `~/.claude/skills` and `~/.agents/skills`. Drop `-g` for a project install.

    npx skills add networklal/ui-master -a claude-code -a codex -g

## Install for Claude Code

    /plugin marketplace add networklal/ui-master
    /plugin install ui-master@ui-master

Invoke it as `/ui-master:ui-master`, for example `/ui-master:ui-master build a pricing page`. Update with `/plugin marketplace update ui-master`.

### Without plugins

Copy `plugins/ui-master/skills/ui-master` to `~/.claude/skills/ui-master`.

### Optional rule

Copy `rules/web-ui-ui-master.md` to `~/.claude/rules/`. It tells Claude Code to load the skill before the first UI edit.

## Install for Codex

    npx skills add networklal/ui-master -a codex -g

Or clone this repo and copy `plugins/ui-master/skills/ui-master` to `~/.agents/skills/ui-master`. Invoke with `$ui-master`.

### Routing snippet

Paste `codex/AGENTS-snippet.md` into `~/.codex/AGENTS.md` or a repo `AGENTS.md` so Codex reads the skill for web UI requests.

## Prerequisites

- Node 18+ for the check script's static tier; the browser tier needs Playwright 1.65.2, which requires Node >=20; the skills CLI needs Node 22.20+.
- Optional browser tier: `npm i -g playwright@1.65.2` and `npx playwright install chromium`, or set `UI_MASTER_PLAYWRIGHT` to a Playwright folder. Browsers in `~/Library/Caches/ms-playwright` (macOS) are found automatically. Without the browser tier only static checks run.

## Check script

    node "<skill dir>/scripts/check.mjs" <path ...> [--json] [--include-vendor]
    node "<skill dir>/scripts/check.mjs" --self-test

`<skill dir>` is the installed skill folder, for example `~/.claude/skills/ui-master`, or `plugins/ui-master/skills/ui-master` in this repo. `--self-test` needs the optional browser tier; without Playwright and Chromium its render cases fail.

## Telemetry

The skills CLI reports installs of public repos to skills.sh anonymously. Set `DISABLE_TELEMETRY=1` to opt out.

## Licence

MIT, see `LICENSE`. Third-party notices are in `THIRD_PARTY_NOTICES.md`.
