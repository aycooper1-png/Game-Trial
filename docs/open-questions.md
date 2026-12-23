# Questions waiting for the owner

Part of the notes (start at `CLAUDE.md`). Questions the owner hasn't answered yet, in one place, so they are easy to
answer and nothing waits on them unseen. **When the owner answers one, record the decision in `docs/decisions.md`
(and the digest in `CLAUDE.md`, section 4 when it is a standing rule) and take it off this list.** When you ask the
owner something that stays unanswered at the end of a round, add it here.

## The Map Conquest decisions: what is still to do (after 1.72)
All the questions of 2026-12-16 were answered on 2026-12-17 (`docs/decisions.md`, "The Map Conquest decisions: the
answers"). Left, to build next, with no question open:
- **Co-op teams** (F1): optional, host-picked 2v2 or 2v1 under Co-op later. Public and private Rivals shipped in 1.75.
- **City zones and walls (F4)** (smoother fronts, F5, were built in 1.83): the design and the balance tests the owner
  asked for come first (with a test bot, F11); show the owner before building.

## The nations and nuclear weapons (asked 2026-12-15, after 1.68)
The owner wants the nations to get nukes and hydrogen bombs "eventually", "the same as any regular player" (decisions:
"The hydrogen bomb", item 4). Asked before building: (1) which nations and difficulties (only Hard and Murder? the dumb
nations never? Peaceful never?); (2) at whom (only a nation at war with them; you, each other, both?); (3) how often (a
limit, a reload, only when losing badly?); (4) any warning first (a threat by courier, a notice that a nation has the
bomb?); (5) whether nukes should also sour every nation's opinion of whoever uses them (today only the victim is angered).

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
3. ~~Alien technologies~~ **Answered 2026-12-23** (the list stays, the AI proposes the rest). It asked: is the way you get each one right (trade, gift, alliance, wreckage)? Should a few become
   researchable after long contact with that people? *Suggestion: yes for the peoples, never for the monsters.*
4. ~~Caged black holes~~ **Answered 2026-12-23** (a final reward, 5,000 MW). It asked: never for the player, or a final reward? *Suggestion: a final reward from the Arbiters only.*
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
- **(1.59, owner) Simplifying diplomacy and trade further:** a before-and-after page was shown (ideas D1–D7, T1–T4); on
  2026-12-13 the owner said **"Please add this to the brainstorming tab for now"**: parked on `future.html` (Layer 4,
  "Simpler diplomacy and trade"). Nothing to build until the owner brings it back.

## Aliens (asked 2026-12-23, after the refinement)

- **Peaceful:** should monsters and hostile aliens stay away, as the Kraal do? *Suggestion, and how the drafts are written: yes.*
- **The Gravity Vault:** can one be captured? The owner called it tentative.
- **Fungal medicine** (the Spore house with three brews): the owner wants to look at it.
- **Which encounter to build first?** *Suggestion: Stoneborn, next in the owner's order (2026-12-23), together with the limit of three a game.*
