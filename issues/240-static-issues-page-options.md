---
id: "240"
title: "Static issues pages keep the options for open decisions"
short: "Static options"
status: todo
owner: marc + claude
depends_on: []
summary: "In the static issues build an open decision shows its options again; the served page keeps hiding the duplicate list."
kind: fix
changelog: none
needs: [{who: marc, kind: try, why: "See open decisions in both builds: cd ~/Dev/repos/mcordova47/sim-worktrees/240-static-options && npm run issues:site && open ~/Dev/repos/mcordova47/sim-worktrees/240-static-options/dist-issues/decisions.html (static: options listed, no radios); npm run issues:serve (served: radios and answer form, no duplicate list)", since: 2026-11-29}]
---

## Goal
Marc's commit 402e8b29 ('issues page: remove options list for open decisions') hides the collapsible 'The options' list unless a decision has an answer, because the served page's answer form already shows the options as radio buttons. In the static build (`npm run issues:site`, no `serve` option, so no answer form) an open decision therefore shows no options at all. Marc (2026-11-29): yes, keep them in the static build.

## Acceptance criteria
- In `decisionBlock` (scripts/issues-site.mjs) show the 'The options' list when the decision has an answer OR when the build has no `serve` option (ctx.serve is falsy); the served page keeps hiding it for open decisions (the answer form carries them). Answered decisions are unchanged in both modes.
- A test in the existing issues-site tests (find where the page output is tested) covering the four cases: open or answered, served or static. `npm test` and `npm run issues:check -- --validate` pass; look at both builds (`npm run issues:site` and `npm run issues:serve`) and say what you saw for one open decision. No other file changes. A fresh reviewer re-checks with their own evidence.

## Progress log
- 2026-11-29 (planner): filed on main from Marc's go-ahead and started.
