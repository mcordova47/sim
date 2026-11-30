---
id: "245"
title: "Charge your phone follows the battery"
short: "Charge phone follows battery"
status: todo
owner: marc + claude
depends_on: []
summary: "Charge your phone is offered when the battery is low instead of on a timer; the cooldown goes."
kind: build
changelog: "Charging your phone is now offered when the battery is low, not on a timer."
---

## Goal
Task state audit (issue 227) section 3.2; decision d4 answered: gate it at 80 or less.

## Acceptance criteria
- `charge-phone` requires the `battery` variable at most 80 (`BATTERY.chargeBelow: 80` in config.ts, one constant) with a plain reason (PHONE IS CHARGED) and `STATE_GATED` so its 60 second cooldown goes; a fresh game still offers it at once (battery starts at 40); no new art; the ribbon already shows the level. Update docs/tasks.md and docs/state.md where they describe the cooldown, add the reason to docs/text-review.md, tests (offered at 80 and below, refused above, no dead end, the cooldown no longer applies).
- Read docs/task-state-audit.md first. Tests as the note lists; look at anything you draw or change in the dev server at 1x and 8x and say what you saw; standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; quiet collecting (no penalty, no dead end, nothing required); unverified items listed.

## Progress log
- 2026-11-29 (planner): filed on main from the task state audit (issue 227).
