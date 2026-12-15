# Status of Grok Bot findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| R01-P1 | High | Ways round water searched from scratch per hauler (dominates big games) | Open |
| R01-P2 | Medium | Cached water routes ignore new roads (stale cache), `js/08-roads-paths.js` | Open |
| R01-P3 | Medium | Nearest-free-hauler search walks empty grid squares | Open |
| R01-P4 | Low–medium | Canvas save/restore once per hauler when drawing | Open |
| R01-P5 | Low–medium | Full land recount for settlements during wars | Open |
| R01-P6 | Low | Old per-hauler job logic costly before Radio | Open |
| R01-P7 | Low | Page weight and repo size | Open (deleting anything needs the owner's okay) |

Details: `reviews/2026-12-15-review-01.md`

## Visual ideas (batch 01, `visual-ideas/2026-12-15-visual-01.md`)

| ID | Idea | Status |
|---|---|---|
| V01-1 | Shorten the "Updated to version" notice (quick win) | Proposed, waiting for AJ |
| V01-2 | Keep notices that need an answer from covering open menus on phones (quick win) | Proposed, waiting for AJ |
| V01-3 | Keep country and territory names inside the screen (quick win) | Proposed, waiting for AJ |
| V01-4 | Merge "N killed" labels that land on top of each other (quick win) | Proposed, waiting for AJ |
| V01-5 | Group troop badges that overlap when zoomed out (bigger; also lighter to draw) | Proposed, waiting for AJ |
| V01-6 | Let the desktop CONTROLS panel be folded away (quick win, optional) | Proposed, waiting for AJ |
| V01-7 | Show at most two notices at once on phones | Proposed, waiting for AJ |
