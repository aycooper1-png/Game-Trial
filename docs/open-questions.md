# Questions waiting for the owner

Part of the notes (start at `CLAUDE.md`). Questions the owner hasn't answered yet, in one place, so they are easy to
answer and nothing waits on them unseen. **When the owner answers one, record the decision in `docs/decisions.md`
(and the digest in `CLAUDE.md`, section 4 when it is a standing rule) and take it off this list.** When you ask the
owner something that stays unanswered at the end of a round, add it here.

## The Map Conquest decisions: questions (asked 2026-12-16, after 1.71)
The owner's decisions are in `docs/decisions.md`, "The Map Conquest decisions". Asked before building the rest:
1. **Multiplayer for 4 (F1):** (a) with 4 players, is Co-op one shared realm and Rivals everyone for themselves, or teams?
   (b) is every game public, or can a host choose "private, code only"? (The title's menu is built; 4 players wait.)
2. **Ports (F6):** (a) does every port reach every port by itself, with no sea route to build, or do routes stay with
   boats free to leave them? (b) troop boats too? (c) does "my rule stands" mean both territories need a port?
3. **Nuclear scars (F9):** while scarred, should land belong to no one (yours too) and cost more to claim? (Built: only the
   look, the trees and the uranium.)
4. **Objectives as the quick start (1b, 1d, 2a, 4b):** the AI proposed: people can't starve while the objectives last; only
   what the next objective needs is shown: expand once (unlocks Build: houses and farms) → build a farm (wood and stone
   collectors) → build a lumber camp (research) → start a technology (Command and diplomacy) → expand three more times
   (everything); about 4–6 minutes. Approve? Should old saves and the second player skip it?
5. **The simplified view (2b):** it would hide the per-second rates, the rarer resources until you have some, and the
   ⋯ More buttons; warnings always stay. OK? Keep the label exactly as written, or soften it for children?
6. **A livelier first settlement (3d):** a larger capital for about 10 minutes, smoke, a flag, people walking; the bad
   sides: settlements were left out of the graphics review, there are six age styles to match, other towns look plainer,
   a little more drawing. Yes or no?
7. **The controls box (4c):** shown only for the first few minutes on a computer, with "Controls" in ☰, never on phones.
   Yes or no?
8. **The step-by-step reveal (5b):** a small version: the Pressure tab after your first war, standing deals after your first
   trade, storage after a store fills, "New: …" tips; anything urgent always shown. Yes or no?
9. **Troop numbers (F2):** approve the mockup (`troop-numbers-mockup.html`, sent in the chat): the pills kept, a bar of
   what is left under each, a ring of people round a town under attack?
10. **The game's name on the title:** it says "GAME TRIAL" with "From one settlement to the stars" (the AI's words). Keep,
   or another name?
Still to do before F4 / F5 are built: the design and the balance tests the owner asked for (with a test bot, F11).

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
- **(1.59, owner) Simplifying diplomacy and trade further:** a before-and-after page was shown (ideas D1–D7, T1–T4); on
  2026-12-13 the owner said **"Please add this to the brainstorming tab for now"**: parked on `future.html` (Layer 4,
  "Simpler diplomacy and trade"). Nothing to build until the owner brings it back.
