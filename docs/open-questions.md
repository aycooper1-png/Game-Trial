# Questions waiting for the owner

Part of the notes (start at `CLAUDE.md`). Questions the owner hasn't answered yet, in one place, so they are easy to
answer and nothing waits on them unseen. **When the owner answers one, record the decision in `docs/decisions.md`
(and the digest in `CLAUDE.md`, section 4 when it is a standing rule) and take it off this list.** When you ask the
owner something that stays unanswered at the end of a round, add it here.

## The controls review (asked 2026-12-10)
The answers so far are in `docs/decisions.md`, "The controls review". Before building it, two points are open:
- **Map and Home:** asked "remove both? Home is handy … I could keep it as a small ⌂ beside Next domain"; the owner
  answered "nah", which could mean either; ask again.
- **Idea 35 (trade never works against diplomacy):** the owner asked "what was that again?". The proposal: an embargo
  pauses that nation's standing deals and Sell what won't fit skips it (lifting it restarts them); war ends them (as now);
  an embargo on you or a nation at −40 or worse pauses theirs; new deals with an embargoed nation can't be made; each
  paused deal says why. Explained to the owner on 2026-12-10; waiting for a yes.

## The next big projects (asked 2026-12-01)

The owner chose the next projects: (1) the technologies (the yellow ones on the tech tree), (2) the aliens in the game,
(3) the orbital docking station, (4) reachable galaxy worlds. **13 questions** about them were asked in the conversation
on 2026-12-01; their wording was not saved in the notes. The tech tree page holds a written set of **9 questions**,
which the notes describe as the questions "rewritten" when the technology pictures were made. They are copied here from
the page (`techs.html`, section "Questions to settle here", written by hand there; `tools/render-techs.mjs` keeps
that section as it is), each with the AI's suggestion:

1. **The survival technologies:** are they right for each kind of world, and are the tiers (where each sits in the
   tree) sensible? *Suggestion: keep them as they are.*
2. ~~**Water as a resource**, only off your home world?~~ **Answered 2026-12-07** and built in v97 (where there is no liquid water: see decisions, "Water, rocket fuel…").
3. **Alien technologies:** is the way you get each one right (trade, gift, alliance, wreckage)? Should a few become
   researchable after long contact with that people? *Suggestion: yes for the peoples, never for the monsters.*
4. **Caged black holes:** never for the player, or a final reward? *Suggestion: a final reward from the Arbiters only.*
5. **Light-sail probes and pulsar navigation:** keep them? (Probes reveal a system before you go; pulsar navigation
   makes starship jumps five times longer and lets wormhole gates be paired across the galaxy.) *Suggestion: keep both.*
6. **The monsters spreading:** are the ways in "Aliens in the galaxy" right, in particular the Gravemaw riding in your
   own ore shipments from an infested world? *Suggestion: yes, with its fingers appearing round the mine first as a
   warning.*
7. **The starship:** the finished Alcubierre drive becomes a starship that carries a colony, troops or a gate kit,
   about 1 minute per 20 light years. Right? Or should the drive only open the way for ordinary rockets?
8. **The docking station:** an upgrade of the space station (one per world), launches from it using a quarter of the
   fuel, cargo pods dropping to landing pads. Right?
9. **Proposed numbers** (power, costs, speeds, bonuses on each card): fine as a start, to be tuned in play?

The galaxy preview's About panel also lists questions; the owner answered them on 2026-11-30 (see `docs/decisions.md`,
"The galaxy").

## Smaller open points recorded in the decisions

- **Request porter by train:** a called hauler takes the train inside a territory whenever that is at least 20%
  quicker than the road (AI's reading). The owner approved publishing it (2026-11-26) without answering the question
  directly: confirm with them if it ever comes up (`docs/decisions.md`, Hauling and logistics).
- **Train out of fuel:** nothing tells the player that a train can't run for lack of fuel; offered to the owner as an
  idea (round 28), not built (`docs/open-items.md`).
