---
paths:
  - "**/*.tsx"
  - "**/*.jsx"
  - "**/*.html"
  - "**/*.css"
---
# Web UI work uses ui-master

- Building, polishing, redesigning, auditing or critiquing web pages and components: load the `ui-master` skill before the first UI edit. Skip it for a one-line fix that changes no visible UI (a typo in logic, an import).
- Exception: when the user names another UI skill, use that skill instead and do not load ui-master for that work.
- Subagents do not inherit skills. When you hand UI edits to a subagent, include: `Read <skill dir>/SKILL.md and run ui-master <command> for: <task>. Read the references it names before you edit.` If the user named another UI skill, give that skill's SKILL.md path instead.
- Codex does not read this rule; see codex/AGENTS-snippet.md in the ui-master repo (https://github.com/networklal/ui-master).
