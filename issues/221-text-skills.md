---
id: "221"
title: "Typing, contemplating and art skills"
short: "Text skills"
status: todo
owner: marc + claude
depends_on: ["218", "037"]
summary: "Three text-only skills: typing gets fancier lines, contemplating deeper pages, art more informed comments."
kind: build
changelog: "Typing, contemplating and admiring art now grow small skills that change the lines you see."
---

## Goal
Stage 4 of the skills plan (docs/skills-research.md, issue D; decision d8: typing changes the text only).

## Acceptance criteria
- Three table rows. Typing changes the text only, never the speed or the quality factor (`TypingActivity.quality` feeds points); every line passes the font and width checks (`typing.test.ts` has the pattern, `TYPING.maxLineWidth` 280, at most 6 lines); two versions of each art comment in `art-pieces.ts`; contemplating gets deeper pages (note: `sit` has no dialog, so decide what it counts).
- Follow the text rules of issue 037 where it has landed, otherwise the existing rules in docs/text-review.md; add every new line there. Tests; no gate, no points change. Read docs/skills-research.md first (the relevant sections are named below), the guitar skill code and issue 114. Rules for every skill: it changes texture only (text, a nicer result, a small variant), never points, never a gate; no decay, no grades, no rankings, no 'next level' nags, nothing required. Standard checks pass (`npm test`, `npm run build`, `npm run sprites` leaves git clean, `check:dist`, `npm run issues:check -- --validate`); a fresh reviewer re-checks each criterion with their own evidence; anything not seen in a browser is listed as unverified.

## Progress log
- 2026-11-29 (planner): filed on main from the skills research (issue 217, docs/skills-research.md; all its decisions are answered in issues/217-skills-research.md: the plant skill is BOTANY, the page is its own page on K, a skill shows after its first completion, name plus one plain line, no numbers).
