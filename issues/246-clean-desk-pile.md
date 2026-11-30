---
id: "246"
title: "Clean desk: a pile that builds"
short: "Clean desk pile"
status: todo
owner: marc + claude
depends_on: []
summary: "The desk collects a small pile when you journal or open a package; Clean desk clears it and needs one."
kind: build
changelog: "The desk now collects a little pile of papers, and Clean desk clears it."
---

## Goal
Task state audit (issue 227) section 3.3; decision d5 answered: build it, after the garbage pattern exists (the garbage is Marc's learn module 5, so this does not wait on it: it is independent code; follow the same state-variable pattern).

## Acceptance criteria
- A variable `deskPile` from 0 to 2 (start 0); writing in the journal and opening a package each add 1; Clean desk requires 1 or more (`THE DESK IS TIDY`), sets it to 0 and its cooldown goes (`STATE_GATED`); two small props with a `when` on the desk (a paper pile at 1, a larger one at 2; two new palette sprites; the way the mug prop works: `apartment.ts` `MAIN_PROPS`, `when: [{ var: "mug", max: 0 }]`); the pile sits on the desk's left half, clear of `trinket-desk` at x 44, y 1; check it on EVERY alternative desk (`furniture-desk` in decor-data.ts) at 1x and 8x. Clean desk is hidden until you journal or open a package but stays reachable (the Desk Job achievement stays reachable); a pile is only a picture, no penalty, no dead end. Docs and text-review; tests.
- Read docs/task-state-audit.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the task state audit (issue 227).
