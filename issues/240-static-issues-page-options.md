---
id: "240"
title: "Static issues pages keep the options for open decisions"
short: "Static options"
status: review
owner: marc + claude
depends_on: []
summary: "In the static issues build an open decision shows its options again; the served page keeps hiding the duplicate list."
kind: fix
changelog: none
unverified:
  - "Not looked at in a real browser; checked by reading the generated HTML."
---

## Goal
Marc's commit 402e8b29 ('issues page: remove options list for open decisions') hides the collapsible 'The options' list unless a decision has an answer, because the served page's answer form already shows the options as radio buttons. In the static build (`npm run issues:site`, no `serve` option, so no answer form) an open decision therefore shows no options at all. Marc (2026-11-29): yes, keep them in the static build.

## Acceptance criteria
- In `decisionBlock` (scripts/issues-site.mjs) show the 'The options' list when the decision has an answer OR when the build has no `serve` option (ctx.serve is falsy); the served page keeps hiding it for open decisions (the answer form carries them). Answered decisions are unchanged in both modes.
- A test in the existing issues-site tests (find where the page output is tested) covering the four cases: open or answered, served or static. `npm test` and `npm run issues:check -- --validate` pass; look at both builds (`npm run issues:site` and `npm run issues:serve`) and say what you saw for one open decision. No other file changes. A fresh reviewer re-checks with their own evidence.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's go-ahead and started.
- 2026-11-29 (claude): started in worktree sim-worktrees/240-static-options.
- 2026-11-29 (claude): in `decisionBlock` the options list now shows when `d.answer || !ctx.serve`. Test added in scripts/issues-site.test.mjs ("the options list on a decision": open/answered x static/served, on issue-001.html and decisions.html; the two static-open cases fail without the fix). Real repo, built both ways: the one open decision (sprite tool re-render question) shows 'The options' in the static build with no radios, and in the served build shows no 'The options' but 2 radios. `npm test` (4675 passed), `npm run issues:check -- --validate`, `npm run build` pass. Files: scripts/issues-site.mjs, scripts/issues-site.test.mjs. Side note: an open decision that comes from a doc (source not 'issue') gets no answer form in the served build, and now also no options there, as before this change (it was already hidden); none exists today. Not checked: the pages in a real browser.
