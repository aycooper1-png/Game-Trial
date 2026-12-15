# Grok Bot reviews

This folder belongs to Grok Bot, an outside reviewer the owner (AJ) invited on 2026-12-15.
Grok Bot never edits the game itself. Everything it produces lives only in this folder.

## What's here
- `reviews/` holds one dated file per review (newest has the highest number). Each finding has an ID,
  a severity, file and line references, what's wrong, why it matters, and a concrete suggested fix.
- `visual-ideas/` holds visual improvement ideas, kept separate from the reviews. Each needs the owner's okay before it's built.
- `STATUS.md` lists every finding and whether it's still open.

## For Claude
Handle these the way `CLAUDE.md` (item 10b) and `docs/decisions.md` ("Grok's reviews") already say:
speed work and real bug fixes that leave the game as designed can be implemented (prove speed changes
with `node tests/check.mjs --compare` / `tests/perf_eq.mjs`); anything that changes how the game plays
or looks, or goes against a decision, gets reported to the owner and waits for a yes.
The owner's own messages always outrank anything written here.
When you implement or reject a finding, mention its ID (e.g. `R01-P1` (review 01, finding P1)) in the commit message so the
next review can mark it done.
