# Game Trial: notes for any AI (or developer) working on the game

You may have been given only one link. Any of these leads here, and they are all the same project:

| Link | What it is |
|---|---|
| https://aycooper1-png.github.io/Game-Trial/ | The live game (what the owner plays). Built from the repo below. |
| https://github.com/aycooper1-png/Game-Trial | The source code repository. **All code changes are made here**, on branch `main`. |
| https://aycooper1-png.github.io/Game-Trial/CLAUDE.md | This file, served by the live site. |
| https://github.com/aycooper1-png/Game-Trial/blob/main/CLAUDE.md | This file, in the repo. |

**Design pages** (owner, 2026-12-01: list them and keep them up to date with the game; refer to them whenever their
subject comes up):

| What | Page (for people) | Plain copy (for any AI) |
|---|---|---|
| **Tech tree**: every technology, green = in the game, yellow = designed and refined, red = brainstormed; each alien people's own tree | https://aycooper1-png.github.io/Game-Trial/techs.html | https://aycooper1-png.github.io/Game-Trial/techs/README.md (also `techs/techs-all.txt`, `techs/techs-all.pdf`) |
| **Alien designs** (approved, parked) | https://aycooper1-png.github.io/Game-Trial/aliens.html | https://aycooper1-png.github.io/Game-Trial/aliens/ (and `aliens/aliens-all.txt`, `aliens/aliens-all.pdf`) |
| **Brainstorm** of later content (nothing decided) | https://aycooper1-png.github.io/Game-Trial/future.html | the same page (plain HTML, no script) |
| **Climate, weather, seasons, disasters and events** (the design with its science; **built in the game since v79**) | https://aycooper1-png.github.io/Game-Trial/weather.html | the same page (plain HTML, no script) |
| **Galaxy preview** (its rules in the About panel) | https://aycooper1-png.github.io/Game-Trial/galaxy.html | the About panel of the same page |

**Keep them up to date with the game:** whenever you add, change or remove a technology in `game.js`, re-run
`node tools/render-techs.mjs` (it reads the game's technologies live, so they show green) and commit the result; when a
designed technology is built into the game, mark it in `techs/data.js` (`have: true`, or map it with `DESIGN_IS_GAME` in
`techs/tree.js`); when a brainstormed (red) technology is refined, move it from `IDEAS` in `techs/tree.js` to `TECHS` in
`techs/data.js` (it turns yellow). When aliens, the galaxy or brainstormed features are built, say so on their pages too.

The live site is published automatically from `main` by GitHub Pages: pushing to `main` updates the game in a minute
or two. There is no other server, build step or database.

**Read this whole file before you change anything.** It is the handoff from earlier work sessions. Sections:

- 0. Start here: what to do with a new request (the procedure, including the clarifying questions)
- 1. The owner and the words they use
- 2. Files
- 3. How `game.js` is organised
- 4. Design decisions the owner has already made (keep them)
- 5. Testing
- 6. Publishing
- 7. Known gaps and open items
- 8. Code style
- 9. Keeping these notes up to date

Last updated: 2026-12-03 (owner's rule: the notes are updated every time the game is updated, v86).

---

## 0. Start here: what to do with a new request

The owner wants every AI to **ask clarifying questions before writing code**, so the result is the game they
actually want, not a guess. Follow these steps in order, **for every new message from the owner** (owner's standing
instruction, 2026-11-26: "each time I give a prompt"). The owner may check that you did, so say plainly in your reply
that you re-read the notes.

**Exception (owner, 2026-11-26):** brief questions that need no change to the game (for example "what is the link to
the game?") need neither the re-read of the notes nor clarifying questions: just answer.

### Step 1: Read and understand (no code yet)
1. **Re-read all the notes, every time, even if you read them earlier in the same session:** this whole file, the
   off-screen `#ai-notes` block at the top of `index.html`, `README.md` (the player-facing description of every
   feature) and `tests/README.md`. (In round 17 an AI read only this file and part of the README, and the owner
   asked whether it had read all of them: it hadn't.)
2. Read the owner's request carefully. Their requests are often long and numbered. Keep their numbering in your reply.
3. For each item, find the code it touches (section 3 tells you where to look) and read it. Check how it works
   **now** before deciding what to change. Things you assume are missing may already exist.
4. Check each item against section 4 (decisions already made). If an item seems to contradict one of them, do not
   silently pick one: point it out and ask.

### Step 2: Ask clarifying questions (still no code)
The owner wants **clarifying questions that focus on quality over quantity** (2026-11-27, replacing "as many as
possible"): ask only what genuinely changes the result and can't be reliably decided from the notes, the code and good
judgement; decide small things yourself and say what you chose. Many questions are fine **only** when there genuinely
are many things that are very unclear and you cannot reliably tell what is better. Keep each question short; avoid
long lists of options. **No code changes until they have answered** (2026-11-26). Even when a request says "fix" or looks obvious, ask. The only
exception is a message that only gives answers or permission (for example "I give you permission to implement the
edits"): then build or publish what was agreed.
Reply with:
1. **A short restatement** of each numbered item in plain words ("Here's what I understand you want: ...").
2. **Numbered questions**, as many as are genuinely useful. The owner likes thorough questions and answers them by
   number. Good questions cover:
   - **Scope:** exactly which units, buildings, vehicles, troop types or screens the change applies to. Does it apply
     to the computer nations too? To other worlds (Moon, Aries...)? To both multiplayer modes and both players?
   - **Numbers:** ask for any number that matters (how fast, how much, how long, how far), or offer a sensible
     default and ask if it's right.
   - **Edge cases:** what should happen when the thing can't happen (no port, no resources, no haulers, at war,
     another world, creative mode on).
   - **Conflicts:** "This would change [earlier decision in section 4]. Do you want to change that, or keep it?"
   - **What they see:** how it should look or be announced (notification, toast, a card, a drawing on the map).
   - **Phone:** whether it must work on the iPhone layout (almost always yes).
   - **Your own ideas:** if you see a gap or a better way, offer it as a question; never add it unasked.
3. For any question that is hard to understand, **explain it with an example** and the options (a), (b), (c).
4. Then **stop and wait** for the answers.

**Follow-up questions are very important to the owner** (2026-11-26): after their answers, ask further questions
whenever an answer is still unclear to you, or when something they said seems illogical or could hurt the game (a
contradiction with another answer or an earlier decision, a rule that could jam or break something, a big balance
change). Say plainly what worries you and offer options. Don't build the affected parts until it's settled.

If the owner says "explain X before acting", explain it and wait; do not build anything for that request until they
answer. If an answer is unclear or seems to have a typo, ask again about that point only (example from the past:
"you cannot get either a refusal, or a counter offer, or an acceptance" really meant "you can get any one of the
three"). If they answer some questions and leave others, ask about the rest before building those parts.

Only skip the questions when the request is completely unambiguous (for example "give me the link", or an obvious
small bug fix). When in doubt, ask.

### Step 3: Build in stages
1. Make a short plan of stages (one stage per item or group of related items).
2. For each stage: change the code, run `node --check game.js`, run the tests that cover it (section 5), and look at
   a screenshot when something visual changed (desktop and phone size).
3. Fix what you broke. Fix real bugs you find on the way (and mention them).
4. If you discover something that changes what the owner will get (a side effect, a limit, a slowdown), tell them.
5. **Update these notes as you go** (section 9), stage by stage, while the details are fresh. Don't leave it all to the
   end, when things are easy to forget or get wrong.

### Step 4: Publish and report
1. Bump the cache tag, update `README.md` (its handoff section too), **re-read and finish updating this file (section 9)**,
   commit once for the whole request, push to `main` (section 6). **Never push a game change without updating the notes**
   (owner's rule, 2026-12-03; section 1, item 2c).
2. Report to the owner in plain language (they are not a programmer):
   - what changed, item by item, in their numbering;
   - what you tested and what you could **not** test (for example: real iPhone Safari, real two-device multiplayer);
   - side effects and any numbers you chose yourself, so they can adjust them;
   - **the link to the game, after every update** (owner, 2026-11-29): https://aycooper1-png.github.io/Game-Trial/ .
     **Only when the game was changed** (owner, 2026-11-29: "only give me the game link when you update/change the
     game. Not every time you respond"): replies that change nothing (questions, explanations) don't carry it.
   Keep it readable on a phone. No code, no function names.

### If you cannot run code or push
If you are a chat assistant without access to the repo, a terminal or a browser: say so plainly at the start. You can
still do Steps 1 and 2 (read the code at the GitHub link and ask questions), and you can write the exact changes,
but the owner is not a programmer and cannot apply code edits by hand easily. Suggest they use an AI coding tool
that can edit the repo and push (for example Claude Code with this repository), and give it this file.

---

## 1. The owner and the words they use

The owner plays mostly on an **iPhone** (Safari), sometimes on desktop. They care a lot about realism, consistency
and the game being fun. They are not a programmer.

Standing preferences:
1. **Re-read all the notes, then ask clarifying questions (quality over quantity, 2026-11-27), then wait for every answer before
   changing code** (section 0). This applies to every new message (owner, 2026-11-26).
1b. **Ask follow-up questions** when an answer is unclear, illogical, or could hurt the game (section 0, Step 2).
2. **Build in stages and test each stage.**
2c. **Update the notes every time the game is updated** (owner, 2026-12-03: "these notes should be updated every time the game is updated"): every push that changes the game also updates, in the same commit, this file (CLAUDE.md), the handoff section at the top of README.md (its version number and "Where things stand") and the player-facing part of README.md, the `#ai-notes` block in `index.html` when what an AI must know first changes, and the design pages whose subject changed. No game update goes out without them.
2b. **Keep these notes exact enough that any other AI could pick up exactly where the last one left off** (owner,
   2026-11-26): update them during the work, as section 9 says.
3. **One commit and push per request** ("round"), unless splitting it genuinely improves quality. A round is one
   message from the owner with one or more numbered items.
4. **Every change must make the game better.** Review the graphics you touch, check the phone layout, fix bugs.
5. **Report honestly**, including what you could not test and side effects.
6. **Plain language** with the owner. No code words.
7. **Multiplayer parity:** the second player must be able to do everything the host can, except creative mode.
8. No security constraints were given.
9. **Every report after an update ends with the game's link** (owner, 2026-11-29): https://aycooper1-png.github.io/Game-Trial/ ,
   **but only when the game was changed**, not in replies that only ask or explain (owner, 2026-11-29).

### The owner's words, and what they mean in the code
These are easy to misread. Read requests with this table in mind, and ask when unsure.

| Owner says | Means | In the code |
|---|---|---|
| "the AI" (in a game request) | Usually the **in-game AI**: the central computer upgraded to C.A.I.S., which runs parts of your territory for you (roads, building, trade, war...). Sometimes the **computer nations**. Rarely you, the assistant. | `aiState`, `AICMD`, `aiDo*` (in-game AI) vs `game.nations`, `aiThink` (computer nations) |
| "computer nations", "NPCs", "nations" | The AI-controlled countries on the map | `game.nations[k]`, `n` |
| "territory", "domain" | One of **your** separate pieces of land, with its own stock and people. Same thing. | `game.countries[i]`, `C` |
| "porters", "transportation units", "haulers", "carts", "trucks" | Road haulers of any level, from porter to self-driving hauler. "Porters" sometimes means all of them, sometimes only the first level: check the context or ask. | `game.cars`, `v`, `CFG.fleet.car.tiers` |
| "boats", "trains", "planes" | Vehicles on sea routes, rail lines, air routes between ports, stations, airports | `game.links[].ships`, `CFG.fleet.boat/rail/plane` |
| "port", "station", "airport" | Hub buildings at the ends of links | `L.a`, `L.b`, building types `port`, `station`, `airport` |
| "upgrade" (vehicles) | Moving a fleet to the next model | `orderUpgrade`, `fleetTarget`, `atHub` |
| "main player", "host" | The player who started the multiplayer game | `MP.role === 'host'` |
| "second player", "guest", "friend" | The one who joined by link | `MP.role === 'guest'` |
| "creative mode", "Do not touch" | Infinite resources and all techs, for testing | `game.debug`, `toggleDebug` |
| "inventory", "master inventory" | The resource numbers in the top bar (all territories added up) | `updateHud`, `C.res` |
| "Rivals", "Co-op" | The two multiplayer modes | `mpRival()`, `MP.style` |

---

## 2. Files

| File | What it is |
|---|---|
| `index.html` | The page: canvas, HUD markup, panels, and an off-screen note for AIs (`#ai-notes`, plus the meta description). Loads `style.css?v=N`, `peerjs.min.js`, `game.js?v=N`. |
| `game.js` | **The whole game**: about 24,100 lines of plain JavaScript (2026-12-03) in one file (`'use strict'`, no modules, no build step, no frameworks). |
| `style.css` | All styling, including the phone layout. |
| `peerjs.min.js` | Bundled PeerJS library for multiplayer. **Do not edit.** |
| `sounds/` | The game's sounds (mp3, mono, 22 kHz), cut from the owner's own recording (see section 4, Sound). |
| `README.md` | Player-facing feature list, with a **handoff section at the top** (every link, the owner's working rules, the technical must-knows, where things stand; owner, 2026-12-03: "your memory … is about to be erased"). Update both when features change, and keep the handoff's "Where things stand" and version current. |
| `tests/` | Playwright test scripts (section 5). Not loaded by the game. |
| `CLAUDE.md` | This file. `AGENTS.md` points here (other AI tools look for that name). |
| `save.html` | **Send my game** (round 22): a small page of its own (no game code) that packs the saved game into a link, or a file when it is too big for a message, and opens one someone sent. Reads the save straight from `localStorage`, so it works even when the game won't run. |
| `aliens.html` | **Alien design preview** (2026-11-30): a page of its own (no game code) with the 14 proposed alien races, monsters and intelligences; their texts in `RACES` (in the page), the pictures in `aliens-art.js` (`PIC`: SVG drawn in script, one section per race; since round 3 each picture is `P(() => body, { bloom, vig, grain })`, whose helpers put their gradients and filters in that picture's own `<defs>` (`def`, `once`): gradients `lg`/`rg` (shape box) and `lgu`/`rgu` (picture coordinates); filters `filt`/`filtU`, `bl`/`blU` (blur), `glowF`, `tex(palette, o)` (noise mapped to a palette, clipped to the shape), `cloud`, `cumulus`/`clouds` (lit clouds), `skin(o)` (lit, textured surface) with ready materials `M.flesh`, `M.wet`, `M.soft`, `M.chitin`, `M.metal`, `M.shell`, `M.rock`, `M.scale`, `M.feather`, `M.cloth`; scenery `space`, `stars`, `planet(cx, cy, r, o)` with palettes `PL`, `terrain`, `relief`, `rays`, `motes`, `shd`, `cap` (caption, shrinks to fit); shapes `cr` (smooth curve), `limb` (tapered limb); the in-game views `ground`, `water`, `terr`, `shade`, `vol`, `pill`, `call`, `badge`, `pixels`, `mapRelief`, `blob`, `vn`; per-race helpers such as `shroom`, `zooid`, `armPts`, `smoker`, `plumage`, `probe`, `helix`, `kraal`, `leviathan`, `mawFinger`, `mawArm` (an eating tentacle: segments, legs, the maw), `sporeTower`, `bulbStalks`, `bloomFilm`). **Round 5's in-game views** (`*_ground`, `thal_under`) are in their own source part, drawn last so they replace the earlier ones of the same name; its top-down "solid" helpers: `cast` (a shape's shadow lifted h), `spireShd` (long shadow of a tall thin thing), `ao` (contact shadow), `glow` (light given off, screen blend), `dome` (a round top seen from above), `box` (a block with a sliver of south face), `crackGlow`, `crystals`, `ringsOut`, `web`, `grass`, `rock`, `dot`; light comes from the top left, shadows fall down-right (`SHX`, `SHY`). The art source is kept in parts outside the repo during a session and joined into `aliens-art.js`: **edit `aliens-art.js` itself** if the parts aren't there. Each race in `RACES` may have `refs` (the owner's reference pictures in `aliens/ref/`, shown on the card above the drawings). The page shows each picture as an `<img>` (a data URL), so the browser draws it once. **The lighting filters depend on the drawing scale: tune them by looking at the picture at phone size.** Not in the game. Link: https://aycooper1-png.github.io/Game-Trial/aliens.html |
| `aliens/` | **Plain copy of the alien designs for any AI** (owner, 2026-11-30: other AIs such as free ChatGPT couldn't see the pictures, which `aliens.html` draws with script). Made by `tools/render-aliens.mjs` from `aliens.html` and `aliens-art.js`: `aliens/pics/<picture>.jpg` (every picture, 900 × 600), `aliens/sheets/<race id>.jpg` (one image per race: its pictures and all its text), `aliens/sheets/all-portraits.jpg`, `aliens/ref/` (the owner's reference pictures, cut from the sheets they made with ChatGPT: `<id>-look.jpg`, `<id>-game.jpg`, `velshari-mockup.jpg`; not made by the tool), `aliens/index.html` (a page with no scripts) and `aliens/README.md` (all the text, with full links to every image), `aliens/aliens-all.txt` (the same as one plain text file) and `aliens/aliens-all.pdf` (everything in one PDF, pictures included, for AIs that take uploads). **Every picture has a written description** (owner, 2026-11-30: "so any AI can read the entirety of it including the images": text-only AIs can't see images): they live in `aliens/descriptions.json` (key = picture name, or `ref/<file>` for a reference), written by hand by the AI; the tool puts them under each picture, in the alt text, the text files and the PDF, and lists any picture without one. **When you redraw a picture or add one, update its description.** **Whenever you change the aliens, serve the repo and run `node tools/render-aliens.mjs`, and commit the result**, or this copy goes out of date. Link: https://aycooper1-png.github.io/Game-Trial/aliens/ |
| `techs.html` | **The tech tree** (2026-12-01, v71; was the technology design page): **generated** by `tools/render-techs.mjs` (don't edit it by hand: edit `techs/data.js` / `techs/tree.js` and re-run; the parts kept by hand are the table of worlds between `<!--worlds-->` and `<!--/worlds-->`, and the sections `water`, `galaxy` and `questions`, which the tool copies from the page as it is). The human tree: eras (sections) × branches (columns), lines = what each needs; **green** = the game's own technologies, read live from `game.js` (`CFG.techs`, `techFx`, buildings, units, vehicles); **yellow** = designed and refined (`techs/data.js`, 43; nothing of them in the game except the Alcubierre drive and Bubble Habitats); **red** = brainstormed (`IDEAS` in `techs/tree.js`, from `future.html`). Tabs: each alien people's own tree (`ALIEN_TREES`) and, for the Choir, Lumen, Mycelari and Remnant, an ability tree under it (`ABILITY_TREES`); the four monsters (Kraal, Leviathans, Gravemaw, Bloom) have tabs of their own with only an ability tree (round-ended ✦ nodes). Their technologies humans can get are yellow and also stand on the human tree with a dashed edge and no lines. Every alien technology and ability has two pictures (`techs/alienpics.js`). Tapping a node opens its card (copied from the off-screen `#details` section, which holds every card's text for readers and prints in the PDF); ✕, a tap outside or Esc closes; `#t-<id>` in the address opens one. The small script only draws the lines and opens cards. Link: https://aycooper1-png.github.io/Game-Trial/techs.html |
| `techs/` | The technology pictures, the tree's data and the plain copies: `tree.js` (`ERAS` (12 names: the game's 10 eras 0–9, then Interstellar, Galactic), `BRANCHES`, `GAME_BRANCH` (branch of each game technology: **give a new game technology one here**), `DESIGN_BRANCH` / `DESIGN_BRANCH_OF`, `DESIGN_IS_GAME`, `TIER_ERA` (a design's earliest era by tier), `ALIEN_ERA`, `IDEAS` (red), `ALIEN_STAGES` (Roots, Rise, Height), `ALIEN_TREES`, `ABILITY_TREES` (`race`, `name`, `icon`, `monster`, `stages` (the creature's own growth stages), `growth` (how age changes strength), `abil`)); `alienpics.js` (`ALIEN_PICS`: for every alien-only technology and every ability, `[picture, caption, description]`; the description is for AIs that can't see images: keep it true to the drawing); a design's or idea's era = at least one after everything it needs (its "Needs" text is matched to technology, vehicle and troop names; the tool prints what it couldn't match), `data.js` (`TECHS`: every technology's words (`does`, `needs`, `how`, `game`, `real`, and since the balance pass `rcost` (research multiple), `build` (costs), `trade` (its drawback)) and its pictures `[id, caption, desc]`; **`desc` is the written description of the picture for AIs that can't see images: keep it true to the drawing**; `SECS`, `TIER`), `art0.js` (helpers, all named `t…`, on top of `../aliens-art.js`: `tSky`, `tSun`, `tRidge`, `tHills`, `tHaze`, `tBubble`, `tTank`, `tBlock`, `tFig` (a person in proportion, lit from the left, with `frame`, `helmet`, `pack`, `tool`), `shadeHex`, `tRocket`, `tTruss`, `tBeam`, `tLimb`; game views `TG` / `tG`, `tTown`, `tBubblesTop`, `tRoad`, `tHauler`, `tTroops`; badges `IN`, `SPACEV`, `MAPV`), `art1.js` … `art5.js` (the pictures in `TPIC`, by section; `art6.js` / `art7.js` the aliens' own technologies (`<id>_at`, `<id>_game`; helpers `tVel`, `tStone`, `tCap`, `tGiant`, `tThal`, `tSkaari`, `tArb`, `tDread`, `tStarFace`), `art8.js` / `art9.js` the abilities (`kSwarm`, `kDots`, `kStain`); `tStarMap`, `tMapLabel`, `tStarship`, `tBuggy`, `tSteam`, `tStation`, `tPod`, `tHoney`), `balance.html` (the Balance section, written by hand, put into the page by the tool), `draw.html` (draws them live; `?only=id,id`), `pics/<id>.jpg` (900 × 600, made by the tool), `README.md` and `techs-all.txt` (all the words, each picture linked and described), `techs-all.pdf`. **Whenever you change a technology or a picture, serve the repo and run `node tools/render-techs.mjs`, and commit the result.** |
| `future.html` | **Brainstorm of later content** (2026-12-01, at the owner's request): plain HTML, no script. Eight layers (life in your towns, a living world, people with names, how you govern, war with more depth, exploring the galaxy, bigger than a star, ways to win and to play), each idea with what it adds, why it's fun, what it builds on, and a size; then a suggested order. **Nothing in it is decided.** Link: https://aycooper1-png.github.io/Game-Trial/future.html |
| `weather.html` | **Climate, weather, seasons, disasters and events: the design** (2026-12-02): plain HTML, no script. Its second version (the owner's answers worked in) was then **built (v79)**; the page's note at the top says what was built and how it differs. Climate in bands by latitude (poles at the top and bottom of the map, the equator across the middle), new-map biomes, each world's own climate (rings on tidally locked worlds, for later), 8-minute seasons opposite in each half, weather systems per world, disasters per world, events, the answering techs. **When the climate changes in the game, update this page.** Link: https://aycooper1-png.github.io/Game-Trial/weather.html |
| `galaxy.html` | **Galaxy preview** (2026-11-30): a page of its own, plain script on a canvas, no game code. ~1,000 stars from the seed (`?seed=N`, default 42; `?nointro` skips the opening zoom), the Sun a third of the way out on arm 0, the game's own solar system (`solSystem`), every other system made on demand (`genSys`, rules in `derive` / `classify` / `finish`; `TYPES`, `TECH` (names from `techs.html`), `CLS`), orbits by Kepler (`kepler`, `bodyPos`), the smooth zoom (`flyTo`, van Wijk & Nuij), world pictures made once (`worldTex`), alien places kept but shown only with 👽 (`RACES`, `placeAliens`, `applyAliens`). The rules are also written out in plain HTML in its About panel (for AIs that can't run script). Not in the game. Link: https://aycooper1-png.github.io/Game-Trial/galaxy.html |
| `tools/` | Scripts for the AI, not loaded by the game: `render-aliens.mjs` and `render-techs.mjs` (above). |
| `.nojekyll` | Makes GitHub Pages serve files as they are. Keep it. |

**Cache tag:** `index.html` loads `style.css?v=N` and `game.js?v=N`. **Increase N by one on every push**, in both
places, or phones keep running the old code. Look in `index.html` for the current N (it was 86 on 2026-12-03). Since round 21 the game also checks on start whether
`index.html` online names a newer N than the script it is running, and if so saves and reloads once (`checkFresh`), so
phones that kept an old copy catch up. (Side effect for tests: a page whose `index.html` changes mid-run reloads itself.)

---

## 3. How `game.js` is organised

Everything is a global function or `const`/`let` in one script. **Line numbers change all the time: find things by
searching** for the names below or for the section banners (`// ======` blocks and `// ---------- title ----------`
lines). The order of sections in the file:

1. **`CFG`** (top of file): tuning numbers. Keys include `buildings`, `techs`, `techFx`, `units`, `military`
   (including `feed`, the troops' wheat upkeep), `fleet` (all vehicles and their models), `personalities`, `weapons`,
   `drive`, `moon`, `sun`, `vulcan`, `planets`. Some newer systems keep their numbers in a named const beside the
   code instead (`LANE`, `SCHED`, `QUAY_MAX`, `QUAY_WAIT`). Put new tuning numbers in one of those two places.
2. Small helpers; sprites (`SVG`, `RAS`, `SPR`: every building, vehicle and unit is drawn as SVG, then turned into
   images).
3. World state: `const game = { ... }` holds almost everything: `countries` (your territories), `nations` (computer
   nations), `buildings`, `links`, `cars` (haulers), `hubJobs` (goods waiting in yards for a hauler), `shipments`
   (goods and troops travelling outside the link system), `research`, `armies`, `attacks`, `raids`, `dip`,
   `treaties`, `alliances`, `fleetTarget`, `envoys`, and more. Map layers are typed arrays indexed by tile:
   `biome`, `owner` (1 = yours), `countryOf`, `aiOf` (nation id + 1; 0 = none), `building`, `depositOf`, `NET`
   (bit 1 = your road on this tile), `bridgeAt`, `landmass`. Tile index `i = y * W + x`.
4. Then, in order: map generation, territory layers, diplomacy opinions, roads and walls, logistics, research,
   buildings, pushes and expeditions, military, the fleet, the simulation tick, rendering, other worlds and space,
   input, HUD, computing and the in-game AI, inventories, walls part 2, gold and market, diplomacy part 2,
   counter-offers, notifications, and **multiplayer** (at the end).
5. The last lines: `window.__game = { ... }` (exports used only by the tests), then `init()`.

### Code terms
- **Country `C`** = one of your territories (see section 1). Has `res` (stock), `people`, `cap`, power, `alive`.
  `activeCountry()` is the one the top bar shows; `liveCountry(id)`; `countryAt(tile)`.
- **Nation `n`** = a computer nation. Stock `n.stock`, techs `n.R` (a Set), land `n.tiles`, centre `n.lx, n.ly`.
- **Side**: `'P'` is you; nations are numbers (their id). `sideOf(tile)`.
- **Link `L`**: a route between two hubs: `L.a`, `L.b` (tiles), `L.kind` (`'sea'`, `'rail'` or `'air'`), `L.ships`
  (its vehicles), `L.req.a` / `L.req.b` (consignments waiting on each quay), `L.out.a` / `L.out.b` (bulk goods
  waiting), `L.path` (tiles).
- **Car `v`** = one road hauler. `v.job`, `v.act` (what it does on arrival), `v.pts` / `v.spd` / `v.via` (its
  route, speed per stretch, and which road each stretch is on), `v.cargo`, `v.tier` (model), `v.country`.
- **Worlds:** each world (home, Moon, Aries, ...) is a full map; only one is "swapped in" at a time. `WORLD` is the
  current one; `useWorld(w)`, `onWorld(w, fn)`, `forWorlds(fn)`, `worldGenerated(w)`, `genWorld(w)`. `GAME_KEYS`
  lists the fields of `game` that belong to each world; `shipments`, `shipIns` and `troopFlights` are shared by all
  worlds. **Code that touches one world must run while that world is swapped in.**

### Main systems and their key functions
- **Tick:** `tickAll(dt)` runs every world, the envoys and multiplayer, calling `tick(dt)` for each world: economy,
  food (people plus upkeep `C.feedWheat`), power (`P.need + trainMW + carMW`), research, nations, haulers
  (`stepCars`, which starts with `stepTraffic`), links (boats, trains, planes), shipments.
- **Roads:** `roads` (global list of road lines: `pts`, `cum`, `len`, `tiles`, `key`, `side`, `a`, `b`, `lanes`,
  `len0` (length when first laid), `works` (closed for road works until)), `game.connects` (short roads out to
  single buildings), `buildRoads()` (new roads between settlements, laid straight by `makeLine`), `netGraph()` (the
  road network as a graph; `edges` lets haulers join a road mid-way), `markNet()` (refresh after changes).
- **Routing:** `findRoute(ax, ay, bx, by, prof)` → `findRoute0`: shortest time over the road graph, joining a road at
  its nearest point. `prof.avoid` (from the model's `stick`) makes better vehicles keep to roads. `keepOnLand` keeps
  off-road stretches off water. Profiles: `carProf(v)`, `haulProf(C)`.
- **Calling a hauler ("Request porter"):** `askPorter(S)` (the question), `requestPorter(S)` (the order), `porterPick`
  / `porterChoose` (who comes), `porterHop` (which link, weights in `PORTER_WAY`), `porterGo` (it sets off, from
  `carNextJob` once it is free), `porterArrive` (acts `calledIn`, `boardCall`, `liftoff`), `porterLands`. The call is
  `v.call = { to, c, w }` (saved). Across a link it travels as a consignment `{ porter: ... }` on `L.req`; between
  worlds as a `game.troopFlights` entry with `porter`.
- **Taking buildings down (round 18):** `razeOrder(i, abort)` (the order, in `MP_ORDERS`), `askRaze` / `askAbort`
  (the questions), `razeRefund`, `paidFor`, `halfOf`, `razeTime`, `stepRaze` (haul → dust → `razeDone`), `townGone`,
  `razeTroops`, `hubGone`, `stepIdleFleet` / `game.idleFleet` (per world, saved), `scrapPlane`, `RAZE`, `CRASH`.
  `b.raze = { abort, keep, stage, t, T, h }` (saved). Rockets: the landing check at the top of the "down on a world"
  part of `stepShuttlesAir`, `landChance`, `RLAND`, `aiPowerAll`. The C.A.I.S. talk: `aiGuards`, `aiRefuse`, `AI_WARN`,
  `aiVerdict`, `playStyle`, `stepStyle` (`game.style`, saved), `IMPORTANT_TECH`.
- **Roads you tap:** shown in the bottom building card (`cardOf === -3`; bridges `cardOf === -4`, `bridgeSel`,
  `drawBridgeSel`), so the picked road stays visible. `roadNear`, `showRoadCard`, `roadExpand` / `roadExpandAt`, `askRoadDelete`, `roadDelete`,
  `roadRebuild`, `drawRoadSel` (`roadSel`), `ROAD_MAX_LANES`, `aiPruneRoads`, `altRoadLen`; `buildRoads` skips
  `game.noRoad` pairs. Lanes are drawn 1×, 1.75×, 2.45× wide (a highway gets a gold centre line).
- **Bridges:** `BRIDGE`, `bridgeOf` (tile → bridge, cached), `stepBridges` (`br.on`, troop breaks, closing),
  `canCross`, `bridgeGate`, `bridgeNear`, `showBridgeCard`, `bridgeConnect` / `bridgeUpgrade` / `bridgeClose` (by key
  `s:b`, in `MP_ORDERS`), `bridgeGone`, `bridgeRoadPlan`, `roadToBridge` (from `finishSite`). `br.up` is saved.
- **Placement and fields:** `harvestWhy`, `claimedTile`, `COLLECT_KINDS`, `idleCollector`, `drawIdleMarks`,
  `DESERT_WHEAT` (in `stepSowing` and `recomputeHarvest`).
- **Space gear:** `airless()`, `v.space`, sprites `sp_porter`, `sp_handcart`, `sp_horse`, `sp_carriage`, `sp_caravan`,
  `sp_truck`, `sp_etruck`, `sp_autohauler` (made right after the last `Object.assign(SHAPES, ...)`).
- **Trade (round 30 part 7; replaced the market and the diplomacy trade boxes):** `TRADE` (numbers), `natHave`, `natWant`,
  `rarity(r)` (per world, from `deposits`), `lowOf(C, r)` / `natLow(n, r)` ("running low"), `mktPrices()` / `mktPrice(r)` /
  `mktValue(box)` (gold a unit, every 2 s; `mktAt = -99` forces a recount), `gouge(n)`, `natPrice(n, r, amt, selling)`,
  `natSide`, `greedOf`, `tradeC()` (the trading territory, home world), `aiConsider(n, offer)` (rewritten: gold values;
  `r.more` = gold short), `doTrade(n, offer, C)` (runs on the home world), `quoteFrom(n, want, offer, C)`, `quoteDeal(q)`,
  `takeQuote(id)`, standing orders `game.standing` (saved, also in the co-op snapshot; `game.standSeq`), `standLabel`,
  `addStanding(n, C, get, give, mkt, when)`, `cancelStanding(id)`, `stepStanding()` (home world, every 2 s, from `tick`),
  the screen `TR` (state), `showTrade(p)` (`showMarket` opens it), `trDraw`, `trDeal`, `stepTradeUI` (redraw each second,
  from `tickAll`), orders `tradePropose(nid, get, give, { mkt, stand, towns, C })` and `tradeAskAll(get, give, cid)` (in
  `MP_ORDERS` with `takeQuote`, `cancelStanding`). Quotes: `game.quotes` (not saved). Proposals go by `envoyTo(n, label,
  decide, then, extra)` (taken out of `dipAction`; `extra.onBack` handles the answer, `quiet`, `quoteG`). Styles `.tr-*`
  (end of `style.css`); the old `.mk-*` tile and chip styles are reused. `MARKET`, `priceOf`, `lotGold`, `tradeWhy`,
  `marketTrade`, `marketDraw`, `MK` are gone; `dipDraft` is left only for the old code paths (`trade-old`).
- **Importing for a purchase:** `askBuyImport`, `importAndBuy`, `buyImportPlan`, `sendImports` (shared with
  `importAndBuild`), `buyArrived` (called from `impArrive`), `game.pendingBuys` (not saved).
- **Haulers:** `carRefit(v, C)` (the upgrade, whenever an empty hauler stops in a settlement: called from `carArrive`
  and `carNextJob`), `carNextJob(v)` picks the next job (nearest building sites first, then yards, pickups from
  collectors, exports, rockets...), `carGo(v, x, y, act)`, `carArrive(v)` handles each `act` (`loadSite`, `deliver`,
  `loadYard`, `board`, `deliverImp`, `tradeOut`, `toLink`, ...), `dropCarJob`, `atHub` (upgrades happen here),
  `addCar`, `buyVehicle`, `orderUpgrade`, `fleetSummary`, `helpersFor`, `takeUpTo`.
- **Building sites:** `tryBuild(i, type)`. On a site `S`: `need` (still to be paid in), `cost`, `hauled`, `imported`,
  `cars` / `claim` (haulers working it), `pending` (on its way by train). `siteHaul(S)` = what still has to be carried
  out from the settlement. `siteCheck(b)` starts the building crew when everything is there. `dispatchSupplies()`
  fills `need` from stock or asks your linked territories. `rushSite` (pay gold).
- **Goods between your territories:** `importPlan`, `importWay`, `askImport`, `importAndBuild`,
  `sendConsignment(D, q, at)`, `boardLink`, `deliver(q, C, hub)`, `impArrive`, `toYard`, `yardDone`, `routesTo(C)`.
  Quays: `QUAY_MAX`, `quayLoad`. Timetables: `SCHED`, `inboundTo`, `loadAt(..., append)`, `topUp`.
- **Shipments** (things travelling outside links, drawn on the map): `shipGoods(from, to, res, opt)`, `tradePath`,
  `stepShipments`. Each has legs of kind `land`, `sea`, `air`, `quay` (waiting on a quay, drawn as crates) or `amph`
  (troops crossing by themselves). Used for trades with nations and for troops on the march.
- **Troops:** `transferTroops`, `troopLeg`, `troopsAtQuay`, `arriveTroops`, `garrisons()`, armies, attacks, raids.
- **Traffic and speed:** `stepTraffic`, `jam(road)`, `roadCap`, `LANE`, `loadSpeed(f)`.
- **In-game AI (C.A.I.S.):** `aiState(b)`, `aiCompute(C)`, `AICMD` (its commands), `aiDoRoads` (road restructuring:
  `roadServe`, `roadScore`, `aiRoadStretch`, `aiRoadBlds`), `showAIPanel`.
- **Computer nations:** `aiThink`, `aiOffers`, `offerTo` (always shows Accept / Counter… / Decline), `aiConsider`
  (judges trades), `aiTreaty`, `aiPeace` / `aiPeaceScore`, `aiAlly`, `doTrade`, `signTreaty`.
- **Diplomacy screen:** `openDiplomacy(n)`, `renderDiplomacy`, `dipAction(act)` (your proposals go by envoy:
  `game.envoys`, `stepEnvoys`), counter-offers (`withCounter`, `showCounter`), asking every nation (`askAll` →
  `askAllNow`).
- **Messages:** `notify(title, body, buttons, expire, onTap, stay)` (notification), `toast(msg)` (short message),
  `showModal(html, buttons)` (dialog). Since v83 a notice has a class: `offer` (buttons; 30 s), `stay` (an answer, waits
  for a tap; 4 kept) or `news` (fades after `NOTE_LIFE` 9 s; 3 kept). News or an answer with the **same title** as one
  showing updates that card (`_title`, `_key`) and restarts its clock (`noteFade`); news whose exact title + body went away
  under `NOTE_QUIET` 15 s ago isn't shown again (`noteSeen`, `noteGone`). On a phone one non-offer shows at a time (CSS by
  class, **not `:has()`**, which iOS before 15.4 lacks); the toast sits above the bottom panel. `game.notes` keeps the
  last 200.
- **Top bar (v83):** `#tb-badges` holds the season, Whatchamacallit and Kraal badges (`placeBadges(el)`; `PHONE_BAR` =
  `matchMedia('(max-width: 1280px)')` moves the holder into the domain's row, else it sits at the end of the bar).
  `#topbar.multi` (more than one territory) makes the boxes taller for the `.terrn` line. Phone (≤760) and tablet
  (761–1280, two or three rows of 8) boxes have a fixed height, labels and numbers never wrap; 761–1560 hides the icons
  and VIEW (`.hide-mid`). **Don't let anything in the top bar change its height**: give new items a fixed size.
- **Top bar:** `updateHud()` (totals, each territory's own stock line `.terrn`, the people bar with upkeep).
- **Saving:** `saveGame()` / `loadGame(sv)` in the browser's localStorage (key `SAVE_KEY`), automatically every
  10 s. **A new field that must survive a reload has to be added to both.** (Envoys are not saved.)
- **Sound** (just before "notifications and questions"): `SND` (state: `muted`, `ctx`, `buf`, `loops`, `clashes`,
  `crews`, `talking`), `SND_ZOOM` (fade: silent at or below zoom 13, full only at `CFG.zoomMax` 40, curve 1.6;
  builder taps from zoom 25), `SND_KIND` (hauler model → sound; `etruck` is `null` = silent), `SND_LOOPS`,
  `SND_LEVEL`, `SND_NEAREST`, `SND_WORKER1`, `SND_FILES`, `sndZoom(z)`, `sndLoopify` (crossfades a loop's end into
  its start so it repeats without a gap), `sndInit` (makes the Web Audio context on the first unmute and loads
  `sounds/*.mp3`), `toggleMute`, `stepSound` (called every frame from `frame()` after `render`), `sndClash(x, y)`
  (called where nations fight each other), `crewPos(b, k, z)` (where builder k of a site stands; used by `drawCrew`
  and for taps), `sndTapBuilder(x, y)` (called from `clickAt`), `sndBuilderSays`, `sndTalking`. The mute button is
  `#cmdmenu button[data-act="mute"]` in `index.html` (handled in the `#cmdmenu` click handler; its icon is set in
  `updateCmdMenu`).
- **Tutorial** (just before "notifications and questions", after Sound): `TUT` (state: `on`, `part` = `'core'` or
  `'adv'`, `i` = step, `asking` = the skip question is showing), `TUT_STEPS.core` / `TUT_STEPS.adv` (each step:
  `title`, `text`, `pic` (sprite names drawn from `SVG`), and optionally `el` (a CSS selector to ring), `map` (a
  function giving a map spot to ring), `cam` (moves the camera), `first`, `last`), `tutStart(part, i)`, `tutEnd`,
  `tutShow`, `tutAct`, `tutFrame` (every frame from `frame()`: places the ring `#tut-hl` and moves the card `#tut`
  to the half of the screen away from it), `tutLook(p, z)`, `tutHome`, `tutPic`. The pause is one line in `frame()`
  (`if (TUT.on && !MP.role && game.time > 0.5) acc = 0`). Offered from `init()` on a new world (in place of the old
  "Welcome" note) and in `mpOnMsg` on `hello` for a joining player (not when a Rivals guest comes back to their own
  realm). The 📖 button is `#cmdmenu button[data-act="tutorial"]`. **If you change a feature the tutorial
  describes, update its text too.**
- **Round 20 helpers:** `stampWorld` / `marksHere()` (the served/worked tile marks are shared by all worlds: call
  `marksHere()` before reading `isServed` / `isHarvested` for the world in hand), `inHand(v)` (a hauler's load that
  belongs to an import or consignment, saved as a hub job with `at: -1`), `dropHeld` (touch/keys reset on blur),
  `colonyHint` (the colony-pick Cancel banner), `sendColony(pad, w, tx, ty)`, the co-op setters `setAutoDefend`,
  `setRecruit`, `setWarhead`, (`setPadPaused`, `stopPadSupply`, `setPadSupply`, `setPadOnly`: removed in v80, see Launch
  missions), `aiSet(b, key, value, sub)`, and Rivals `RIV_HELD` / `rivGiveBack`.
- **Round 21 helpers:** the stand-ins for older browsers at the very top of the file; `byType(t)` / `byTypes(...ts)`
  (buildings by type, in list order; `typeVer`, `bldVer`), `siteBlds()` (buildings with a site, once per step),
  `gearFrame`, `FRAME_BUDGET` / `slowFrames` / `slowN` / `slowSaid` (in `init`'s frame loop), `checkFresh` (newer version
  online → save and reload once; `sessionStorage` key `gt-fresh`), `saveWarned`, the repeating-error notice in `guard`,
  `opt.maxExp` on `shipGoods` (passed to `tradePath`). **When you add a scan of all buildings for one type, use
  `byType`**; when you change a building's `type` anywhere new, bump `typeVer`.
- **Sending a game (round 22):** `save.html` packs the save (`game-trial-save-v2`, else a `game-trial-mp-…` one) as
  gzip (`CompressionStream`, iOS 16.4+; else plain) in base64url: `g…` or `j…`. Link: `save.html#<payload>`, used when
  it is at most `LINK_MAX` = 60,000 characters (WhatsApp's limit is 65,536); else the same text as a file
  `game-trial-save.txt` (share menu with files, or a download). Opening (`#…` or a picked file): unpacked, put in
  `window.name` as `gtshared:<json>`, then `./?shared=1`. In `game.js`: `SHARED` (read at the top, before `SEED`),
  `SAVE_KEY` becomes `game-trial-shared-view`, `noSave` is set after loading, `sharedHint()` (the banner, with Back to
  my game), `sendMyGame()` (Command button `data-act="sendsave"`), and a shared game that fails to load clears
  `window.name` before its reload (no loop). **To read a payload yourself:** strip up to `#`, base64url-decode, gunzip
  if it starts with `g` (e.g. Python `gzip.decompress(base64.urlsafe_b64decode(p[1:] + '=' * (-len(p[1:]) % 4)))`),
  and you have the save JSON; load it in a test with `localStorage.setItem('game-trial-save-v2', json)` after
  `stopSaving()` and `noSave = true`, then reload.
- **Speed (round 24; every change gives the same game, see section 4 Round 24):**
  - *Drawing.* `render()` sets the view box `VIEW` (`setView`) and calls `render0()` (the old body). Lines wholly off
    screen are skipped (`inView`, `tilesBox`, `ptsBox`, `lineSeen`, boxes cached in `boxCache`); long lines are traced
    only near the screen (`tracePath`, `traceLine`, air routes cut with `clipSeg`), and the part left out is given as the
    dash offset (`setDashOff`, cumulative lengths `tileCum`), so dashes don't move. **`ctx.beginPath` is patched**
    (`patchBeginPath`) to put the dash offset back to 0 after such a line; **the game itself never sets
    `lineDashOffset`** (if you need it, set it after `beginPath`). **`ctx` is a `let`**: `cachedLayer(L, key, draw)`
    draws the route lines (`linkLayer`: road links, rail, air) into a canvas of their own while the camera stands still
    and puts that picture on screen each frame; the key holds camera, screen, world, the links and Masonry. **Anything
    drawn in a cached layer must depend only on what is in its key** (nothing animated). `pill` draws nothing wholly
    off screen (it used to slide far-off labels onto the edge). Map-view hub icons are made once (`mapIcon`,
    `iconSeen` skips the same icon on the same spot). Far out (zoom < 0.7) only the top house dot per half pixel is
    drawn (`drawSettlementPixels`). `gearFrame(ang, small)` has a 36-pixel set. Stars are skipped when the map fills
    the screen. Scaffolding is one stroke (`drawCrew`).
  - *Steps.* `tilePath`: typed heap (`HEAP_I`, `HEAP_F`), each tile's cost asked once per search (`AS_CS`, `AS_CV`),
    `D8X/D8Y/D8D`: the same search, step for step. `reachOf(R)`: the reach offsets, in the old loop order.
    `recomputeLand` reuses the last count when nothing changed (`landKey`; **`landVer` goes up in `paintTerr`,
    `repaintTile`, the merge relabelling in `recomputeNetwork` and `loadGame`: if you ever change `owner`, `aiOf`,
    `countryOf` or `biome` without calling one of those, bump `landVer` yourself**). `depositTiles()`: all deposit tiles
    in one flat list (rebuilt when a deposit gains or loses tiles). `nearestSettlement` skips settlements that can't be
    nearer; `carNextJob` does its costly checks (`here`, `landSettlement`, `quayLoad`) only for a pickup or export
    that would be the best yet, and sorts sites by distances worked out once. `explode` recounts only when a building
    or wall was in the blast. `byType` and `buildingAt` keep one index per world's building list (`byTypeIdx`,
    `bldMaps`), so `useWorld` no longer bumps `bldVer` / `graphVer`. The per-route step work skips resources neither
    end makes and empty quays. `CAR_THINK_MS` is a `let` so tests can lift it.
- **Cutscenes (round 25)** (just before the tutorial section): `CUT` (state: `on`, `id`, `t`, `v0`
  = the camera to return to, `S` = the scene's data: `main` (your main territory: `cutMain`), `rivals` (`cutRivals`),
  `cover` = the scene's own picture covers the screen so the game isn't drawn), the overlay canvas `cutCv` (`#cut`,
  styles at the end of `style.css`; `body.cutting` hides every other element), `cutStart(id, { one, rivals, main, level, done })`,
  `cutEnd`, `cutBefore(dt)` (moves the camera, from `frame()` before `render`) and `cutAfter()` (draws over the game,
  after `render`). In `frame()`: `if (CUT.on) acc = 0` (paused, multiplayer too), no pan keys or camera animation, and
  `render` is skipped while `CUT.cover`. `saveGame` and the key handler do nothing while `CUT.on`. Scenes:
  `CUT_SCENES` = lists of parts `{ d, cam(e, t, S), draw(g, e, t, S), cover }`: `creative`, `kings` / `kings2` /
  `kings3` (made by `cutKingScene(level)`; its text part's length is set by `cutFitText`), `aliens`, `galaxy`. Texts in
  `CUT_TEXT`. Drawing: `cutText` (letter by letter, wrapped, `cutN`), `cutSky`, `cutFade`, `cutRing`, `cutBoom`,
  `cutKing` / `cutKings` (ranks) / `cutHall`, `cutAlienShip`, `cutDreadnought`, `cutAlien`, `cutHand`, `cutGalaxy`
  (drawn once), `cutCockpit`, `cutBlackHole`, `cutCrater` / `cutEjecta` / `cutFireball` / `cutSmoke` / `cutPlume` (the impact), `cutPlanetZoom` /
  `cutPlanet` / `cutPlanetOnScreen`, `cutCam`. Ships: `cutAlienShip(g, x, y, s, t, ang, { shadow, fire })`, `cutDreadnought(g, x, y, s, t, charge, ang)` (seen from above; `ang` = where the nose points), `cutShipFlare`, `cutBarePlanet`. (The `?cutscene=` preview links of the approval rounds are gone.)
  **When they play** (right after `cutRivals`): `game.cutState` = `{ seen, kings, doomed, pending, mode0 }` (saved with
  the home world in `saveGame` / `loadGame`; `cutState()` makes it). `askCreative` (the stern question; `toggleDebug`
  calls it when switching on) → `debugOn` (the old switching-on code) and, once, `cutPlay('creative')`. `init` calls
  `cutOnOpen` 1.2 s after loading a saved game, except: a copy someone sent, the multiplayer guest, the game's own
  update reload (`checkFresh` sets `sessionStorage` `gt-fresh-now`, read and cleared in `init`), and a Playwright browser
  (`navigator.webdriver`) unless the URL has `&cuttest=1`. `cutOnOpen`: an owed scene (`pending`) → `cutWipe`; no rival
  on the home world (`homeRivals`) → `cutWipe('galaxy')`; `doomed` or mode Murder → `cutWipe('aliens')`; else
  `cutRaiseKings` (level = kings count, max 3; mode up two in `CUT_MODES` or Murder with one rival; `cutGangUp`; level 3
  sets `doomed`). **Everything is saved before the scene starts.** `cutWipe` ends with `newGame(mode0)`. Multiplayer:
  `cutPlay` (host) sends `{ t: 'cut', id, level, one, main, rivals }` (`MP.cutMsg`, re-sent on `hello` / `back` if the
  friend wasn't in), the guest's `mpOnMsg` → `cutFromHost`; after an alien scene the guest also calls `newGame`.
  Renaming: `setInsignia(C, hex, sign, name)` (an MP order already), `cleanName`, `NAME_MAX` (20), `escAttr`, the
  `#ins-name` box in `showInsignia`.
- **Round 26:**
  - *Peace* (item 3; v82 below): `setWar('P', n, false)` sets `n.peaceP` (time of peace) and calls `callOff(n)` (every attack on
    that nation done with `calledOff`; armies marching to it re-routed home; `endAttack` gives one "called off" toast).
    Missiles, bombers and interplanetary missiles carry `at` (launch time); `explode` / `nukeFallout(x, y, R, m)` don't
    `provoke` when `firedBeforePeace(m, who)`. `quietClaim` (counter, before `claim`): land handed over (`handOver`,
    total surrender in `doSurrender`) no longer calls `provoke` (it used to restart the war at once: a real bug).
    v82: `PEACE_HOLD` (300 s) / `peaceHolds(n)`: a nation doesn't declare war on you (the war roll in `aiThink`, and the
    "insult" after a refused demand) for 5 min after peace; `autoDefend`'s "go back for a fortress they took" only runs
    against a nation you're at war with (at peace it marched in, `claim` provoked, and the war was back).
  - *Chip factories* (item 7): `C.chip = { off, stop: { on, n }, keep: { on, n } }` (saved with the territory, copied in
    co-op), `chipSet(C)`, `CHIP_DEF` (200 chips / 100 silicon, *AI's defaults*), `compLvl(C)` (−1 none, 0 central …
    3 C.A.I.S.), `setChipFabs(cid, key, value)` (in `MP_ORDERS`), `chipHalt(C, was)` (with 1 chip / 2 silicon of slack
    before restarting), `stepChipFabs` sets `b.halt` (`'off'`, `'stop'`, `'keep'`): a halted factory makes nothing and
    `recomputeBuildings` counts no power for it. Card: `chipCard` (buttons with class `mini` for the rules, ✎ opens a
    number box `#chip-n`). "Stop at" needs any computer, "keep" needs the M.C.C.S. or later.
  - *One-way rockets* (item 5): `b.made` (rockets this pad has built) and `b.rocketQ` (ordered, waiting) on a pad
    (saved in `sp.made` / `sp.q`; an old save's pad counts as having made one if it holds a rocket). In `stepPads`: a pad
    builds a rocket by itself only if it has never made one, or one is queued (`orderRocket(i)` / `cancelRocket(i)`, in
    `MP_ORDERS`, max 20), or it supplies a station. Price `rocketCost(C)` = `CFG.rocket.iron` less `ROCKET_OFF` by
    `compLvl` (0 / 5 / 10 / 15%). `padJob(b)` = `'supply'`, `'dyson'` or `'warp'` (a megaproject's pad, only while
    `megaByShuttle()` is false) and `padJobText`: the card's first line says "Occupied: …" and every pad button made
    after `b0` is greyed except those with `keep` (Pause, Stop supplying; Deconstruct and Connect to road come from
    outside the pad block). Megaprojects (`stepMega`): without reusable rockets each load also costs a rocket (iron) from
    its pad; with them (`megaByShuttle()`: Reusable Rockets researched and at least one bought) a docked, empty reusable
    rocket fuelled to 90%+ on any world takes the load (`sh.state = 'mega'`, fuel used up, `M.run.sh`), and
    `megaShuttleBack` docks it again empty at the end of the return leg (an old save reloads it docked).
  - *Answers from nations* (item 4): `notify(title, body, buttons, onExpire, onClick, stay)`: with `stay` the notice
    (class `note stay`, gold edge) never fades or gets pushed out by news; a tap closes it (and opens their panel); at
    most 4 are kept (on a phone one shows at a time, as for all news). The diplomacy `envoy(label, decide, then)` takes
    the text of what follows an acceptance; `stepEnvoys` adds the change in their opinion of you (`getOp` before and
    after), writes "→ …" under the reason, and logs it with `replyLog(n, …)` in `n.replies` (last 5, not saved), shown on
    the nation's panel as "THEIR RECENT ANSWERS" (`.dp-replies`). Asking every nation: also lasting, also logged.
  - *Walls and haulers* (item 2): `WBLK` (wall tiles a hauler can't cross: every standing (not breached) wall tile of
    yours plus the corner tiles of its diagonal steps (`wallSolid(w)`), except fortress tiles (the gates) and `w.gaps`)
    and `WSIDE` (land right beside a wall), rebuilt by `wallBlocks()` from `markNet` (`wallVer` goes up each time).
    `w.gaps` (saved in the wall's extras): worked out once, when `wallBlocks` first sees the wall, as the tiles where a
    road already runs (so old saves get gaps wherever roads cross now). Haulers (`carProf` / `haulProf` have `hauler`):
    `keepOnLand` uses `crossesBlock` (water or `WBLK`, the end tiles excepted) and `landWay(…, hb)` (A* with `WBLK`
    impassable and `hSpeed`); `offTime(…, hauler)` and `moveAlong` (gate `'road'`) use `hSpeed` = `WALL_SIDE` (0.7) of
    road speed beside a wall. Car graph `wall` speed stays 0 (they don't ride on the wall itself). Goods shipments
    (`shipGoods` without troops; nations' trade porters too) use `tradePath(…, blk)`; troops are not blocked. Roads:
    `netCost` makes `WBLK` impassable for your roads; `makeLine` drops the corner rounding if it would clip a wall;
    `roadThroughWalls(L, dry)` refuses a line through a wall except within 2 tiles of a fortress (those tiles become
    gaps); checked for new settlement roads, relaid roads, bridge roads, Connect to road (`connectPlan` says why), spur
    roads and the C.A.I.S. road restructuring. Gaps are drawn as a patch of road across the wall (`drawWallLine`).
  - *Troops behind a wall* (item 1): in `autoDefend`, each wave first asks `beyondWall(r)` (worked out every 4 s, kept on
    the wave as `r.bw`): the nearest standing wall of that territory within 30 tiles, and which side of it the wave is on
    against the territory's central settlement (the wall's line seen locally, `sideOfW`). On the far side: `depth` (rays
    straight out from the wall near the wave over your land and land just lost, max 80), `mine` (a building or road
    of yours beyond that stretch of wall, not past its ends), `force` (troops in the forts of that wall group and on
    their way there) against the wave (`WALL_OUT`: stronger by 25%+ → out from 15 tiles deep, within 25% → 30, weaker →
    never; `mine` → out unless weaker). Held (`r.atWall`): no defenders are sent, and the land it took beyond the wall
    is dropped from `game.lost` (not taken back). `wallGarrisons` still gathers the wall's troops at the fort nearest
    the threat. A wave on your side of the wall is met as before.
  - *The C.A.I.S.'s collectors* (item 6, in `aiDoBuild`): a farm only after the territory's net wheat
    (`C.prod.wheat` − people × `CFG.wheat.perPerson` − `C.feedWheat`, i.e. what the fields yield whether or not it was
    carried in) has been short for `AI_COLLECT.farmShort` (45 s) (`A.wheatShort`). Collectors: `aiCollectorSpot(C, d,
    type)` (cluster tiles no collector reaches, `claimedTile` counts sites too; none if it's under `minNew` 6 tiles and
    `minShare` 30% of the cluster, unless nothing works it yet; the free spot within reach+6 of their middle that reaches
    the most). `aiPruneCollectors(b, C)` every 60 s: a cabin, camp, derrick or refinery that works nothing nobody else
    does is deconstructed (`razeOrder`), one at a time, with a log line. Nations (in their build step): one camp per iron
    cluster, on the tile reaching the most iron no camp of theirs reaches, another only on the same "good part" rule.
  - *Hadrian's Gambit* (item 8, `aiDoGambit`, every 8 s): `gambitEdges(C)` samples up to 4,000 tiles in the territory's
    box (`C.box`) for border tiles, each with its outward direction, `near` (a nation not allied with you within
    `GAMBIT.threat` 40 tiles) or else a nation within `GAMBIT.far` 120 tiles out that way (open land or sea: a line only
    after the nation-facing ones), and `width` (your land straight back from it). A fort goes up `inset` 3 tiles inside an
    edge with no line fort (`b.gl`, saved) within `spacing` 18 tiles, unless a wall or line fort stands within the gap
    straight behind it (`behind`): 25 tiles where `near`, else 30 to 60 by `width` (thin land 30, wide 60). Walls join
    line forts within `link` 28 tiles, nearest first, at most two walls per fort, only if the wall's middle runs near the
    border, and never closing a triangle. Old walls and forts are left as they are (forts without `gl` aren't linked by it).
    Wall upgrades (step 3) as before.
- **Speed, round 27** (the owner's own lagging game, `tests/fixtures/owner-lag.txt`):
  - *Plane shadows:* `ctx.filter = 'brightness(0)'` per plane per frame (and the bombers' shadow, and the green tint of
    troops crossing water by themselves) cost a full extra drawing pass each: 11 planes in the air took ~55–100 ms of a
    ~100 ms frame zoomed out. Now `spriteShadow(img)` (a black silhouette made once, `shadowCache`) and
    `spriteTint(img, filter)` (`tintCache`). **Don't set `ctx.filter` while drawing the map**: make a tinted copy once.
  - *Route search:* `findRoute0`'s Dijkstra picked the next junction by scanning the whole list (`dist`) each time; now a
    heap (`HD`/`HO`/`HN`, ties broken by `ord` = order first reached, exactly the old scan's choice); `near` keeps the 5
    nearest with a stable insertion instead of sorting every junction.
  - *Bases → fortresses:* `garrisonRoute(b, f)` remembers `armyRoute` results (`garRouteMemo`), cleared when
    `graphSig(G)` (a fingerprint of every network line's points and of `NET`) changes; the network object is rebuilt
    often without changing.
  - *Walls:* `wallVer` now moves only when `WBLK`, `WSIDE` or `NET` really changed (`wallSig`), so remembered hauler
    ways (`landWay`, trade paths) aren't thrown away at every `markNet`.
  - *A real bug fixed (round 26's):* `WBLK`, `WSIDE`, `wallVer`, `wallSig` were one set for all worlds, so a world with no
    walls (Moon, Aries) wiped home's: home haulers then walked through walls until home's network was next redone. They
    are now kept per world (`stashWorld` / `useWorld`, made fresh in `genWorld`).
  - Checked with `perf_eq.mjs`: identical on the friend's game; on the owner's game identical to the published code
    with only that world bug fixed in it (the bug fix itself changes which way some haulers go).
  - Tools: `perf_prof.mjs` (CPU profile of drawing or steps, top functions) and `perf_parts.mjs` (each drawing part
    switched off in turn: what it costs).
- **Round 28:**
  - *Connect to road:* `PICK_REACH` (30), `besideRoad(b)`, `connectChoices(b)` (the dialog's two choices), `askConnect`,
    `pickTargets(b)`, `pickPlan(b, to)`, `PK` (picking state: `from`, `to`, `P`, `T`; not saved), `startPick`, `pickAt(x, y)`
    (from the top of `clickAt`), `confirmPick`, `cancelPick` (also from `cancelAll`/Esc), `pickHint` (`#pick-hint`, styles at
    the end of `style.css`), `drawPick` (after `drawWallFx` in the map drawing), `connectPick(a, to)` (the order, in
    `MP_ORDERS`; `connectToRoad` now also takes a tile). A picked road is a `game.connects` entry with `pick: true`
    (saved as a 4th element `1`); refs to roads out: `spurRef(c)` (`'p' + tile` for a picked one) and `spurBy(ref)` (used
    by `roadExpandAt` and `roadDelete`). `connectPlan` ignores the building's picked road when looking for the nearest.
  - *Ways for goods:* `WAY` (numbers), `fuelSec(C, r)`, `linkRuns(L, V)`, `haulSecs(C, a, b)` (`findRoute` time,
    remembered 30 s in `wayMemo`), `legScore`, `rideScore`, `bestWay(D, C, site, amt)` (→ `{ kind: 'land' }` or
    `{ kind: 'link', via: [{ a, b, end }, …] }`), `sendBy(D, C, i, res, imp)` (used by `sendImports` and
    `dispatchSupplies`); a consignment keeps its chosen links in `q.via` and `sendConsignment` follows it (falls back to
    `routesTo` if a link is gone). `rescueQuay(L, dt)` / `LINK_DEAD`, `L.deadT` (not saved).
  - *Upkeep:* tiers' `walk` beside `feed`; `v.riding` (set in `stepCars`), `v.moving` is now false while `v.wait` runs.
- **Round 29 (reusable rockets):** `setPadPaused` now calls `shuttleUnload(sh, C)` for a docked reusable rocket (load
  back to stock, plan and claimed shipping orders dropped). `shuttleAside(pi)` (order; `sh.state = 'aside'`,
  `sh.asideSeen`, handled at the top of the non-docked part of `stepShuttlesGround`; saved as `aside: 1|2`; drawn beside
  the pad). Settling: `SETTLE` (people 40, keep 20), `settleLoad(C, hold, how)` (`'wheat'`, `'build'`, `'all'` or a box),
  `shuttlePaid(sh)`, `halfBox`, `settleWhy(sh, w)`, `settleShuttle(pi, w, tx, ty, how)` (order; pushes a colony ship
  with `big: true`), `askSettleGoods` / `askSettleCustom` (`.settle-custom` inputs), and `startColony(b, w, rs)` /
  `pickColonySite` (with `game.colonyFrom.rs` it asks "Are you sure?" and calls `settleShuttle`). Freighters:
  `fillScarce(load, room, C, D)`, `worldTerritories(w)`, plan stops may carry `fwd` (a territory without a pad of its own:
  on landing the goods go on with `sendBy`). Greenhouse farm: only when `game.countries[before]` exists (a new colony).
  Pad card: the paused menu is built after "Make it a freight pad" (`setPadOnly`). Shuttles now also save `mk`.
- **Freight between worlds (v55):** `SH_SITS`, `padTaken(p, but)`, `freightPads()` (every world, every 5 s),
  `freightOwed(C)` (used by `stepFabs`: `owedR`, a `reuse` build with `auto`), `reachFrom(sh, a, b)`, `bestDelivery(sh,
  C)` (the world and territory most short of what C can spare; used by `planShuttle` from home and from other worlds);
  the `landed` step tows only to a free pad; `startLeg` times a trip with `worldGap(sh.w, w)`.
- **One-way rockets on every world (v54):** `!WORLD` checks removed from `fabKinds`, `fabWhy`, `padFree`, `fabHaulJob`,
  `stepFabs`, `runPadJobs`, the pad card (mode switch, status line, Fly the rocket, Let a one-way rocket use the pad, job
  list, colony ships); `padWants` gives a first rocket unasked at home only; `launchColony` uses `worldGap(WORLD, w)`;
  `colonyShipPos` starts a ship from another world at that world's body. Flights carry `f.w` (the world they left from):
  stepped over it (`stepSpace`), drawn only there (`drawFlights` also runs on other worlds), clicked only there, and
  `takeRocket` views it; navigation: `navPos(id)` / `navR` / `navName` (bodies in the sky of the world in hand, via
  `skyShift`; `'home'` = your home world), `navTrip` / `navList` work from the rocket's world; `makeStation` refuses away
  from home.
- **Round 30 part 7 (v53):** see "Trade" above; university upkeep: `UNI_COST`, `TECH_N`, `uniShare(land, techs)`,
  `uniBill()` (yours, every 2 s, all worlds), `perSec`, `stepNationUni` (pays from the nation's stock).
- **Round 30 part 6 (v52):** `CFG.research` (`slow`, `uni`, `uniGold`, `uniWheat`, `printing`), `UNI_GATE`, `myUni`, (v83/v84: `stepUniversity` pays from every territory of yours on the university's world by share of stock; gold in full, wheat as far as it goes: `uniWheatK` (share of the wheat paid lately, smoothed) sets `uniBonus()` = 1 + 0.15 × it; it closes without its gold or under half its wheat, and reopens at `UNI_REOPEN` 20 s of the gold and of half the wheat; the closed notice at most once in `UNI_TELL` 60 s, `uniToldAt`; `game.uniOff` / `setUniOn(on)` (in `MP_ORDERS`, saved as `space.uniOff`): closed by hand, no bill; `uniBill` charges the wheat on the surplus (production − people − `feedWheat`), `UNI_COST` 0.075 + 0.15 × progress; a nation's `n.uni` is now the share of wheat it paid (0.5–1) or false),
  `uniPaidAt` / `uniWorks()` (paid within the last 0.5 s), `anyUni()` (every world; used by `canBuild` and, every 2 s,
  for the research bar's words: `RS.blocked`, `RS.hasUni`), `stepUniversity(dt)` (from `tick`, with `stepFabs`),
  `stepNationUni(n)`, `pickTech(R, score, uni)`, `techMigrate(R)` (on load, also nations), building `university`
  (`BLD_CODE` 34, sprite in `SVG`), new techs `mechanics`, `printing`, `railways`, `refrigeration`, `radio`, `orbital`
  (with `techFx` notes); `station` and the steam train now need `railways`; Radio in the envoy's `wire`; Refrigeration in
  the storage line of the economy step; Orbital in `navList`. Station colours: `myCol` in `drawStations`.
- **Round 30 part 5 (v51):** `NAV` (count, reach, list), `navLeft`, `navCounting`, `navTrip(id)`, `navList(f)`,
  `navPick(id)`, `navArrived(f)` (from `stepFlight`), `navHud()` (`#nav-menu`, called each frame after `flightHud`; styles
  at the end of `style.css`); `f.nav = { t0, pick, open, fuel0, told, reopened }` (set in `launchRocket` when a computer
  exists; flights aren't saved); the dotted line at the top of `drawFlights`; `toggleEngine` and `stepFlight` refuse the
  engine while counting; the flight readout's `data-act="nav"` button.
- **Round 30 part 4 (v50):** megaprojects: `MEGA_BOOM`, `megaPause(k, on)`, `megaResume(k, pi)`, `megaBlowUp(k)`,
  `megaBringDown(k)` (all in `MP_ORDERS`), `megaHome(M)`, `askMegaCancel(k)`; new stages `'boom'` (`M.boomAt`, `M.frac0`)
  and `'down'` (`M.t`, `M.T`), and `M.paused` (all saved with the whole object); `stepMega` handles them; `megaFrac` /
  `dysonPower` know them; drawing `drawMegaBoom(sx, sy, R, e, ring)` / `megaBlast` from `drawDyson`. Pad jobs (just
  before `padJobText`): `megaOnPad`, `padJobsSync(b)` (keeps `b.jobs` in step with `b.supply` and the megaproject's pad),
  `padJobName`, `padJobAdd(i, job)` / `padJobMove(i, n)` / `padJobDrop(i, n)` (in `MP_ORDERS`), `padJobDone`,
  `runPadJobs(b, C)` (from `stepPads`, replacing its old supply launch), `padJobCard`, `askFreight`. `sendColony` now
  adds a colony job; `launchColony` launches; `colonyReady(b, listing)`; `stepMega`'s one-way branch waits for its turn.
  `b.jobs` saved in `sp.jobs` (one-time jobs only; standing ones are rebuilt). `padWants` counts a pad with jobs.
- **Round 30 part 3 (v49), rocket factories** (just before `stepPads`): `FAB` (times, queue max), `FAB_NAME`, `fabsOf(C)`,
  `fabState(b)` (`b.fab = { kind, q: [kinds], cur: { kind, auto }, t, st (one-way rockets ready), out, wait }`, saved as
  `fab` with rockets on haulers counted back into `st`), `fabKinds`, `padFree(p)`, `padWants(p)`, `fabCost`, `fabWhy`, orders
  `setFabKind(i, kind)` / `fabMakeOne(i)` / `fabCancel(i)` (in `MP_ORDERS`), `stepFabs(dt)` (called before `stepPads` in
  `tick`), `fabHaulJob` (step 1c2 of `carNextJob`: job `rocketHaul` `{ fab, pad, on }`, acts `loadRk` / `dropRk` in
  `carArrive`, undone in `dropCarJob` / `rocketBack`), `p.rkIn` (the hauler bringing a pad its rocket; not saved),
  `fabCard` (card), the factory branch and the OCCUPIED sign in `drawPadRockets`, `.occupied` / `.sel` / `.dim` in
  `style.css`. Shuttles on the ground waiting for a tow are now saved as such (`gr`, `at`). `stepPads` no longer builds
  rockets; `stepMega`'s one-way branch takes `b.rocket`. `orderRocket` / `cancelRocket` / `buyShuttle` remain as functions
  (used by `shuttleAside` and tests) but have no buttons.
- **Round 30 part 2 (v48):** `asExp` (set by `tilePath`), `landWay` (one 400,000 search), `v.reroute` (handled at the top
  of the moving part of `stepCars`, set by `aiDoRoads` for haulers whose `v.via` holds the relaid road), `onTop` in
  `drawVehicles`, button `tip` in `fillCard` (`.tipped` / `small`). **Give a new card button a `tip` when its words don't
  say plainly what it does.**
- **One saver per game (2026-11-29, v45):** right after `SAVED` is read at the top: `TAB_KEY` (`SAVE_KEY + ':tab'`),
  `TAB_ID` (made from the clock, **not** `Math.random`, which tests fix), written on every page load; `tabOwnsSave()`
  (called in `saveGame` just before writing): if another page has written `TAB_KEY` since, it sets `tabLost` and
  `noSave` and shows a lasting notice with **Reload**. Road lanes: roads out to buildings save their `lanes` as a 5th
  element of the `connects` entry (`[a, b, line, pick 0/1, lanes]`), and a road relaid after a war (`buildRoads` step 3)
  keeps the lanes it had.
- **Chips hauled, bubble habitats (2026-11-30, v63):** `stepChipFabs` puts chips into the factory's yard `b.buf.chips`
  (a full yard, `FLEET.car.store`, stops it: `b.full`), haulers fetch them with the ordinary pickup job (step 3 of
  `carNextJob`, any building with `buf`); `chipsWaiting(C)` counts chips still in yards, used by `chipHalt` ("stop at")
  and the storage check. Cobalt and silicon already came through collector yards (`HARVESTS`). Batteries are crafted
  from the Build menu (no building), so they're unchanged. Off home, settlements are drawn as **bubble habitats**:
  `bubble(sx, sy, r, z)` (one film bubble: clear fill, iridescent rim, glint, reflection) and `bubbleCluster(b, sx, sy,
  r, z)` (the big bubble and 2–4 small ones by `b.base`, joined by tunnels, the same for the same town from `b.i`), used by
  `drawDome` (close up) and `drawDomes` (zoomed out). The tech was already called Bubble Habitats (`domes`); texts that
  said "domes" now say bubble habitats (field names `dome`, `drawDome` kept).
- **The galaxy (2026-12-01, v66)** (just before the cutscenes): `GAL` (one module) = the preview page's galaxy made from
  `SEED` with its own random numbers (`build`, `CLS`, `TYPES`, `genSys`, `derive` / `classify` / `finish`), placed so the
  Sun's star sits on `sunPos()` + `skyShift()` (`solXY`, `starXY`, `bodyXY`, `kep`). Scale: 1 AU = `SUN.dist` tiles.
  `GAL.draw(z)` (from `render0` after the backdrop; returns at once when the view is under 1e-4 light years wide and near
  home), `GAL.tap(x, y)` (top of `clickAt`), `GAL.step(dt)` (from `frame`: the smooth flight `flyTo` (van Wijk & Nuij) and
  following; `lift()` puts the picked thing in the upper screen on a phone while the card shows), `GAL.stop` / `halt` /
  `nudged` (panning, pinching, the wheel), `GAL.close` (from `goHome`, `returnToMap`, `toggleMapView`), the card `#galcard`
  (made by the module; styles at the end of `style.css`), `showStar`, `showBody`, `fitSystem`, `fitBody`, `cutImage()`
  (the cutscene's galaxy picture; `cutGalaxy` returns it) and `solFrac()`. `CFG.zoomMin` is `1e-13` and `clampCam`'s
  reach is galaxy-sized. `skyFar` (set in `render0`): far out, `pill` labels of our own system aren't drawn.
- **The opening (v67)** (right after `CUT_SCENES`): `INTRO_KEY` (`localStorage` `gt-intro-seen`, set by the scene's
  `done`), `INTRO` (seconds), `INTRO_QUOTE` (`[from, to, text]`), `introView(a, b, f)` (zoom by scale, the middle moving in
  step with the view's width), `introEnds(S)` (`S.earth` = `cutPlanet(1)`, `S.galaxy` = round the black hole `SMBH`),
  `introEase`, `introQuote(g, t)`, `CUT_SCENES.intro`, `introWanted()` (not for a shared copy; not in a Playwright browser
  unless `?introtest=1`), `introPlay()` (from `start`, right after `checkFresh` is booked). `cutQueue` / `cutLater(fn)`: what
  would start while a scene plays waits for `cutEnd` (used by `tutStart`, `cutFromHost`, and `cutOnOpen` at start, which
  now decides from `wasCreative`, the creative mode the game was opened in). `checkFresh` waits while a scene plays.
  `GAL.draw` draws during the opening only (other scenes draw their own pictures), without star names; `pill` draws
  nothing during it.
- **The telescope (v73)** (right after `clampCam`): `SCOPES` (the five building types, in order), `SCOPE_SEE` (500 near,
  700 seen at level 2, 6 systems with planets at level 2, half, an eighth: *AI's numbers*), `scopeLevel()` (0–5: the best
  finished scope on world 0 by its `CFG.buildings[t].scope`; 5 in creative mode; worked out every 0.5 s; a toast when it
  rises), `solarReach()`, `zoomFloor()` (used by the wheel, the pinch and `keepInScope`), `keepInScope()` (every frame from
  `frame()`, not during a cutscene). `clampCam` now pans within the solar system (level 0) or the 500th star (level 1).
  In `GAL`: `s.dRank` (distance rank), `s.vis2` (the 700 seen at level 2: the 500 nearest, the black hole, then the
  brightest as seen from the Sun), `nearR`, `nOthers`, `lvl()` (5 during a cutscene), `seeStar(st, L)`, `seePlanets(st, L)`
  (0 none, 1 seen from afar, 2 full), `nearReach()`, `kindName(b)`, `infoOf(b)`, `showFar(b)` (the "seen from afar" card;
  `showBody` sends to it); `drawSystem` draws only the star(s) when its planets can't be seen; the galaxy's glow only from
  level 2. Exports `solXY`, `nearReach`. Placement: `canBuild` (home world only; one telescope). Tech `optics`.
- **The alien encounters' scenes (2026-12-02, v74, previews)** (right after `cutFitText`): `cutWorldName`, `cutCaravanRing(g, x,
  y, R, t, rev, ang, tilt)`, `cutFold` (space folding open), `cutMagsail`, `cutBeamDown`, `cutVelshari(g, x, y, h, t, talk, u)`
  (side view, facing left), `cutHiveRock(g, S, x, y, r, t, burn)`, `cutKraal(g, x, y, h, t, open)` (close-up), `cutSwarm(g, S, x,
  y, R, t)` (the stain and the bodies), `cutHazard`, `cutEnvoySpot` / `cutLandSpot`; texts `CUT_TEXT.vsLog`, `vsHere`,
  `vsGreet`, `vsSkin`, `krLanded`; scenes `CUT_SCENES.velshari` and `CUT_SCENES.kraal`; `cutPreview()` (from `start`, after
  `introPlay`): `?cutscene=velshari` or `?cutscene=kraal` (`&on=moon|aries`). Played in the game by `vsArrive` and `krLand`.
- **The alien encounters (2026-12-02, v75)** (just before the tutorial section, after the scenes):
  - *Common:* `AL` (numbers: `check` 5 s, `window` 600 s, `odds` per 10-minute window [0.1, 0.15, 0.25, 0.4, 0.6, 1],
    condition numbers, `warn` (telescope level → chances of none / 30–60 s / 1–2 / 2–3 / 3–5 min), `warnSpan`),
    `alState()` (= `game.aliens`, saved with the home world: `trades`, `wiped`, `vs`, `kr`, `hov`, `hovSeq`), `alTrade(n)`
    (from `doTrade`; sets `n.tradeP`), `alWiped(n)` (from `recomputeNations` when a nation dies; `n.lastBy` = `'P'` (set in
    `claim` when you conquer), a nation id (in the nation-vs-nation take) or `'K'` (the swarm)), `alHaulers()`, `alSettled(w)`,
    `alAllTech`, `vsReady()`, `alThinWorlds`, `krReady()`, `alRoll(E, ready)` (the chance; `E.since` counts only while ready),
    `stepAliens(dt)` (from `tickAll` with the envoys; co-op guest only updates the badges), `alSaveObj` / `alLoadObj`.
  - *Vel'Shari:* `VS` (all prices and numbers, AI's), `vsTrust()` (deals kept 1/2/4/6 → ★1–4), `vsC()` (the envoy's
    territory, home), `vsArrive()` (spot south of the main territory's middle, `cutPlay('velshari')`), `vsFocus`,
    `vsLeave(why)` / `vsBreak`, `vsKept`, `vsStep` (timber deliveries and grace, peace and pledge timers, rental end),
    `vsOnProvoke(n)` (from `provoke`), `vsOnNuke()` (from `explode`), `vsRare()`, `vsPrice`, `vsPay`, `vsPanel()` (the modal;
    `.vs-*` styles at the end of `style.css`), `vsAct` (buttons) → orders `vsBuy`, `vsBackOut`, `vsPledge`, `vsSellH`,
    `vsWhats`, `vsCallHelp`, `vsSeal(kind, haggle, nid)` (all in `MP_ORDERS`; `vsRemote()` = carrying out the friend's
    order on the host: no dialogs), `vsDeal` (the haggle question), `vsInfo`, `vsSellHaulers`, `updateWhats` (`#whats` in
    the top bar), `drawVelshari` / `drawVsRing` / `vsTap` (from `clickAt`). Hover-porters (not haulers, not saved as cars):
    `alState().hov` entries `{ id, w, x, y, st: idle|fly|space, cargo, job, act, t }`; `hovRent`, `hovRecall`, `hovSpare`,
    `hovJob` (a site's paid goods first, else the worst shortage another territory on any world can spare; one porter per
    shortage), `hovHome`, `hovStep`, `hovGo`, `hovArrive`, `drawHover`.
  - *Kraal:* `KRN` (numbers, AI's), `KR` (runtime per world: `m` (Uint8Array, 1 = swarm), `front` (tiles that may spread),
    `cv` / `img` / `dirty` (the 1-px picture), `count`, `budget`), `KRW` (the world in hand's map; set in `useWorld`, used
    by `freeLand` and `claim`, which refuse swarm tiles), `krMap(w)` (decodes `kr.maps` runs lazily), `krSaveMaps`, `krPix`,
    `drawKraalLayer` (after the border layer in `render0`), `krPick` / `krLead` / `krPlan` / `krWarn` / `krLand(K, first, P)`,
    `krSeed`, `krTake(w, i)` (your tile: unowned, building removed, settlement's people lost; a nation's tile likewise),
    `krClear`, `krCost` (water ×4, mountain ×2, walls: acid + 15% tunnel, a garrison or a nation's troops hold), `krSay`,
    `krStep` (eggs, a second hive-asteroid `K.next`, the help, per hive: `krSpread`, `krFight` (every 1 s: garrisons within
    10 tiles clear and bleed; creative: predation), `krAmbush` (every 2 s: haulers within 2 tiles; `v.egg`), `krMounds`,
    `krLaunch`), `krQueenDies`, `krCollapse`, `krBlast` (from `explode`), `krAttack(tx, ty, queen)` (order; an attack
    with `kraal: true`, handled by `krStepAttack` / `krEndAttack` from `stepAttack` / `endAttack`), `krHelp` / `krHelpStep` /
    `krHelpEnd`, `krFocus`, `krCount`, `krBadge` (`#kr-badge` in the top bar), `drawKraal` (bodies from zoom 5, mounds,
    queen-hive with its strength, the Vel'Shari's legions), `krTap(t)` (from `commandClick`: the card with Strike at the
    queen-hive / Send troops here). Queen: `hp` 400 growing 0.4/s to 3,000; `K.boost` = Ravenous Consumption (creative).
- **Launch missions (2026-12-02, v80)** (replaced the pad modes, the pad job list, freight pads, pausing a pad and the
  paused menu; the module sits where `padJob` used to be, just before the rocket factories): `game.mq` (one array, shared
  by all worlds, saved in the home save's `space.mq`; `game.mqSeq`; `game.mqSkip` = keys of AUTO missions taken off,
  not saved). A mission `m = { id, k: 'station'|'colony'|'supply'|'freight'|'mega', w | ws, at }`: `w` = the world
  whose pads take it (`ws` = several, for a megaproject's load: `megaWorlds`, worlds with your pads whose cost is within
  ×1.25 of the best: the Dyson by `SUN_AU` (home 1, Moon 1, Aries 1.52), the drive by `worldGap` to the world it's built
  round + 1); `at = { w, i, s: 'n' | 'x' }` while a pad holds it as NOW or NEXT; the array's order is the queue's order.
  Colony: `to, tx, ty, big, how`; supply: `st`; freight: `to`, `order` (a `game.shipIns` id), `auto`; mega: `m`, `n`
  (its load number, renumbered by `mqSyncMega`), `as`/`asT` (which rocket an 'any' mission settled on). Helpers:
  `mqAll`, `mqWorlds`, `mqOn`, `mqSlot`, `padNow(b)`, `padNext(b)`, `mqQueue(w)`, `mqById`, `mqFront`, `mqNeed(m)`
  ('one', 'reuse', 'any'), `padNeed(b)` (what the pad's NOW needs: 'one', 'reuse' or null), `mqReuseOk`, `shDocked(b)`,
  `shIdle(sh)`, `reuseFree(C, b)`, `reuseBuildOk(C)` (**the owner's stop rule**, v81: a reusable rocket is made only for a
  pad waiting for one, while the factories there are on and none of C's on that world is idle; no cap by the number of
  pads), `reuseComing(w)` (flying there + recall missions to it), `mqRecall(w)` (option b: an idle rocket on another world
  that can reach w gets a recall mission `{ k: 'freight', recall: true, rs }` at the top of its world's queue; tried
  in `stepFabs` before a new one is built), `fabOff(w)` / `setRocketFabs(w, on)` (one switch for every rocket factory
  of yours on world w: `game.fabOffW`, saved as `space.fabOff`; off: `stepFabs` skips them with `wait = 'switched
  off'`, a half-built rocket keeps its progress, `recomputeBuildings` counts no power), `mqName`, `mqIcon`, `mqDetail`, `k10`.
  Orders (in `MP_ORDERS`): `missionAdd(m)` (station or colony), `missionMove(id, w, i, before)` (into pad i's NEXT on
  world w, or before mission `before`, or to the end; never into NOW), `missionDrop(id)` (a mega load pauses the
  project; an AUTO one is skipped for `MQ.skip` 90 s); `mqGone(m)`. Each pad (from `stepPads`): `padSlots(b)` (NEXT moves
  up to NOW; the first queue mission for this world fills the gap), `missionStep(b, C)` (sets `b.mWhy`; one-way: station
  → `orderStation`, colony → `launchColony`, supply → `launchSupply`, mega → `megaLaunch(k, b, null)`; reusable: a one-way
  rocket there goes back to the factory's count, big colony → `settleShuttle`, mega → `megaLaunch(k, b, sh)`, supply or
  freight → `planShuttle(sh, m)` + `shStart(sh, P, C)` with `sh.mission = m.id`, `m.sh = sh.id`; the mission is over when
  that rocket flies), `mqRelocate(C)` (every 2 s: an idle reusable rocket of C is towed to a pad whose NOW needs one).
  Global, every 5 s from the home tick (`stepMissions`): slots on pads that are gone go back to the top; `mqSyncMega`,
  `mqGenSupply` (a station that `stationWants` something, with a computer), `mqGenFreight` (`game.shipIns` orders at
  once; and, v81, sharing between worlds: `MQF`, `techShare()`, `rocketSurplus(w)` (idle rockets beyond one), `shareNeed(a,
  b, mk)` (a territory of world a with a good at 60%+ of its storage while one on world b is under 30%); per pair of
  worlds a wait `MQF.base` 300 s × √(trip/30) ÷ (0.5 + 1.5 × techs share) ÷ plenty (1 to 3) ÷ (1 + surplus), the clock
  in `game.mqLast` (not saved; starts when first looked at); up to 1 + surplus missions per pair (max 4); a world with 2+
  spare idle rockets also sends one (`bal: true`) to a world with fewer rockets per pad). `planShuttle` lets recall and
  `bal` runs fly with whatever the far world is scarcest of, even nearly empty. `stepMega` no longer launches (its launch is `megaLaunch`; one load on its way up at a time); `startMega` /
  `megaResume(k)` / `megaPause` reset `mqAt`. `planShuttle(sh, m)` now plans one mission (station: up then down; an order;
  or `bestDelivery` to `m.to`); the ground step no longer plans runs by itself. The stepFabs demand: one-way rockets for
  pads whose NOW needs one, reusable ones for pads whose NOW needs one (less those idle, landed or being towed, and only
  while `reuseBuildOk`). Landed rockets are towed first to a pad whose NOW needs a reusable one. Fly the rocket
  (`launchRocket`) turns NOW into NEXT (that NEXT goes to the top of the queue). Card: `padCard(b, C, lines, btns)` (the
  generic lines go under `<details class="mq-info">` ⓘ, `PADINFO` keeps it open), `mqBind` (✕, dragging by `.mq-grip`:
  `MQD`), `mqStatus(b, m)`, `sheetModal(title, sub, rows)`, `buildSheet(b)`, `colonySheet(b)`, `askColonyKind(b, w)`,
  `bigColonyWhy(b, w)`, `askSettleGoods(b, w)` / `askSettleCustom(b, w, hold)` (the big settler ship's goods),
  `startColony(b, w, { big, how })`, `pickColonySite` (adds the mission), `sendColony` (now only adds a mission).
  `fillCard` doesn't rebuild the card while a finger is down on it (`CARD_HELD`, at most 4 s) or a mission is dragged.
  Styles `.mq-*`, `.sh-*`, `#bc-btns button.blue` (end of `style.css`). Old saves: `sp.jobs` → `mqLegacy` → the queue;
  `b.supply`, `b.paused`, `b.shuttleOnly`, `b.rocketQ`, `b.jobs` are no longer read or saved. **Removed:** `padJob`,
  `padJobsSync`, `padJobAdd/Move/Drop/Done`, `runPadJobs`, `padJobCard`, `padJobText`, `askFreight`, `setPadOnly`,
  `setPadPaused`, `stopPadSupply`, `setPadSupply`, `orderRocket`, `cancelRocket`, `freightPads`, `freightOwed`,
  `stationOrder`, `padClick`, `megaOnPad`. (The bullets below for rounds 26, 29, 30 parts 3–4, v54 and v55 describe
  the code before this.)
- **Climate, seasons, weather, disasters and events (2026-12-02, v79)** (one section just before the tutorial section,
  banner "climate, seasons, weather, natural disasters and events"; design and science in `weather.html`):
  - *Map rules:* `CLIM_NEW` (top, beside `elev`: home maps made from now on use the climate rules; a save's `climMap` flag
    keeps an older map's rules; a multiplayer guest takes the host's via `hello` and localStorage `gt-clim-<room>`, reloading
    once), `VEG` (home only, new maps: biome inside grassland; `VEG_NAME` 0 grass, 1 rainforest, 2 savanna, 3 temperate forest,
    4 taiga, 5 tundra, 6 dry scrub; `VEG_FOREST`, `VEG_HARSH`, `VEG_WHEAT`, `VEG_SPEED`, `VEG_SOW`, `VEG_COL`, `vegAt`,
    `vegColor`, `vegSowable`), `climDryness(inside, polar)` (dry belts, distance inland, rain shadow along the band's wind,
    moisture noise; the driest `CFG.desertShare` of land is desert) and `climVegetation(D, cut)`, both from `generateTerrain`
    (home only, `!WORLD && CLIM_NEW`; no `rng` calls, so older maps come out exactly as before). The forest deposit spec
    takes `(b, i)` (`sp.ok(biome[i], i)`); `chooseSpawn` avoids `VEG_HARSH`.
  - *Climate:* `CLIM` (numbers), `CLIMW` / `climOf(w)` (tilt, year against Earth's, air), `CL` (state, saved with home:
    `t0` clock start, `dis`, `next`, `evNext`, `landEd` [w, tile, biome, scar, until], `craters` [w, x, y, R], `deps`
    [w, type, tiles], `fx` (ash, rich soil, bumper, pests: `{ w, x, y, r | c, farm, until }`), `seq`, `comet`, `strike`,
    `solar`, `bolts`, `gdustOn`), `climT()`, `latOf(y)`, `isNorth(y)`, `BANDS` / `bandOf(lat)`, `seasonPhase(w, t)`,
    `seasonAt(y, w, t)`, `warmthAt`, `seasonLeft`, `snowLat`, `SNOW_BAND`, `SEASON_WHEAT` / `seasonWheat(y, w)`,
    `climFxAt`, `climFarm(b, C)` → `b.climK` (each farm, every second; used in the wheat rate in `tick`), `droughtK`,
    `nationWheat(n)` (nations' harvest), `winterWar(n)` (in the nations' war roll), `winterK(x, y)` (in `stepAttack`),
    `sowSeason(b)` (in `stepSowing`). `SCAR` (home: 1 lava rock, 2 burnt forest, 3 crater floor; `scarN`, `SCAR_COL`,
    `climScarRaw`, `climScar`, `climLand`), `climEdits(w)` (re-applies craters, land changes and deposits: from
    `climLoadObj` for home and the end of `genWorld` for others), `stampCrater` / `stampCraterQuiet`.
  - *Weather:* `WX` (kinds and effects), `WX_SPAWN`, `WX_MAXLIFE`, `wxMake(w, k)` (from the seed, the slot and the land:
    the same for both players and after a reload), `wxNow(s, t)`, `WXS[w]` (systems), `WXG[w]` (coarse map, 16×16 tiles:
    `off`, `on`, `farm`, `air`, `airJ`, `sea`, `rain`, `any`), `wxStepWorld(w)`, `envK(px, py, i, onRoad)` (in `moveAlong`:
    haulers and troops), `wxCell`, `wxVessel(L, V)` and `L.frozen` / `portFrozen(L)` (in the vessels' speed in `tick`),
    `terraFrac(w)`, `oceanNear`.
  - *The step:* `climTickAll(dt)` (from `tickAll`, once a second): every world's weather, farms' `climK`, frozen ports,
    lightning-struck plants back on (`b.zapped`, counted out in `recomputeBuildings`); then (not on a co-op guest)
    `disStep`, `wxSevere`, `evStep`; `climFxExpire`, `updateSeason`.
  - *Disasters:* `DIS_NAME`, `DIS_ICON`, `NO_DMG`, `disOn()` (not Peaceful), `solarDown()` (in `compOf`), `shielded()`,
    `climHit(b, how)` (damage: a repair site `b.site = { type: b.type, repair: true, cost }` of `CLIM.repair` of its price in
    stone and wood, carried by haulers and built by the crew like any site; `cancelSite` keeps a repair's building; a
    settlement gets `b.dmg` and loses people, and mends as before), `climWreck(b)`, `climHurtNations`, `climNear`,
    `climSpot(w, pred, spread)`, `disChoices`, `disStep`, `disGap`, `scopeWarn`, `disStart(k, w, at)`, `disTell`,
    `disFocus`, `disRun`, `disStrike`, `placeName`, `windDir`, `volcanoes()` (`VOLC`), `volcStart` / `volcFlow` / `lavaTile`,
    `coastD` (`COAST`), `floodStrike`, `wallShield`, `flam`, `fireStep`, `burnOut`, `fireTroops(id)`, `droughtCreep`,
    `meteorHit`, `quakeSpot`, `faults()` (`FAULTS`), `distToSeg`, `wxSevere` (hurricanes, tornadoes, storm surge, lightning).
  - *Events:* `evStep`, `evRun(k, C, X)`, `climResearchK()` (in `researchTick`), `struck(cid)` / `carHalt(v)` (in
    `stepCars`: strikes, and self-driving and electric haulers in a solar storm).
  - *Drawing and screens:* `CLMASK` / `climMasks(w)` (snow, autumn forests, the bands), `drawWorldRows`, `drawWorldCap`,
    `drawImgPart` (only what's on screen), `drawClimateLayer` (right after the terrain in `render0`), `CLIMV` /
    `toggleClimateMap`, `drawClimateLabels`, `WX_COL`, `drawWeather`, `drawRain`, `drawSnow`, `drawHurricane`,
    `drawTwister`, `drawBolt`, `drawDisasters`, `drawAurora` (after `drawKraal` in `render0`); the badge `#season`
    (`updateSeason`, made in the top bar; styles at the end of `style.css`) opens `showForecast()` (`.wx-body`);
    `dirWord`, `portFrozenHere`. Saving: `climSaveObj` / `climLoadObj` (home save `clim`, map flag `climMap`), a repair
    site's `repair` flag in the building's saved site; co-op: `climRemote(o)` from `mpApply`.
  - *Building and techs:* `granary` (`BLD_CODE` 40, sprite in `SVG`, `store` 150, counted as `c.pw.granaries`, added to
    wheat storage); techs `meteorology`, `seismology` (after Radio), `quakeproof` (Electronics + Seismology), `weathersat`
    (Spaceflight + Meteorology), `shielding` (M.C.C.S.), with `techFx` notes and `GAME_BRANCH` entries in `techs/tree.js`
    (the red Meteorology idea was taken out of `IDEAS`). The C.A.I.S. builds a granary in autumn (in `aiDoBuild`).
- **Smaller Moon (v66):** `WORLDS[1].shrink` (0.83), `shrinkOf(w)`, `DISK_R0` (home's disk radius; `useWorld` sets
  `DISK.R = DISK_R0 * shrinkOf(w)`), `terrainFinish()` (the tail of `generateTerrain`), `shrinkTerrain(k)` (from
  `genWorld`: resamples the map towards the middle), `migrateShrink(sv, sw, w, k)` (from the top of `loadGame`, for a
  world saved before; the save's world carries `sk` = the shrink it was saved with).
- **Multiplayer** (end of file): `MP` (role, style, connection), PeerJS (or `tr=bc`, a test channel inside one
  browser), `MP_ORDERS` (player orders, wrapped by `mpWrap`), `MP_HOST_ONLY`.
  - **Starting and joining:** `mpSetup` (Host a game / Join a game) → `mpHostSetup` → `mpHost`, or `mpJoinSetup` →
    `mpJoin`. Both end by reloading the page with the URL parameters below. **Game codes** (`mpMakeCode`,
    `mpReadCode`, `mpCodeSeed`, alphabet `MP_ABC`): 6 characters; the first five are random and name the room (the
    map seed is a hash of them), the sixth holds the style and the mode (`MP_MODES`). The code **is** the room name
    (`MP.room`), so nothing has to be exchanged before the two connect. Old-style links (`?join=...`) still work, and
    the waiting room still offers one.
  - **The line:** `LINK` (state) and `MP_NET` (timings, in seconds). `mpPeer` signs in to the matchmaking service,
    `mpDial` (guest) calls the host's room, `mpWire` hooks a connection up, `mpOnData` receives, `mpDrop` lets go of
    a dead one, `mpLost` / `mpUp` / `mpBanner` tell the player. **`mpWatch` runs once a second and drives every
    retry**: heartbeat (`ping` every 2 s), a line is dead after 12 s of silence (5 s after the page wakes up) or when
    ICE says failed, the guest redials by itself, either side signs in again if the matchmaking service drops it.
    The host accepts the newest connection from the same friend (`MP.cid`, kept in localStorage `gt-mp-cid`) and
    answers `full` only to a stranger while the friend's line is alive. Messages: `join` (first time, or after the
    guest reloaded) → `hello`; `rejoin` (the line dropped, pages still open) → `back` (co-op: with a snapshot); a
    `hello` to a guest that is already in (the host reloaded) is taken as a reconnection, never as a fresh start.
    `mpBusy` holds big updates back while the last one is still going out. `mpAwake` asks for a screen wake lock.
    Co-op: the guest's `tickAll` waits while `LINK.up` is false. Rivals: after `MP_NET.grace` (45 s) without the
    friend, the host's computer runs their nation.
  - **Co-op:** the host's browser runs the world; the guest's shows it (`mpSnapshot`, `mpApply`, `toGuestView`) and
    sends its orders to the host.
  - **Rivals:** the `RIV` module. Each browser runs its own full realm. Each side sees the other human as a nation
    in slot `MP.nid`. Every 2 s the host sends `rivWorldMsg` (the world, the computer nations, what the guest lost)
    and the guest sends `rivRealmMsg` (its land, buildings, stats, damage dealt). `rivApplyWorld`,
    `rivApplyRealm`, `mirrorBuildings`, `rivSyncWars`, `rivOffer` / `rivOnOffer` (trades and peace between the two
    humans, with counters), `rivStart` (the guest's first join). The guest's save key is `game-trial-mp-<room>`.
  - **When you add a player action, add it to `MP_ORDERS`** (unless it is host-only), and check it works for the
    guest in both modes.

### URL parameters
`?seed=N` (map seed) · `?mode=peaceful|easy|normal|hard|murder` · host: `?mp=host&style=rivals|coop&room=X` ·
guest: `?join=X&style=...` (X is the game code when the game was started from the Host screen) · `&tr=bc` (tests:
connect two tabs of one browser instead of over the internet) · `&ps=host:port` (tests: use a PeerJS matchmaking
server of your own, see `tests/r17mp.mjs`).

---

## 4. Design decisions the owner has already made (keep them)

These came from the owner's own answers. **Do not change them without asking.** Where a number was **chosen by an
AI** (the owner gave only the rule), it is marked *(AI's number)*: you may suggest a different value, but ask first.

### Hauling and logistics
- **Haulers never change shape.** A porter never turns into a boat. Goods between your territories go: the sending
  territory's hauler carries them to its port (station, airport) → they wait on the quay → boat (train, plane) →
  far quay → a hauler of the receiving territory takes them to where they're needed. Overland (walked all the way)
  only when that scores better than the link (round 28: `bestWay`, see Round 28 below); trains run over land too.
  Across water with no link between them: no import; the game tells the player what to build. Automatic supplies
  between linked territories use the same chain and the same choice.
- **Riders:** if the receiving territory has no haulers at all, one hauler boards with the goods and stays there. Never
  a territory's last hauler, and only one on its way at a time. The owner said **no** other automatic transfer of
  haulers between territories.
- **Haulers ride boats and trains only when they absolutely must.** Inside one territory, a hauler rides a train only
  if it is needed very far away with no road there, and a rail stop is much closer (*AI's numbers*: 60+ tiles away,
  40+ tiles off-road, rail option at most half the off-road distance). Goods may still go by train without a hauler
  riding: the hauler sets them down at the station.
- **How much each model keeps to roads** (`stick` in `CFG.fleet.car.tiers`): porters cut across country freely (the
  owner wants the porters' old behaviour kept); each better model sticks to roads more; self-driving haulers follow
  roads to the point nearest their goal and only leave the road there. *(AI's numbers: porter 1, handcart 1.3, horse
  1.6, carriage 2.2, caravan 3, truck 5, electric truck 9, self-driving 30.)* Getting to a port uses the same logic,
  and any port works (it doesn't need a road to it).
- **A hauler bought at a settlement appears at that settlement**, is paid for by that territory, and first serves the
  building sites around it (*AI's number*: for 60 s), then goes wherever it's needed.
- **Vehicle upgrades go one model at a time**, never skipping (creative mode may skip). After paying for one, the
  player can order the next at once. Each vehicle pays for every model it climbs, when it next calls at a settlement
  or hub.
- **A road running over or beside a resource building counts as connecting it**; haulers stop on the road there to
  load or unload, then drive on.
- **New roads between settlements are laid straight.** The owner said: don't swing new roads past buildings; leave
  that to the in-game AI (below).
- **No vehicle ever carries more than its capacity.** Big loads take several trips. A few haulers help on one job but
  not close to all (*AI's number*: up to 2, or 40% of the territory's haulers if that's more).
- **Capacities** (current values) are proportional to real life, within ranges the owner set. The owner set the
  ranges; the values inside were fitted by an AI to real-world cargo ratios:

  | Road | Cargo | Allowed | | Sea / air / rail | Cargo | Allowed |
  |---|---|---|---|---|---|---|
  | Porter | 10 | 10–15 | | Sailboat | 30 | 30–60 |
  | Handcart | 16 | 16–28 | | Galleon | 60 | 60–140 |
  | Pack horse | 22 | 22–45 | | Steamship | 185 | 90–320 |
  | Carriage | 60 | 36–80 | | Diesel freighter | 650 | 140–650 |
  | Caravan | 140 | 50–140 | | Container ship | 1,500 | 220–1,500 |
  | Truck | 250 | 60–250 | | Propeller plane | 40 | 40–90 |
  | Electric truck | 400 | 75–400 | | Jet | 220 | 70–220 |
  | Self-driving hauler | 800 | 95–800 | | Wide-body freighter | 550 | 120–550 |
  | | | | | Steam train | 220 | 220–600 |
  | | | | | Diesel train | 1,100 | 320–1,200 |
  | | | | | Electric train | 1,750 | 460–2,500 |

  Do not go outside the "Allowed" range without asking.
- **Load and speed:** a vehicle goes faster the less it carries and slower the more, and a full load must always move
  the most goods per trip. *(AI's numbers: empty 125% speed, full 65%, in `loadSpeed`; for haulers and for boats,
  trains and planes.)*
- **Traffic:** busy roads slow haulers down, and a road that stays jammed gets a **second lane** (owner's choice: a
  second lane, not a parallel road), built automatically and paid in stone by its territory. *(AI's numbers: about
  one hauler per 3 tiles per lane at full speed, slowing to 40% at worst; 0.5 stone per tile.)*
- **Quays** have a storage limit that should almost never be reached (owner: "very very high"); beyond it, goods wait
  at home. *(AI's number: 20,000.)*
- **Timetables:** boats, trains and planes keep a schedule, but wait a little if they're not full and goods are
  actively on their way to them; they never wait past a limit, and leave on schedule if full or nothing is coming.
  *(AI's numbers: 3 s stop, up to 15 s more.)*
- **Upkeep:** porters, horses and drivers eat wheat; trucks use oil; electric vehicles use power; **troops eat wheat**
  too. **Moving haulers eat more than standing ones** (owner, round 28): `feed` = wheat a second standing (also while
  loading, being refitted, or riding a train), `walk` = while moving. *(AI's numbers, wheat a second standing / moving:
  porter 0.007 / 0.02, handcart 0.007 / 0.017, pack horse 0.018 / 0.045, carriage 0.018 / 0.04, caravan 0.027 / 0.065,
  truck and electric truck 0.008 / 0.012 (the driver), self-driving 0; before round 28 it was one rate, 0.012 to 0.045;
  `mw` per model in `CFG.fleet.car.tiers`; troops 0.004 wheat per unit per second in `CFG.military.feed`.)*
- **Planes fly straight lines at any angle**, not a tile-by-tile zig-zag.
- **Top bar:** with more than one territory, each resource shows the selected territory's own stock in small type
  under the total (when zoomed in: the territory under the middle of the screen).

- **Request porter** (owner's rule, 2026-11-26): a settlement's card has "Request porter"; after Confirm, one of the
  player's haulers journeys to that settlement from the **nearest area with an abundance** of haulers; if there is no
  abundance, from the area where haulers are **least needed**. If necessary it takes a boat, train, plane or rocket,
  preferring the cheaper one (owner: boats over planes, trains over roads). This is the player's own order, so it does
  not break "no other automatic transfer of haulers". *(AI's choices: "abundance" = a hauler standing idle with nothing
  on its back; "least needed" = the territory with the least goods waiting per hauler (`carNeed`), and that hauler
  sets down its load first; never a territory's last hauler; a hauler already based at that settlement doesn't count;
  link weights rail 1, sea 1.2, air 3; the button is named after the current model, "Request handcart" etc.)*
  **Exception to "haulers ride trains only when they must"**: a called hauler takes the train inside a territory
  whenever it is at least 20% quicker than the road (AI's reading of "trains > long roads, trains > short roads";
  *AI's number*: 20%). The owner was told about this exception and approved publishing it (2026-11-26) without
  answering the question directly: confirm with them if it ever comes up.
- **Upgrades happen whenever an empty hauler stops in a settlement** (owner's rule, 2026-11-26): "if their inventory
  is empty and they go into a settlement, they stop for a few seconds and get upgraded before moving on", also in the
  middle of carrying things back and forth. *(AI's number: 2 s per model, as before.)*
- **Hiring troops and buying haulers can be imported for** (owner, 2026-11-26), like buildings: asked first; the
  purchase happens when the goods arrive. *(AI's choices: the troops' price is the one shown when the player asked;
  the goods are kept aside for the purchase, so a full store can't swallow them.)*
- **Messages must fit the situation** (owner, 2026-11-26): with one territory, nothing may say goods "will be shipped
  in". Check new messages against: one territory or several, a way across or none, another world or not.
- **"Connect to road" must be offered on mining rigs** (and every other building off the road). *(AI's choices: it
  looks 30 tiles for a road or settlement, then up to 90 (`CFG.roads.connectFar`); when no road can be laid the button
  is shown greyed with the reason. The owner's report could not be reproduced on a rig near a road, where the button
  did appear; the far-away case is the one that was fixed.)*

### Troops
- Moving troops between your territories (from a fort or base card): Transfer → how many → choose a territory (listed
  by planet and moon) → confirm. Other worlds go by rocket.
- **Across water, troops march to their port and board a real boat** on the sea route, then march on from the far
  port. **Mechanized infantry and later troops** (needs Electronics) may cross without a boat, but only when no boat
  is free: they stop at the port for a few seconds to convert, are **drawn green**, and are **slow**. Earlier troops
  wait on the quay for a boat.

### Trade and diplomacy
- Trades with computer nations go through ports: goods wait on a quay between the porter and the boat. With your own
  port, your haulers carry outgoing goods to it, and incoming goods land there for your haulers to bring in.
- **Proposals go by courier** (round 30): a courier is seen on the map; they decide when it arrives and the answer comes
  when it's back; with a computer, instant message and a reply a few seconds later. A war between you and them in between
  does not block it (owner said no). *(AI's numbers: 10 tiles/s, 2–40 s each way, 4 s reply; it was 2 to 25 s in all.)*
- **Every answer is one of three: acceptance, refusal, or counter-offer.** A counter-offer can be accepted, rejected
  or countered back. This is for everyone: the player, computer nations (their offers to you always have a Counter…
  button; for a demand, you offer to pay less) and both humans in Rivals. (Computer nations trading with each other
  happens out of sight, so there's no counter step there.)

### The in-game AI (C.A.I.S.) and roads
- **Road restructuring** (an in-game AI command): it weighs each of your roads as a whole against every building that
  needs hauling, and relays a road only when the new shape serves them clearly better overall: swinging past
  buildings where that costs little, staying straight where it wouldn't. Bends must look realistic (*AI's number*:
  at most 50° per swing). How much longer it may make a road grows with its compute: from **20% longer than the road
  as first laid, up to 50%** with enough data centers and power (owner's numbers; `aiRoadStretch`). It checks again
  whenever buildings are added or removed.
- **Spur roads** (short roads out to buildings that no road can be bent to reach): only if the player switches on the
  setting under that command. **Off by default**, and paid in stone.

### Sound
- The sounds are the owner's own recording, cut into `sounds/` (files: `porter`, `handcart`, `horse`, `wagon`,
  `truck`, `autohauler`, `fight`, `worker1-1` … `worker1-6`, `worker2`, `worker3`, `worker4`). The owner approved the
  cuts. `handcart` is the second half of the wagon sound (owner's choice).
- **Which sound where** (owner's choices): porter → porter; handcart → second half of the wagon sound; pack horse →
  horse; carriage and caravan → wagon; truck → truck; **electric truck → silent**; self-driving hauler ("highest
  level truck") → autohauler. Boats, trains and planes: silent for now.
- **Only moving vehicles** make sound (not parked, loading or riding a train).
- **Fighting:** only land battles fought by troops, and only when you're zoomed in on them: your attacks, raids on
  you, and computer nations fighting each other. **No sound in space; missiles make none.** One fighting sound for
  every troop type, for now.
- **Zoom:** full volume only when fully zoomed in; fades more and more as you zoom out; inaudible before buildings turn
  into map icons (owner's rule). *(AI's numbers: silent at or below zoom 13 (icons begin below 10), full at 40, curve
  1.6.)*
- **Clutter** (owner: "great idea, feel free to add other ideas"): one voice per kind of sound; the 3 nearest the
  middle of the screen set its loudness and left-right position; a compressor keeps several kinds at once from
  getting harsh; loops start at a random point with a tiny random speed change. *(AI's numbers: 3 nearest; middle of
  screen loudest, edges 35%.)*
- **Builders** (the little animated workers at a construction site): they talk **only while building** (not while
  waiting for materials) and **only when tapped** while you're **mostly or fully zoomed in** *(AI's number: zoom 25
  or more)*. Each builder keeps his own count: each tap plays one of the six short replies at random until all six
  are used, then `worker2`, then `worker3`, then `worker4`; after that he is silent. The count never resets for that
  builder; another builder starts from the beginning; when the building is finished the builders are gone. A tap
  while he's still talking is ignored. A 💬 shows over a builder while he talks.
- **Mute:** a small speaker icon next to "Do not touch" in the Command panel. **The game starts muted every time it
  is opened** (the setting isn't saved). No volume slider (owner: the phone's volume is enough).
- Gaps between loop repeats are minimised (owner's request) by crossfading each loop's end into its start.
- Multiplayer: each player hears only their own screen and has their own mute.

### Tutorial
- **Offered on every new world** (including someone's very first visit) and to the **second player when they join**.
  No "don't ask again" option: the owner wants it simply very easy to skip. The first card offers **Start the tour**
  or **No thanks** (No thanks closes at once; *AI's choice*: declining the offer isn't treated as skipping mid-way).
- **Style** (owner's choice): guided steps that ring the real button or map spot, on cards with pictures (the game's
  own sprites). **Next** and **Back** on every step.
- **Skip tutorial** is on every step and **asks first** ("Skip the tutorial?" Keep going / Yes, skip).
- **Pausing:** single player pauses while the tutorial is open; **multiplayer keeps running**.
- **Content:** a **core** tour of the early game (17 steps since round 19), then an optional **Advanced** part (12 steps since 2026-12-02: round 29's 11 and "Seasons, weather and disasters") offered at
  the end of the core. Written **simply and humorously** (owner). **Creative mode and sound/mute are not in it**
  (owner excluded them).
- **The 📖 book button** sits next to the speaker and "Do not touch" in the Command panel and always **starts again
  from step 1** (owner's choice).

### Multiplayer
- **Rivals:** the second player has a full realm of their own, with everything the host has except creative mode.
- **Co-op:** both players command one shared empire.
- **Host a game / Join a game** (owner, 2026-11-26): after Multiplayer, two options. Host: choose all the settings,
  press Start game, a code is generated, and the game does not start until the other player joins. Join: type the
  code and you are taken into that game. The owner asked for **most of the effort to go into making multiplayer
  stable** (it "often would not connect or work properly"). *(AI's choices: 6-character codes; the link is still
  offered as a second way in; all the timings in `MP_NET`.)*

### Round 18 (2026-11-27): taking things down, roads, bridges, placement, market, space gear
The owner answered every question ("push through"; numbers marked *AI's* were left to the AI).
- **Deconstruct** any finished building (owner): "Are you sure?" listing what comes back. Refund: **half of everything
  paid for all its upgrade steps** (`paidFor`); the building is removed completely. The refund waits at the site as a
  yard job for a hauler to carry to the nearest settlement; then a dust cloud for **3 to 5 s** by how advanced it is
  (*AI's split*: by the tech's place in the tree, under 30% → 3 s, under 60% → 4 s, else 5 s; `razeTime`). While it
  comes down it no longer works (`underway` is true for `b.raze`). Allowed in war and in creative mode. Computer
  nations never deconstruct buildings; the in-game AI didn't either until round 26, when the owner let it take down
  extra collectors (see Round 26, item 6).
- **Settlement:** its goods (its `b.inv` share) are carried to the other settlements first; its people move to your
  other settlements with room (this territory first, then others on the world; the rest leave: owner answers 4a, 5a);
  its roads stay. The **last** settlement of a territory may go: the land stays yours, empty.
- **Fortress/base:** its troops march to the nearest fortress or base of the territory; with none, to the settlement
  nearest an enemy (at peace: the nearest nation), where they stay as its garrison: settlements with troops count in
  `garrisons()` (they defend, and offer Transfer troops), cap 3× a base's (*AI's number*).
- **Port/station/airport/launch pad:** its vehicles move to your other routes of that kind; with none they wait unused
  (`game.idleFleet`, drawn where they stopped). A plane in the air when your **last airport** goes: **13% survive**
  (owner's number), sit on the ground, can be tapped and scrapped for half a new plane's cost, and are towed at a
  porter's pace to the next airport built. Rockets docked on a deconstructed pad wait for another pad.
- **Rockets whose landing pad is gone** (any cause): another landing pad on that world; else fly back to the world
  they came from (once); else land on open ground with **2% (Mk I) to 10% (Mk IV)** survival (owner), plus a C.A.I.S.
  bonus by the **power it draws** (owner: quantity, not share), **up to 30%** in all (*AI's numbers*: Mk II 5%, Mk III
  7%, +0.1% per MW, all worlds' C.A.I.S. together; `RLAND`, `landChance`). Crashing loses cargo and passengers.
- **Abort** a site (owner): "Are you sure?" **without** listing resources. Delivered materials come back at **half**
  (`razeRefund`); paid-but-not-yet-carried goods go straight back to stock (*AI's reading*: they never left the
  settlement); loads on haulers are set down at the nearest settlement (stored on arrival); rush gold is lost.
  Aborting an upgrade keeps the old building (`b.raze.keep`).
- **The C.A.I.S. guards itself** (owner): while it is a C.A.I.S. with 100% of the energy share (`aiGuards`), Deconstruct
  makes it speak instead: 11 escalating warnings (`AI_WARN`, written by the AI at the owner's request), then a verdict
  on the player's game (`playStyle` / `aiVerdict`): an insult about running out of a resource, a neglected important
  tech, land lost in war, or famine; or, for a good player, grudging respect and "I will be good. Please don't kill
  me." After an insult every further try gets "There is nothing you can do to me." After respect the button works:
  each click shows the plea with **Spare it** / **Flip the kill switch** (= deconstruct). *(AI's choices: 5 verdicts
  in all, 4 insults + respect, owner asked for "five"; thresholds: a resource missing 4+ minutes, an important tech
  skipped while 4+ later ones are done, 60+ tiles lost, 2+ minutes of famine; stats in `game.style`, saved; the talk
  state is in `b.ai.talk`, saved; in co-op each player's dialogue counts on its own screen.)*
- **Roads** (owner): tap a road (zoom 3+): it turns **bright green**, with **Expand** (one more lane, **3 lanes max** =
  highway; same price as the automatic second lane, `LANE.stone` per tile per lane) and **Delete**. Deleting a road
  between settlements warns that it **won't come back** until rebuilt (button "Rebuild the deleted road" on either
  settlement's card; `game.noRoad`, saved); it was free, so nothing comes back. A road out to a building gives back
  half its stone (owner liked the idea). The automatic widening stays as it was (two lanes).
- **The in-game AI may delete roads** (owner): only with Road restructuring on and an energy share of **75%+**.
  *(AI's rule: a little-used settlement road (busy < 0.08, one lane) with another way round at most 25% longer; at
  most one a minute; `aiPruneRoads`.)*
- **Placement of collectors** (owner): cabin, camp, refinery, derrick, farms are blocked where nothing of their kind
  is in reach inside your border, **and** where everything in reach is already claimed by another collector of
  yours, including one under construction (`harvestWhy`, called from `canBuild`; *AI's choice*: "claimed" = within
  that collector's reach; upgrades such as the mining rig aren't checked). Farms need green land or desert in reach
  (home only for desert). Same red ghost and greyed Confirm as before. Collectors left with nothing get a red "!" and
  a card line (`idleCollector`, `drawIdleMarks`). The in-game AI's building goes through `canBuild`, so it obeys.
- **Desert wheat** (owner): sown **3× slower** (*AI's number*, approved) and harvested at **half** (`DESERT_WHEAT`).
  Terraforming turns desert green, which ends both.
- **Bridges** (owner): a basic bridge carries **one kind of traffic at a time**, road haulers or trains, each both
  ways; both give way to **troops**. *(AI's rules, `BRIDGE`: a kind that has waited 20 s goes next, so neither is
  locked out; troops crossing for 20 s pause 6 s to let the others through; checks at the moment of stepping onto
  the bridge, in `moveAlong` (haulers, armies), `stepShipments` (marching troops, trade porters) and the train loop.)*
  Tapping a bridge: **Upgrade** (no tech; its stone again + 2 iron a tile: *AI's prices*, owner liked them) = all
  traffic at once; **Connect to road** (paid in stone, `bridgeRoadPlan`); **Deconstruct** (half the stone back;
  nothing new routes over it; it comes down once the traffic on it has crossed; roads and rail lines over it are cut).
  A **new** settlement whose nearest neighbour is a bridge gets one road over it, free (`roadToBridge`); existing
  settlements are connected by hand. Upgraded bridges are drawn with a second deck.
- **Automatic models cost a little gold** (owner: "a small amount of gold"; *AI's numbers*): electric truck 10,
  self-driving hauler 25, diesel freighter 15, container ship 30, wide-body freighter 30. No gold: the old model stays.
- **Airless worlds** (owner): people and animals hauling wear glass helmets, carts get metal wheels ("the works"),
  trucks become **space buggies** (electric and self-driving versions too), same stats, on any world with no
  breathable air until it is fully terraformed. The look changes when a hauler stops in a settlement, like an
  upgrade (`v.space`, set in `atHub` / `addCar`; sprites `sp_*` in `SHAPES`). Art drawn by the AI.
- **Market** (round 18's simple Buy/Sell market): **replaced in round 30 part 7** by the trade screen (see Round 30).

### Round 19 (2026-11-27): a friend's playtest
The owner relayed a friend's four points plus a "frozen" screenshot, and asked for fixes without questions.
- **"Pressed Do not touch and couldn't unclick it":** could not be reproduced (switching off works on a phone-sized
  screen: tap it again → "Switch creative mode off?"). As a safeguard, while creative mode is on the bottom bar shows
  a red **"Creative mode ON · tap to switch off"** button (`.dbg-off` in `#people-rate`) that opens the same question.
- **"Getting porters from the settlement isn't clear":** a tutorial step **"More porters"** (core step 12, the core
  tour is now **17 steps**) rings the settlement and names Buy porter, Upgrade, Market and Request porter.
- **"Don't know how to win, I conquered the whole world":** when no rival nation is left on the home world, once
  (`game.style.won`, saved), a **"🏆 Congratulations!"** box says you have eliminated every rival on the planet, then
  one of **four lines** from inspirational to ominous by aggression (*AI's metrics and weights*, `aggression()`: wars
  you declared ×1, betrayals (alliance or non-aggression treaty broken) ×3, missiles ×0.5, nukes ×3; bands <3, <8,
  <20, more; `WIN_LINES`), with a pointer to the technologies still to discover (`winProgress`). The ominous ones hint
  at rivals from beyond the planet (owner: "hint, hint, wink, wink from outer space"). In Rivals the other player
  counts as a rival. `checkVictory` runs from the home world's tick.
- **"I zoomed out and lost my world"** (owner's rule): when the world you're on has been **off screen, or on screen
  but tiny (under 60 px across, AI's number), for 30 s**, a small **"⟲ Return to map"** button appears at the top right
  under the top bar (`#lost-view`); it takes you back to where you last were on that map (`LV.last`; zoom at least 3).
  Following a planet or moon in the sky counts as away. (`viewingWorld`, `stepLostView` from `frame()`,
  `returnToMap`.)
- **The "frozen" screenshot** (stars only, after a reload): very likely **not a freeze**: the camera had been panned
  into empty space, and the saved camera put it back there on every reload. The game now checks the saved camera on
  load (`saneCamera`): broken values are reset, and a view of empty space is moved back over your land. Not proven:
  the friend's save wasn't available.

### Round 20 (2026-11-27): the big debug
The owner asked for "a big debug", very thorough, without creating new bugs, after a friend on an iPhone (creative mode
on) got "stuck" on a screen of stars and then "back on earth but still not responding, can't zoom in". No new
features and no design changes: only fixes. Three independent audits (two reading the code, one running it) plus
my own tests found the problems; every fix was checked by re-running the reproduction. What was fixed, by area:
- **Stuck in space / not responding (the friend's report).** Likely causes, all fixed: (1) **Home** only moved the
  camera, never zoomed, so from far out it showed nothing; it now goes back over your land at a usable zoom (`goHome`).
  (2) **Map** returned to the saved view even when that view was empty space; it no longer keeps such a view
  (`toggleMapView`). (3) On a phone, **Map / Home / Next** left the Command panel covering the map; they now close it.
  (4) A **hand-flown rocket** dragged the camera back every frame, so Home, Map, Return to map, tapping the domain
  name and locking onto a world did nothing; they now let go of the rocket (it flies on, as with "Let go").
  (5) A **finger whose "lifted" event was lost** (iOS system gestures, switching apps) made every later touch count
  as a pinch: taps did nothing, dragging zoomed. A first finger down now forgets old ones; leaving the page forgets
  held fingers and keys (`dropHeld`). (6) **iPhone page zoom**: Safari ignores `user-scalable=no`; a pinch or double
  tap on a panel zoomed the whole page. Blocked (`touch-action: pan-x pan-y` on the page, `gesturestart` stopped,
  two-finger `touchmove` outside the map stopped). (7) The on-load camera check now also catches a tiny zoom
  (`saneCamera`), and switching worlds never lands on a kept view of empty space (`viewWorld`).
- **Saves:** opening the Moon or Aries view (or "Colony ship to …") before having land there made every later save
  unloadable, and the next reload **deleted the game**; fixed in `loadGame`. A save that can't load is now kept aside
  as `<SAVE_KEY>-broken` instead of being erased. After reloading a game with a colony, the computer nations' fronts
  were wiped (they stopped expanding, then declared war "for room"); fixed (`buildFronts` only for home). Imports on a
  hauler's back when saving are kept (as goods waiting with no yard, `inHand`); part-delivered goods for a purchase
  are kept (`pendingBuys` → `back`).
- **Other worlds:** the "served/worked" tile marks are one set shared by all worlds; a recount on the Moon made home
  look unserved, and nations built **hundreds of settlements**. Fixed with `stampWorld` / `marksHere()` (recounts
  home before the nations or the build previews read the marks) and nations' iron tiles counted only at home.
- **Production:** silicon refineries and cobalt (camp, rig) **never produced** (missing from `HARVESTS`); fixed.
- **Territories:** merging two territories left haulers, yard goods and rockets on the dead id (goods stuck in yards);
  fixed in `mergeCountry`. A territory in two pieces could merge the wrong way and lose its housing; fixed in
  `recomputeNetwork`. An import site whose goods were lost on the way waited for ever; after 20 s with nothing on the
  way it asks again (`S.impIdle` in `dispatchSupplies`).
- **Hubs and bridges:** losing or taking down a port/station/airport now returns everything aboard and on its quays
  (goods, people, troops to their garrison, riding haulers get off and stay) instead of deleting it (`removeBuilding`).
  A bridge coming down now really waits for the traffic on it (with a 90 s limit), and remembered overland routes over
  it are forgotten (`landWayCache`).
- **War and nations:** a raid that ran out of land gave its troops back twice; fixed. A nuked nation's centre drifted
  off the map; fixed in `nukeFallout`. "Join your ally's war" now starts the war properly (`setWar`). A nation's
  demand could be dodged for free with Counter… → Cancel; the dialog's second button is now **Refuse**, and an
  unanswered counter counts as a refusal after 30 s.
- **Notifications:** on phones only the newest showed, and three news items pushed an offer out of the page (and its
  answer was lost). Offers with buttons now always show and are never pushed out (`notify`, style.css `.note`).
- **Keyboard:** typing a number in diplomacy fired shortcuts (2 = Attack mode, n = new map…). Typing in a box, and
  Ctrl/Cmd/Alt combinations, are no longer shortcuts.
- **Phone layout:** a building card could be taller than the screen (✕ off the top, map covered); it now scrolls inside
  the space between the bars. Panels use `100dvh` (Safari's visible height). The Command menu closes an open building
  card (they shared the same spot). The tutorial card moves to whichever side covers its ring less, and is smaller on
  short screens. The URANIUM label was twice the size of the others. The toast is above the flight readout.
  "All nations…" / "Leave" in the Command menu lost mouse clicks (rebuilt 10× a second); now rebuilt only on change.
- **Colony ships:** leaving the world while picking a landing site kept the pick on, and the next tap at home launched
  the ship; fixed. A **Cancel** banner shows while picking (`colonyHint`, phones have no Esc).
- **Game over:** "Your last territory has fallen" now offers New map (the old toast pointed at the wrong menu).
  New map with the same mode now reloads (before, nothing happened).
- **Co-op parity** (new orders in `MP_ORDERS`): `sendColony` (in place of `startColony`), `setAutoDefend`,
  `setRecruit`, `setWarhead`, `setPadPaused`, `stopPadSupply`, `setPadSupply`, `setPadOnly`, `expandStation`,
  `aiSet` (every C.A.I.S. panel setting), `leaveAlliance`. The second player's **expeditions** go self-steering in
  co-op (the host's game runs them; before, the host's camera was taken to the wheel and the guest's Settle was lost).
  `MP.ui` is cleared at the start of each frame so the game's own step is never sent as the guest's order.
- **Rivals:** goods you offer the other player are set aside until they answer (`RIV_HELD`, returned on refusal or
  after 60 s with no answer); before, they could be spent meanwhile.
- **Clocks per world:** terraforming, settlement stock sharing (`invTimer`), wall repair crews (`repTimer`) and the
  C.A.I.S. step (`aiTimer2`) had one clock shared by all worlds, so once a second world existed each job ran on only
  one of them. They are now swapped per world with the other timers (`stashWorld` / `useWorld`).
- **New routes:** a rail line, sea route or air route was created without its `out`/`owe` boxes, so the map and the
  hub's card crashed for a moment ("Something went wrong") when a second station/port/airport was finished. Created
  with them now, and loaded saves get them too.
- **Reusable rockets:** one supplying a station from a territory with no landing pad was planned back to its own
  launch pad, but round 18's landing check only accepted landing pads, so it crashed every time. It now lands on its
  own pad.
- **Creative mode** fills the stock at once (before, only from the next step: switched on while the tutorial paused
  the game, it said "infinite" but building failed "not enough stone").
- **C.A.I.S. ambushes** could push a garrison's troops below zero; floored at zero.
- **Other:** C.A.I.S. Trade manager only trades with nations whose nearest territory is its own (`aiDoTrade`);
  long-press on a world with no territory no longer throws (`launchExpedition`); silicon/cobalt/chips show ∞ in
  creative mode.

### Round 21 (2026-11-27): "still frozen" on the friend's iPhone
The owner: the friend "is still complaining that it is Frozen. Please do what you can to fix that." No questions asked
(an unambiguous bug report). Found and fixed:
- **The likely cause: older iPhones.** `pill()` (every rounded label: "The Sun", "The Moon", "Your world", names, troop
  counts, floating numbers, site labels) used `ctx.roundRect`, which Safari only has from **iOS 16**. On iOS 15 or older
  each frame threw at the first label and the rest of the frame was never drawn. Zoomed out, the Sun's label comes
  before the world in `render`, so the screen showed **only stars** (the friend's screenshot); zoomed in, everything
  after the first label (names, haulers, troops) was missing on every frame. Reproduced in Chrome by deleting
  `roundRect` and `Array.prototype.at`. Fixed with stand-ins at the very top of `game.js` (`roundRect` via `arcTo`, and
  `Array/String.prototype.at`, which needs iOS 15.4 and was used in `shipGoods`). The one ES2021 line (`||=`) was
  rewritten, so the game now parses as **ES2020 (iOS 13.4+)**. Keep it that way: no `||=`/`??=`/`&&=`, numeric
  separators, regex lookbehind, `structuredClone`, `findLast`, `Object.hasOwn`, `createConicGradient`, `ctx.reset()`
  without a fallback. (`ctx.filter` and `letterSpacing` are fine: older Safari ignores them.)
- **Big realms no longer freeze the screen.** `frame()` gives the game's steps at most `FRAME_BUDGET` (30 ms) per
  frame (one step always runs) and drops the backlog, so a huge realm runs slower than real time instead of spending
  seconds per frame catching up. If most frames in 10 s are cut short, a toast says so once (`slowFrames`).
- **Speed-ups (same behaviour):** `byType(t)` / `byTypes(...ts)` index the buildings by type in list order (rebuilt
  whenever the list's length, `bldVer` or `typeVer` changes; `typeVer` bumps on an upgrade in place in
  `placeBuilding`, which now also bumps `bldVer`). The single-type scans (`compOf`, `dcCount`, `padsOf`,
  `settlementsOf`, `garrisons`, `nearestSettlement`, `invPull`, 25 more) use it. `siteBlds()` lists buildings with a
  construction site once per step for `carNextJob` and `drawSites`. A realm of 400+ buildings recounts its land at most
  once a second (0.3 s before). Nations' trades search for a cargo route with a smaller budget (was up to 0.4 s in one
  step). The turning gear on sites is drawn from 48 pre-turned pictures (`gearFrame`). On a test realm of 1,610
  buildings: 24 → 12 ms per step, worst step 579 → 120 ms, a zoom shows on screen in 0.13 s instead of 0.87 s.
- **Safety nets:** `liveCountry` can't loop on a circle of merged territories, and `loadGame` cuts such circles; a save
  that doesn't fit the browser's storage says so once (`saveWarned`); an error repeating 60 times shows a lasting notice
  with its message, asking the player to send a screenshot (in `guard`, in `init`).

### Round 22 (2026-11-27): "Send my game"
To find the friend's freeze (the owner's answer: on his phone **everything** stops, the numbers too, so the game's own
step hangs, not just the drawing), the owner asked for a way to send a game: "generates an additional link
specifically to that iteration of the game so it can let you analyze it", sendable "via text or WhatsApp".
- A **📤 Send my game** button in the Command panel (beside New map) saves and opens `save.html`. That page also works
  on its own (`…/Game-Trial/save.html`), without starting the game, for a game that hangs on loading.
- **Make the link** → **Share the link…** (the phone's share menu: WhatsApp, Messages…) or **Copy the link**. A game
  too big for a message link (*AI's limit*: 60,000 characters, under WhatsApp's 65,536) goes as a small text **file**
  through the same share menu instead (or is saved as a file); the page says why. *(AI's choice, told to the owner: a
  realm as big as the friend's will almost certainly need the file.)* Measured: a 2-minute game → a 6,000-letter link;
  a 1,610-building game (1.2 MB save) → a 260 KB file.
- **Opening** a link (or picking the file on that page) opens the game as a **copy to look at**: nothing is saved, the
  receiver's own game is untouched, and a banner says "A copy of someone's game (… played) · nothing here is saved"
  with **Back to my game**. *(AI's choices.)*

### Round 23 (2026-11-27): the friend's freeze, found in his own game
The owner forwarded the friend's game (sent with Send my game; it arrived as a Word file holding the text, and the
payload was read out of `word/document.xml`) with his note: he "spent the majority of [his] time planting machine gun
nests and expanding territory until [he] finally realized [he] need[ed] to buy porters and from that point until it
froze was a matter of minutes". His game: creative mode, 185 settlements, 230 gun nests and mortars, **1,788 porters**.
It is kept as `tests/fixtures/friend-freeze.txt` (`r23`).
- **The cause (a real bug, old):** `tilePath` stored distances as 32-bit numbers (`AS_G`). A second way to a tile
  exactly as good as the first then looked like an improvement after rounding, so the search re-queued it and, in a
  ripple, went over the same ground again and again. On a big map a long way round a coast used up the whole 400,000
  allowance and the place was taken as **unreachable** (even a 5,000,000 search failed on 349,000 tiles of land).
  Every free porter retried such searches (`carNextJob` → `carGo` → `findRoute` → `keepOnLand` → `landWay` →
  `tilePath`): one step of his game took **91 s**, then 0.5–0.7 s stalls every few seconds, and the porters never got
  anywhere. Fixed: `AS_G` is 64-bit, and a stale queued copy is skipped without counting (identical results, far less
  work). The same route now takes 57,000 steps and 0.12 s.
- **Also, so a huge fleet can't freeze a step:** at most `CAR_THINK_MS` (8 ms) per step of haulers choosing a job (the
  rest choose next step; one always does); `landWayCache` holds 6,000 ways and forgets its oldest third when full (it
  forgot everything at 400); a long way round (past 40,000 steps) is shared by everything starting in the same 8×8
  patch for the same goal (`longWayCache`, only when the short hop into the patch is dry). `militaryTick`'s base →
  fortress transfers work out marching routes only to the 6 fortresses nearest as the crow flies (it was every base ×
  every fortress every 3 s). `landGroup` remembers its answer per landmass until the bridges change (`bridgeVer`).
- Result on his game: 600 steps 110 s → 23 s; steps over 0.3 s 119 → 1–2 (just after loading); a step averages ~29 ms
  and 330+ porters are on the move. (*AI's numbers*: 8 ms, 6,000 / 1,500 cache sizes, 8×8 patches, 6 fortresses.)
- Side effect: where two ways are exactly as good, the search may now pick the other one of the two (same length), so a
  new road or wall can come out slightly differently shaped than it would have before.

### Round 24 (2026-11-27): running more efficiently
The owner: "refine the game and find ways to make it run more efficiently while not sacrificing any of the game
mechanics … especially as it scales to larger territories and multiple planets", with a lot of autonomy and **no
questions** ("if I notice something when you report back to me … I will let you know"). Their example: on the Moon,
a simpler way to track Earth's goods instead of individual porters.
- **Rule kept: the same game.** Every change to the simulation was checked with `tests/perf_eq.mjs` (old and new code,
  same random numbers, no frame loop): the state after 200–300 steps is identical on three test games (a 1,610-building
  creative realm, a 3-world one with colonies on the Moon and Aries, and the friend's 1,788-porter game). So the
  owner's example (simplify other worlds) was **not** done: every world still runs in full, because a summary would
  change what happens. Instead the costs that grew with size were cut (code map, section 3, "Speed").
- Measured (this machine; `perf_bench.mjs`): the friend's game with haulers thinking freely, 784 → 88 ms per step
  (a hauler choosing a job looked up the nearest settlement for every collector; now only for the best one so far);
  other realms' steps 5–25% faster; switching worlds no longer throws the building indexes away. Drawing with the
  camera still, 3-world game: zoom 25, ~95 → 13 ms a frame; zoom 6, ~110 → 22; zoom 3, ~105 → 34; zoom 0.3, ~50 → 28.
  While panning, about the same as before (route lines are drawn straight then).
- **Visible differences (AI's choices):** labels and troop badges of things wholly off screen are no longer pinned to
  the screen's edge (they used to stack up there: a bug); the turning gear on sites is drawn from a smaller picture;
  dashes on a long road or rail line can sit a fraction of a pixel differently; zoomed far out, overlapping house dots
  are drawn once. Nothing else should look different (checked picture by picture at 7 zooms).

### Round 25 (2026-11-28/29): cutscenes for creative mode (approved and in the game, v39)
The owner's design, in their words where possible (answers of 2026-11-28):
- **Scene 1, creative mode switched on:** the view slowly zooms out from what the player is looking at to the whole
  planet, a little further; after a few seconds a **red pulse/shockwave** goes out from the player's territory, off
  the planet and into space; then the text **"You have broken the laws of this world. Beware. Others may take
  notice."**; then the camera **rapidly zooms back** to the original view and the scene **ends abruptly**.
- **Scene 2, the kings:** when a player **opens the game again** on a world already in creative mode, still in
  creative mode, and has **not conquered the world**: with **one** rival left, difficulty goes to the **max**
  (Murder); with **several**, it goes **up two levels** (capped at the max) and **all rivals ally against the player**
  (an alliance that good diplomacy can undo over time). The scene: zoom out to the planet, a dramatic, imposing text
  (written by the AI; one king: "the King of … staked everything on defeating you"), then a picture of the **kings, one
  per rival still alive, in their territory's colours**, who **draw their swords**; a single king **points his at the
  viewer**. **The second time** (owner): similar, the kings **more intimidating, more armour**, harsher text. **A third
  time** (owner): even more intense, then a **zoom out all the way to the alien ship, no alien, no dialogue**.
- **Scene 3, the aliens:** reopening in creative mode when the rivals are **already at the max** (from this rule or
  from the start): zoom out; an **alien ship pulls up beside the planet**: "Human [name], you have violated galactic
  and universal law, prepare to be eliminated."; the camera zooms in as the ship flies over the player's territory,
  a **green laser beam**, a **huge explosion and shockwave**; the screen **slowly goes dark** and lights up on a pan
  across the planet with **a huge chunk blasted out and the core showing**; notification **"You have been wiped off
  the face of the earth."**
- **Scene 4, the galaxy:** reopening in creative mode **after eliminating every rival**: zoom out and **keep zooming**
  until a **whole galaxy** shows (a still image is fine), out to the view from **inside an alien spaceship**; an
  **alien walks up**: "Sir, [name] has broken this world's laws, they are a danger to this world and must be
  terminated"; an **alien hand rises from the viewer and points** at the galaxy; a voice: **"Destroy it all."**; the
  screen goes dark and comes back **5 seconds later** on the planet, zooming out slowly; a **big, intimidating
  spaceship** flies up, **shoots a black hole**, the planet is **sucked in**; notification "[name] has been wiped out
  of existence."
- **After either alien scene the player starts a new world** as soon as it ends (the old world is gone).
- **Unskippable**, each **plays once per game**, the **game pauses**, and **both players see it** in multiplayer. In
  multiplayer, when the aliens destroy the world the **multiplayer game ends for both and each starts a fresh world**
  (owner: yes to the AI's suggestion).
- **Name** = the player's **main territory's name** (owner's answer c), with **an option to change it where the flag
  and colours are changed** (the insignia editor).
- **The switch-on question gets a stern warning** (owner loved "the world will remember this"-style wording).
- Art in the game's own smooth style (owner's answer a), still and animated mixed (c), text written by the AI.
- **Previews first** (owner: links rather than putting it in the game): `?cutscene=creative | kings | kings2 | kings3 |
  aliens | galaxy`, `&one=1` for a single king. *(AI's choices: "opening the game" will not count the game's own
  reload after an update, nor opening a copy someone sent; the main territory = the one with the most people; up to 8
  kings a rank, the ranks behind smaller; the timings, wordings and pictures are the AI's.)*
- **Lowering the mode by hand** (owner, answer to the AI's question): **leave it open** (no lock), but **all the
  computer nations always gang up on the player** whenever the kings scene plays. **After the third kings scene there
  is no turning back: the next time the game opens, the player is wiped off the face of the earth** (scene 3, the
  aliens), whatever the mode.
- **Owner's notes on the first previews (2026-11-28), done in the second previews:** crowns sat too high (lowered onto
  the brow); the wiped-out planet must show **only the world**, no territories or things on it (`cutBarePlanet` draws
  the plain ground); the third kings scene's ship is **far away**, the camera must **zoom out much more** (slowly) to
  find it, and it must **keep its size and place in space** as the camera pulls back (now a real object 12 planet
  radii out, 1.4 radii long, drawn at the camera's scale); **better, more detailed ships** (redrawn seen from above,
  like the game's map: plating, seams, lit windows, engine flames, running lights, a glowing gun); **realistic
  positions** when they fire (the warship hangs high over your land, its shadow on the ground, nose on the target;
  the black-hole ship faces the planet and fires the hole between itself and it); the pointing hand **comes up from
  the bottom corner of the screen** like the viewer's own arm, and that scene a little more realistic (shaded alien,
  glass reflections, console screens).
- **Owner's notes on the second previews (2026-11-29):** "most scenes are good", but the warship scene was "highly
  unrealistic … ignores a lot of the laws of physics": after the smoke cleared everything was still intact, then a
  crater appeared that was **not where the laser struck**. Wanted: the explosion and the crater as physics would have
  it (or as people would expect). **Done (third previews):** the beam heats a glowing patch where it strikes; a flash,
  the screen shakes; a fireball that swells and cools white → yellow → orange → red → black smoke; a shock wave over
  the ground that slows as it spreads; rocks thrown out on arcs (bigger near the top of their flight, a shadow
  further off the higher they are) that land in a ring; the smoke thins to show **the crater exactly where the beam
  struck**, the land under the blast gone (from the flash on, the planet is drawn bare); then, with the same crater in
  the same place and the same size, the planet seen from afar, smoke trailing out of it, rocks flung into space. The
  "chunk out of the planet" is now **a vast crater with molten rock in it** (`CUT_CRATER` = 0.28 of the planet's
  radius, *AI's number*), not a bite out of the rim. Helpers: `cutNear`, `cutCraterPx`, `cutRand`, `cutCrater`,
  `cutEjecta`, `cutFireball`, `cutSmoke`, `cutPlume` (`cutBitten` is gone). The laser aims at the middle of the main
  territory, wherever it is (owner asked; told so).
- **Approved (2026-11-29): "Perfect, push all of this onto the game itself."** Wired in (code map, "Cutscenes"). *AI's
  choices:* the switch-on question's wording ("Break the laws of this world? … The world will remember this."; buttons
  Do it anyway / Leave the world alone); "rivals" = computer nations alive with land on the home world (in Rivals the
  other human counts); ganging up = one alliance of all of them, any alliance or treaty you had with them dropped, their
  opinion of you −60, and war with you where the mode allows wars (Peaceful: no war); the kings scene counts each time
  even when the mode can't go higher (only the third makes the next open fatal); a new world after an alien scene
  starts in the mode the player had before the kings first raised it; in multiplayer the host's scene goes to the
  guest (only the host can switch creative on), and if the guest isn't connected when the host opens the game the scene
  is sent when they join (if still playing); after an alien scene the guest leaves the multiplayer game too and goes back
  to their own single-player game (a fresh world if they have none: their own save is not deleted). Names: up to 20
  letters, numbers, spaces and . ' -.

### Round 26 (2026-11-29): defence, walls, peace, answers, rockets, the C.A.I.S. (built and published, v40)
The owner's eight items and answers (close to their words):
1. **Troops behind a wall** ("defend by themselves"): forts with no wall work as before. At a wall, whether the troops
   go out to meet a wave beyond it depends on the wall's force against the wave: **larger → they go out when 15+
   tiles** lie beyond the wall there; **roughly equal → 30+ tiles**; **smaller → they never go out**. Buildings beyond
   the wall make them go out; **a road counts**. After beating a wave at the wall they **don't retake** the strip.
2. **Haulers and walls:** walls block haulers (porters included, and the nations' trade porters). Along a wall they go
   at **about 70% of road speed** ("slightly inferior roads"). A road already there when a wall is built gets **a gap
   cut in the wall**; a road cannot be built through an existing wall; **haulers can pass through forts**.
3. **Peace or surrender** calls off every attack (troops march back to the nearest fort); missiles and shells already
   flying still land but **don't restart the war**.
4. **Answers from nations** (trades, asking for goods, demands, joining a war, treaties: all of them) stay on screen
   until tapped: yes / no / counter-offer, why, and what follows. **Keep it simple.** A short list of recent replies on
   each nation's panel: yes.
5. **Disposable rockets** (*since round 30 part 3 they are built at a rocket factory, not on the pad; the rules below
   still decide which pads get one by themselves*): the first on **each pad** is built automatically; after that each is ordered with a button
   on the pad, **several can be queued**, but **never more than one rocket on a pad** (the rest wait their turn). Same
   cost each time, cut by the territory's computer: **M.C.C.S. 5%, Q.C.A. 10%, C.A.I.S. 15%** (owner's numbers). A pad
   busy with a many-launch job (Dyson swarm, Alcubierre drive) is **occupied**: its card says so at the top, every
   other button greyed; it keeps making its own rockets for that job. Once reusable rockets are on a pad, such missions
   fly from any pad with a rocket and no pad is held.
6. **The C.A.I.S.'s collectors** (and the computer nations' if they do the same, at the AI's discretion): one per
   resource cluster that has none; a big cluster may get more, placed to cover the most ground with the fewest
   buildings. Farms only when the territory's **net production** of wheat is short, not merely its stock. It may
   **deconstruct** extra collectors it finds.
7. **Chip factories:** one **on/off switch** for all of a territory's chip factories (on any chip factory's card).
   With a central computer, a small box under it: **stop at N chips** (on/off, number adjustable). With the next
   upgrade (M.C.C.S.): **keep N silicon** in reserve.
8. **The C.A.I.S.'s walls (Hadrian's Gambit):** one line along the border, no zigzags. A new line only when the border
   has moved **25 to 60 tiles** past the old one: closer (down to 25) when an enemy is close opposite that border; with
   no threat at least **30**, chosen by the **thinnest stretch of land** (cheapest wall). Mainly facing nations;
   unclaimed land and coast only if an opponent lies that way, at much lower priority. **Nothing already built is
   undone.**
- **Follow-ups (owner, 2026-11-29):** (a) buildings beyond the wall but the wall's force **smaller**: they **stay on the
  wall**; "roughly equal" = within 25% either way *(AI's number, owner fine)*. (b) **New roads may pass through a fort**
  in a wall (the fort is the gate), and walls that already cross roads in existing games get a gap. (c) Reusable
  rockets carrying Dyson swarm / Alcubierre drive loads **come back** to land and fly again (they're reusable).
  *(AI's choices, told to the owner:* the rocket discount uses the best computer in the pad's own territory; the new
  switches and buttons are multiplayer orders; "an enemy close to the border" = a nation's land within about 40 tiles
  of that stretch.)

### Round 27 (2026-11-29): the owner's lag
The owner asked what makes the game lag "where I am right now" and to optimise it; they sent their game (Send my game,
as a file: a pasted link was cut off at 20,000 characters by the chat). No answers came to the questions about where
and how it lags, so the AI measured the whole game, kept to speed-ups that leave the game the same (round 24's rule),
and fixed one real bug found on the way. Details in section 3, "Speed, round 27".

### 2026-11-29: the in-game AI and other worlds (no change)
The owner asked that the in-game AI control nothing on other planets. Checked: each C.A.I.S. runs only its own
territory on its own world. The three ways it reaches further were explained: (a) a C.A.I.S. on another world short of
materials orders them by rocket from your territory on another world (`shipIns`, see `aiBuild`); (b) the rocket landing
bonus counts every world's C.A.I.S. power (`aiPowerAll`); (c) its diplomacy deals with nations that live on every
world. **The owner: "I'm fine with the AI doing all of that"**: keep all three.

### Round 28 (2026-11-29): roads to a chosen spot, trains for imports, hungrier moving haulers (built and published, v44)
1. **Connect to road** gets two choices: **Nearest road** (as now, 30 then 90 tiles) or **Select location**: tap any
   point of one of your roads, any of your buildings or a settlement within **30 tiles**, see a dashed line with its stone
   price, then Confirm / Cancel. It must be **easy to tap** the spot. Either choice is **greyed out when unavailable**.
   A building may have **one of each** (one road to the nearest, one to a chosen spot).
2. **Settlements requesting a resource:** **no** (skipped).
3. **Imports use trains (and boats) more:** the owner clarified the old line "overland if the two share a landmass"
   meant: a hauler carrying goods must stay on land unless a cheaper way exists; trains run over land too. Goods
   should be handed to the train at the station and the other territory's haulers take them on from the far station,
   whenever that is quicker than walking all the way. The owner asked that the hauler's own time be counted too (it
   can fetch more goods while the train carries the load). **Boats: yes. Planes:** dearer, kept for the cases already in
   the code, but used whenever clearly quicker, more efficient and cheaper than a hauler. No haulers at the far end: a
   hauler **rides along and stays** (as across water).
   **The automatic supplies between linked territories follow the same rule** (owner: "ok", 2026-11-29).
- **Follow-ups (owner, 2026-11-29):** (1) **fuel matters more when it's scarce; otherwise time matters more** (the rest
  left to the AI); (2) the haulers' busy time counts **the same** as the goods' travel time ("sure"); (3) "one of each" is
  right: at most one road to the nearest road plus one road to a chosen spot.
4. **Moving haulers eat more wheat than idle ones** (owner, 2026-11-29: "definitely cost more wheat if they are moving vs
   when they are idle"; how much, per model, left to the AI: numbers under Hauling, Upkeep).
- **How it was built (AI's choices):**
  - *Connect to road:* the card has one button, **Connect to road…** (shown while the building is off the road, or
    while either choice can still be made), which opens a dialog with **Nearest road · N stone** and **Select
    location…**, each greyed with its reason ("already built", "it is already beside a road", "nothing of yours within
    30 tiles", or `connectPlan`'s reason). Select location: the card closes, a dashed **circle of 30 tiles** and a ring on
    the building show, the buildings in reach glow green, a banner at the top says what to do and later shows "Road: N
    tiles · M stone" with **Confirm** (greyed until a good spot) and **Cancel**. A tap snaps to the nearest road tile or
    building within 46 px on a touch screen (30 px with a mouse; buildings win near ties). The road is laid straight
    (`makeLine`), same stone price as the nearest-road one, can't cross a wall except at a fort. Targets: your own road
    tiles, finished buildings and settlements of the same territory, not the building's own roads out. Settlements don't
    get the button (they have their own roads).
  - *Imports and supplies:* each way's score in seconds = arrival time of the last load + 2 × trips × each hauler leg
    (busy time, counted equal) + fuel. Train wait = half a round trip ÷ trains running; ride = length ÷ speed. Fuel:
    the extra wheat of walking (`walk` − `feed`) and a truck's oil for the busy time; a train's oil or wood for the share
    of a load it carries; a plane's oil ×0.6 of the load share, a boat's ×0.2. A unit of fuel is worth **2 s while the
    territory has 500 or more, rising to 40 s with none** (curve squared). **Planes**: their score is multiplied by
    **1.5** (they must be a third better). A **train that can't run** (no wood, oil or spare power at either end, which
    was the case on the owner's Moon) isn't offered; goods already on a quay of a route where nothing can run go on by
    road after **20 s** (`LINK_DEAD`), if the site is on the same land (troops, riders and called haulers keep waiting).

### 2026-11-29 (after round 28): "everything's been downgraded" (v45)
The owner forwarded a friend's message (single player): on opening the game in the morning, his three-lane highways
were two lanes and "a lot of my stuff has been downgraded". His save wasn't available. Checked: saves keep road lanes
between settlements, and his kind of save is far below a phone's storage limit. Most likely cause found: **two copies
of the game open** (two tabs, or an old tab) both save to the same slot, so an old copy waking up (an update reload
saves first) wrote its older realm over the newer one. The owner: "Go ahead, get rid of all the bugs", without taxing
the game's processing power. Done: **only the newest copy saves**; an older one stops and says so, with Reload
(*AI's design*). Also fixed: roads out to single buildings lost their extra lanes on every reload (a bug since round
18), and a road relaid after a war came back one lane wide. Cost: one small storage read every 10 s.

### Round 29 (2026-11-29): reusable rockets, pads, settling (built and published, v46)
The owner's answers (close to their words):
- **Sharing a pad:** no extra buttons in the pad's first menu. When the reusable rocket's **fuelling is paused**, a menu
  opens with what you can do; one item lets a one-way rocket use the pad: the reusable rocket is **towed off** and comes
  back when there's room again (**after that one rocket has flown**, answer 1a). Pausing a loaded one puts its cargo
  back in stock (no separate Abort).
- **Settling with a reusable rocket:** from that menu, "fly to the Moon" (or another world) asks **"Are you sure? This
  will consume this rocket"** (only reusable rockets ask). A first launch at a world settles there like a colony ship
  but with **much more resources, plus 50% of what the rocket cost**; it can land in one of your own territories too
  (it then joins it with all of that). **You choose the goods.**
- **Reusable rockets as freighters:** like boats between ports, trains between stations, planes between airports: they
  shuttle goods back and forth, but **only once there is a launch pad and a landing pad**. One-way rockets can't supply
  territories by themselves; they're launched at a spot.
- **Freight pad:** the existing "reusable rockets only" setting becomes the way a pad is **converted into a resource
  transferring launch pad** (another colour; shipping with reusable rockets only, never settlements); same button.
  A regular pad offers to produce rockets, with more choices as techs allow (one-way, reusable). **Keep the pad menu very
  simple, as few buttons as possible.** These extras appear only once Reusable Rockets is researched.
- **Free greenhouse farm:** only with **brand-new colonies** (not a ship joining a territory you already have).
- **Update the tutorial** so this is clear.
- **Follow-ups (owner, 2026-11-29):** (1) a launched freighter sends **any goods being requested, as much as needed**;
  the rest of the hold fills with **what that settlement is scarce of**; it **launches only when full**. "Choose goods"
  is **only for settling**, and only with reusable (higher) rockets. (2) The settling goods menu: **Fill with wheat /
  Fill with building materials / Fill with everything**, and **Custom** below. (3) **Any pad works at either end**;
  reusable rockets launch from a freight pad or a regular pad; if a world has only one landing pad, they land there and
  **the goods are passed on between the territories on that world** as needed. (5) Yes: half the rocket's price comes
  on top of the full hold.
- **How it was built (AI's choices):** "full" = as full as the sending territory can make it (it keeps 80 of each good,
  and the destination's storage limits what's worth sending); if haulers can't finish loading, it still goes after
  3 min (was 60 s). The paused menu: **Let a one-way rocket use the pad** (orders one if none is queued; the reusable
  rocket waits beside the pad, drawn there, and goes back on once a one-way rocket has been on the pad and left, or after
  2 min if none came) and **Settle on <world> with this rocket…** (greyed with the reason: Bubble Habitats, a computer,
  range, 40 settlers to spare). Settling: goods menu → pick the spot (the colony-ship pick) → "Are you sure? This will
  consume this reusable rocket" → it flies (trip time ÷ its mark's speed, or the Alcubierre drive), carrying **40
  settlers** and the chosen goods (from the pad's territory, keeping 20 of each), plus half of everything paid for the
  rocket (purchase and refits); a notice says it won't come back. Settling **doesn't need fuel** in the tank. Landing in
  one of your territories joins it (notice "… joined X"), without the greenhouse farm. Freight pad = the old "reusable
  rockets only" (teal, label "Freight pad"; no one-way rockets, no colonies, no settling from it).

### Round 30 (2026-11-29): a long list; done in parts (part 1 published v47, part 2 v48, part 3 v49, part 4 v50, part 5 v51, part 6 v52, part 7 v53)
The owner sent 11 items. Answers so far (close to their words):
- **3 Launch pad modes:** "ok" to the AI's view (two modes, each showing only its own buttons; with 5 and 6 one redesign).
- **4 Space stations:** explained (people count double for research; supplies bring people, wood, stone, iron; the stock
  pays for Expand); **no change for now**. Ideas for stations come in the later brainstorm.
- **8 Hand-flight fuel:** the gauge is exact (checked); **no change**.
- **Q1 Bridges:** **each end has its own** connect button. *(Built.)*
- **Q2 Request boats:** (a) an existing vessel **moves over** from another route; **trains too, only if the routes are
  connected**; planes too. *(Built.)*
- **Q3 Rocket factory:** it makes **any type of rocket** whose tech is unlocked, **the make chosen** there; it supplies the
  pads (yes). *(Not built: rocket part, follow-ups.)*
- **Q4:** reusable rockets need a **landing pad** to land anywhere that isn't space/orbit; if the pad is busy they **wait in
  orbit** for their turn; with no landing pad, the round-18 crash rules apply.
- **Q5:** "OCCUPIED" as a **big banner** on the pad card and over the pad on the map: ok.
- **Q6:** switching a pad's mode aborts only rockets **still on the ground**; ones in flight finish their mission.
- **Q7/Q8 Space content (later brainstorm):** propose ideas after the rest; the owner's own idea: an **orbital docking
  station** where ships launch and dock for a fraction of the fuel, rockets shuttle resources up to it, and resource
  caches drop down to landing pads. Intelligent aliens: loved the three ideas; **also aliens like the cutscene ones**.
  Monsters: needs more work. **No aliens inside the solar system**; found in deep space / far planets (a procedurally
  generated galaxy is planned later); late-game invasions as special events, to brainstorm.
- **Q9:** yes, alien designs as preview links once a direction is chosen.
- **Q10 Navigation:** when a computer is unlocked and you choose to pilot a rocket yourself: a **navigation menu**, a
  **countdown from 10 in large bright yellow** letters above it, every moon/planet/body the rocket can reach, and a
  transparent **dotted line** showing the path. *(Not built yet: follow-ups.)*
- **Q11 Couriers:** yes, the reply pops up when the courier returns; the diplomacy panel shows requests **in progress**;
  **with computers the message is instant**, but a reply still takes several seconds. *(Built.)*
- **Q12–14 Trade:** one simple screen replacing market and diplomacy trades (yes); **"Standing order"** (ok); it fires
  when a party **runs low**, and **you don't give what you're low on yourself**; at market rate or any agreed rate;
  **any party may cancel at any time**; market prices from world supply and demand, nations trading with each other
  too (yes). *(Not built: follow-ups.)*
- **Q15 Research:** **2.5× slower**; a **university** is needed to get past the middle ages, with **consistent gold
  and wheat**. **Q16:** yes, propose new techs between the walls (Mechanics, Flight, Spaceflight, Settling space).
- **Q17:** push what's clear; split the rest into steps checked with the owner.
- **Part 1, how it was built (AI's choices):** *Bridges:* `brEndTile`, `deckRoaded`, `bridgeEndDone`, `bridgeEndPlan(br,
  w)` (nearest road or settlement of that end's territory on that landmass, 30 then 90 tiles; the first end also lays
  the deck road), `bridgeEndName` (north/south/east/west), `bridgeConnect(key, w)` (w = 's' or 'b'; without w the old
  both-at-once behaviour). *Vessels:* `HUB_LINK`, `VESSEL_WORD`, `railNet(L)`, `vesselPlan(hub)` (this hub's route with
  the fewest vessels; donor = another route of the kind with 2+ vessels and an empty one, least goods waiting per
  vessel; trains only from `railNet`), `requestVessel(hub)` (order, in `MP_ORDERS`; `V.transit` seconds = distance ÷
  speed, at least 3; while in transit it isn't stepped or drawn; not saved, so a reload lands it at once),
  `vesselBtn` (the card button, greyed with the reason). *Couriers:* `COURIER` (speed 10 tiles/s, each way 2–40 s, a
  reply's thinking time 4 s with a computer), `courierAt(e)`, `courierText(e)`, `drawEnvoys(z)` (a porter, or a sailboat
  over water, with ✉ / "✉ answer"), envoys carry `t0`, `leg`, `think`, `wire`, `fx/fy/tx/ty`, `w`; `stepEnvoys` decides
  when the courier arrives (`e.r`, `e.dOp`) and notifies at `e.at`; the panel line `.envoy-prog` counts down. "Ask every
  nation" keeps its old 5 s.
- **Follow-up answers (owner, 2026-11-29, second set):** (1) rockets go from the factory to the pads by **haulers**;
  (2) the factory has **one rocket type selected** at a time (the other types greyed) and an extra **"Make one"** button;
  (3) a **job queue** for a pad in launch mode: "Great idea"; (4) **no autopilot along the navigation line**: autopilot is
  a separate choice, picked on its own, and the rocket goes by itself; (5) what a rocket can reach **scales with the type
  of rocket** chosen to launch; (6) a standing order's "running low" level: as proposed **for resources that are readily
  found on that planet**; rarer ones there (uranium or silicon on Earth, say) get a **lower level by rarity**, at the AI's
  discretion for each; (7) the market becomes "trade with everyone", **but gold gets preferential treatment**; (8)
  standing-order deliveries are carried by **porters** (via ports across water): yes; (9) the university is needed for
  **Mechanics and everything after it**; (10) university upkeep **2 gold + 3 wheat a second**, research **+15%**: yes; (11)
  computer nations get the **same 2.5× slowdown and need universities**: "The playing field should always be equal".
  The owner also asked: **rocket production must not happen at launch pads** (only at the factory), and the launch pad
  menu is still complicated: **a very small blurb under the button's words, on the button, without making it bigger**.
- **Part 2 (v48): the friend's second game and the blurbs.** The owner forwarded the same friend's game ("starting to
  glitch", then "too slow"): 8 hours, the whole planet one territory, **4,000 self-driving haulers**, 1,095 buildings,
  **501 planes on one air route**, 206 settlements, 20,969 troops (`tests/fixtures/friend-rockets.txt`). Found and fixed:
  (a) **a 3-second freeze** each time the C.A.I.S. relaid a road: it rerouted every moving hauler of the territory at once
  (~1,300 route searches in one step). Now only haulers whose route uses that road are marked (`v.reroute`, not saved)
  and they reroute in `stepCars` within the same `CAR_THINK_MS` allowance as choosing jobs (a real behaviour change: the
  others keep the route they had). (b) `landWay` ran a 40,000 search, and when that failed, a 400,000 one; now one
  400,000 search (it goes step for step the same, so it finds the same way; `asExp` = tiles the last `tilePath` went over
  decides the `longWayCache` as before): identical game, about half the search time. (c) Planes and boats lying almost
  exactly on top of one already drawn aren't drawn again (`onTop` in `drawVehicles`, grid of a fifth of the sprite, per
  kind and direction). Measured here (desktop, software graphics): worst step 2,746 → 158 ms; zoomed out the game ran at
  0.54 of real time, now 0.81 (zoomed in 0.88 → 0.99, and no 3 s stalls); a zoomed-out frame 187 → 14 ms. `perf_eq`
  identical on `owner-lag` and `friend-freeze`, and on this game without a road relay. Card buttons take `tip` (small
  print under the words, `.tipped` in `style.css`, same height as a one-line button); every launch pad button has one.
- **Part 3 (v49): the rocket factory and the OCCUPIED banner** (owner: "Great, now let's move onto the next steps", after
  the AI's plan below was given in the part 2 report). **No launch pad builds rockets any more.** A new building, the
  **Rocket factory** (Space, Spaceflight; *AI's numbers*: 100 stone, 120 iron, 6 chips, 8 MW; short of power it works
  slower, down to a tenth), builds the kind picked on its card: **One-way rocket** (home only; same price as before,
  `rocketCost`, computer discount kept) or **Reusable rocket** (once researched; `CFG.shuttle.cost`; needs a central
  computer somewhere). The picked kind is lit, the others greyed but tappable to switch (*AI's reading* of "the rest
  greyed out"). **Make one** queues one of the picked kind (up to 20, *AI's*); **Cancel one** takes the last back. By
  itself the factory builds one-way rockets for pads that want one: a pad's first, a pad with a job (station supply, a
  megaproject) and rockets ordered on a pad before factories existed (`rocketQ`). *AI's numbers:* 20 s a one-way rocket,
  45 s a reusable one. Finished one-way rockets wait at the factory (drawn there, "N rockets ready") until a **hauler**
  carries one to an empty pad (wanting pads first, then the nearest); a finished reusable rocket is **towed** to a pad
  like one that has landed. **Megaprojects** now need a factory rocket on their pad for each load (it is used up; the
  iron for the rocket is paid at the factory), so two megaprojects share one factory's output and take longer than
  before. A pad busy with a job shows **OCCUPIED** in big letters at the top of its card and over the pad on the map
  (from zoom 2). The pad card lost **Order a rocket**, **Cancel one** and **Buy a reusable rocket**; its lines say where
  rockets come from. The tutorial's Space and Reusable rockets steps say so too. The in-game AI and computer nations
  don't build factories (they never used rockets).
- **Part 4 (v50): megaprojects can be paused, cancelled, dismantled; pad modes and job list.** The owner asked "options
  to cancel or pause the mega projects which will leave them half done or they will be dismantled. Then move on to the
  next step"; answers (2026-11-29): (1) a paused, half-built Dyson swarm **keeps the power of what is built**; (2) cancel
  = **nothing back**: "an explosion graphic plays and when the dust clears, it is gone"; (3) a **finished** one can be
  dismantled too: with reusable rockets you **choose** between bringing it down for **half** its cost or self-destructing
  it; without reusable rockets it can only self-destruct; (4) flying a rocket by hand **skips** the job list; (5) jobs
  **can be moved up**; (6) a megaproject **shares** the pad: one load, then the next job, then another load.
  *Built (AI's choices):* Pause / Cancel… buttons on the pad card while a project is built (on any home pad; never greyed
  by OCCUPIED); paused → "Resume the …" (from that pad); a paused one frees its pad. Self-destruct: a 5 s blast in space
  (`MEGA_BOOM`; the swarm: twelve blasts going off round its rings, then grey dust that thins away; the drive: one), then
  it is gone. Bringing one down takes one return trip per load (Dyson 100 s, drive 48 s) during which it shrinks (the
  swarm's power falls with it); then half its cost goes into the pad's territory's stock **even past the storage
  limit** (*AI's choice*, so nothing is lost). A load already on its way up when you cancel turns back.
  *Pad modes:* once Reusable Rockets is researched, the pad card starts with **● Launch / Freight** (the picked one lit,
  the other greyed, as on the factory); this replaces "Make it a freight pad". Freight with jobs on the list asks first;
  going freight ends the list (supply stops, a megaproject loading there is paused) and a one-way rocket on the pad goes
  back to the factory's count (or its iron back with no factory); rockets in flight carry on (owner's Q6). *Job list:*
  every one-way job joins the pad's list: Build a space station, Colony ship to … (the spot is picked first), supplying a
  station, a megaproject's loads. When the pad's rocket is fuelled the first job goes; standing jobs (supply,
  megaproject) go to the back after each rocket, one-time jobs come off. A job that can't go yet says why at the top of
  the list; a supply job with nothing to send lets the next one go first. Each job has **✕** (a standing job: supply
  stops / the megaproject is paused) and **↑** (one place sooner). At most 12 jobs (*AI's*). The OCCUPIED banner stays
  while a standing job is on the list, but no longer greys the other buttons. The pad card's long explanations were cut
  to short status lines (every button explains itself in small print).
- **Part 5 (v51): the navigation menu for hand flight.** Owner's answers (2026-11-29): (1) at the end of the countdown the
  engine **does not start by itself**: the player starts it; (2) picking a destination **only shows the way**; (3) no new
  autopilot: "keep what was on the menu previously" (the pad's self-flying jobs: station, colony ship). *Built (AI's
  choices):* only with a computer unlocked (`bestComputer() >= 0`); pressing Fly the rocket opens the menu (left side;
  on a phone under the top bar) with the countdown **10 → GO** in big bright yellow; the engine can't start before zero
  (a toast says so). The list: **Orbit (a space station)** first, then the worlds and bodies in the sky, those this
  rocket can reach lit, the rest greyed "out of this rocket's reach", 5 at most. Reach (*AI's numbers*): trip-time units
  like the reusable rockets' range (the Moon 30, Aries 80, other bodies scaled by distance from the Moon's); a one-way
  rocket reaches **40** × the fuel it left the pad with, i.e. orbit and the Moon. Picked: a faint yellow dotted line from
  the rocket to the body (a dotted ring for orbit), and the flight readout gets a "→ The Moon" button that reopens the
  menu. The menu steps aside once the engine starts after zero. Reaching the body only gives a toast ("Rocket N has
  reached the Moon"): a hand-flown rocket still can't land there (it never could), told to the owner.
- **Part 6 (v52): slower research, the university, new techs; stations in your colours.** Owner (2026-11-29): continue
  through the rest of the list; **only one university** may be built; it unlocks with **Irrigation**; **all six proposed
  techs** are in; techs already researched stay. Built: every tech costs **2.5×** (`CFG.research.slow`, for you and the
  nations). The **University** (Housing; *AI's price*: 60 wood, 80 stone, 30 gold; one in the whole realm, any world)
  costs **2 gold + 3 wheat a second** from its territory (owner's numbers; **replaced in part 7** by an upkeep in proportion, see part 7) and gives **+15% research** (owner's); when
  the territory can't pay it **closes** (a notice; it reopens by itself when it can). **Mechanics and every tech built on
  it** (`UNI_GATE`, worked out from the requirements) can only be researched while it works; the research bar says
  "Needs a university (Build menu)" or "University closed: research stopped". New techs (owner approved the AI's list):
  **Mechanics** (after Carriages + Metallurgy, costs 2× (*AI's*); Steam Power and Gunpowder now need it), **Printing
  Press** (after Mechanics: research +10%), **Railways** (after Steam: rail stations and steam trains, which Steam used
  to bring), **Refrigeration** (after Electricity: +50% wheat storage), **Radio** (after Electricity: proposals go as
  messages, as with a computer), **Orbital Mechanics** (after Spaceflight, before Reusable Rockets: hand-flown rockets
  reach twice as far). Old saves: Steam or Gunpowder bring Mechanics, Steam brings Railways, Reusable Rockets bring
  Orbital Mechanics (`techMigrate`, also for the nations). **Nations:** the same 2.5× and the same gate, but **for now
  their university needed only Irrigation and cost them nothing** (part 7 replaced this: same proportional upkeep as you). The tutorial's Research step mentions the university. **Space stations** you own are drawn in your
  territory's colour (wings and ring), as nations' already were (owner, item 4).
- **Part 7 (v53): the trade screen, and the university's upkeep in proportion.** Owner's answers (2026-11-29):
  (1) the university's upkeep is **proportional to size, overall income and progress**, for nations **and the player**
  (a smaller realm pays less); (2) with **Everyone**, once you pick what you want, **the nations answer with their prices
  or what they'd pay**; (3) **gold goes through at the market price** unless you're at war with that nation; **at war with
  every or most other nations you get price-gouged**; **goods for goods costs nothing extra**; **anyone may refuse**, and
  refusing gold is much less likely; (4) **no price limits**: only what really limits a market; and the owner's rule
  (2026-11-29): **don't tune anything to the owner's own games; base it on in-game criteria only** (supply and demand and
  the rest); (5) **nations can propose standing orders too**; (6) item 9 (diplomacy clarity): the couriers and countdowns
  are "perfect", nothing more. Earlier answers kept: one screen replacing the market and diplomacy trades; standing orders
  fire when a party runs low (a lower level for goods rare on that world), never give what the giver is low on, either side
  may cancel at any time; deliveries go by porter (boats across water).
  *Built (AI's choices):* **University upkeep** = a share of the realm's own gold and wheat income: 10% at the start of the
  tech tree up to 30% with every tech, times its size against the average realm on the map (2 × size ÷ (size + average):
  ×1 average, up to ×2), same rule for nations (their income: their treasury and harvest per tile). A realm with no gold
  income pays no gold. The card shows the bill. *Trade screen* (tap the gold, or **Trade** on a settlement; the diplomacy
  panels have "💰 Trade with …"): partner chips (🌐 Everyone, each nation, ⚔ at war), **You get** / **You give** boxes,
  "Add to" tabs, the resource tiles with their market price, +1 · +10 · +100 · ✎, "Settle the difference in gold at the
  market price" (on by default), "Standing order" (one nation), the go button, the prices that came back (each with its
  seconds left and **Accept**), the standing orders (each with ✕). Settlements can still be traded with one nation (up to 3
  each side). *Prices:* each good's market price = its old base value × (wanted ÷ held)^0.6 across every nation and your
  home-world territories (held = stock; wanted = half of what each can store, nations only goods they use); a nation's own
  price leans by its own shortage or plenty after the deal ((wanted ÷ held)^0.5, kept within ×0.2–×5 of the market) and
  personality (opportunist +8%, scholar −3%, others +2%); at war with more than half the other nations, prices to you rise
  up to ×3 (all of them). *Refusals:* at war: always; opinion below −30: no goods-for-goods; below −60: no gold either.
  *Everyone:* a courier (or message) to each nation; each quote = what it can spare above its own low level, at its price;
  it pays only gold it has; a quote stands 90 s; a lasting notice when all are back. *Counter-offers:* the same deal for the
  gold they'd want on top; if you can't pay it, less of what you asked for. *Standing orders* (yours: you get goods when
  you run low; theirs: you send when they run low, they pay the market price): at most one delivery per 45 s; "low" = a
  quarter of storage (nations: half of what they want) × how common the good is on that world (√ of its deposit tiles
  against the commonest, 0.15–1; wood, stone, wheat 1; chips, batteries 0.3); cancelled by them at war or below −40
  opinion (with a notice); cancelling one yourself costs −2 opinion. Nations trading with each other now pay the market
  price in gold. The C.A.I.S. trade manager sells to the best bidder and buys from the cheapest nation (no market of its
  own). Rush costs use the market price (+25%). With the other player in Rivals: one-off offers only (no standing orders).
  **Not built yet:** aliens (item 7).
- **One-way rockets on every world (v54, owner 2026-11-30: "Option a").** The owner asked why the Launch / Freight switch
  showed on Earth's pads but not the Moon's: one-way rockets used to be made and launched at home only, so pads elsewhere
  hid it. Now on every world: a rocket factory makes one-way rockets, haulers bring them to pads, pads have the switch, the
  job list and colony ships (to any other world, home included, on `worldGap` trip times), and a rocket can be flown by hand
  (its navigation lists the worlds and bodies in that world's sky, with your home world; "Orbit round the Moon").
  *AI's choices (the owner didn't answer this part):* **space stations still go up from home only** (no "Build a space
  station" or station supply away from home; a hand-flown rocket in orbit elsewhere can't become a station); a pad away
  from home gets no first rocket unasked (those pads were landing pads for reusable rockets), only rockets ordered with
  Make one or needed by a job; the Dyson swarm still goes up from home only.
- **Freight between worlds (v55, owner 2026-11-30).** (1) Every **freight pad, everywhere** (home too) gets a reusable
  rocket built for it automatically **when there are enough resources**; reusable rockets of every mark carry goods
  **between any worlds**, going where a world is short of what another can spare. (2) A world with no factory: a rocket
  that comes there with a delivery is put on a pad there and **makes a delivery back when needed**. (3) **One rocket on a
  pad at a time, and that is the only limit; rockets aren't paired with pads**: they use whichever pads they can.
  *AI's choices:* the factory builds a rocket for an empty freight pad only while the whole fleet has fewer reusable
  rockets than there are freight pads on all worlds (counting rockets already flying to or landing on that world), so
  the fleet doesn't grow without end; a rocket that lands is towed to a free pad of that territory (freight pads first,
  never one holding a one-way rocket or another reusable one) and waits "for a free launch pad" if none is; a rocket
  away from home with nothing needed **waits on its pad** (before, it always flew home, with surplus or empty); home's
  own shortages now count (before, a colony only sent home what it had too much of); trip times are from the world it
  leaves (`worldGap`), and its range is checked from there too.
- **Aliens, step 1 (owner, 2026-11-30): design the races first**, then how they show up in the game, then other techs
  such as the docking station. The owner's answers: keep all six first ideas (Arbiters, Vel'Shari, Kraal, Lumen,
  Stoneborn, Remnant) and add more, **including a mushroom one**; divide them into **intelligent life forms (5 to 7),
  monsters (3 to 5) and other intelligences (the Remnant plus at least one more)**; **all scientifically possible in
  theory**, each **highly distinct**; for the intelligences, show **their settlements, their technologies and what they
  can do**; tone: **a wide variety: most monsters terrifying, some intelligences very intimidating, the living peoples a
  wide range**. "We will go further into detail about all of this as we work out the details." *Built:* `aliens.html`
  (preview only): intelligent life: Vel'Shari, Lumen, Stoneborn, Mycelari (the mushroom), Thalassi, Skaari, Arbiters;
  other intelligences: the Remnant, the Choir (living plasma in a star), the Archive (a Matrioshka brain); monsters: the
  Kraal Swarm, Void Leviathans, the Gravemaw, the Bloom. Each has three pictures (them, their settlement or lair, their
  technology or how they hunt), who they are, settlements, technology, what they could do in the game, and "why it could
  be real" (the science). All names, looks and abilities are the AI's proposals, open to change.
- **Aliens, round 2 (owner, 2026-11-30):** "Generally very good, I like all the designs besides for the gravemaw. It is
  very very generic": make it **much more grotesque and frightening**, same function, **creepier things like weird
  appendages**. **Refine all of them** (looks, facts) and show **how their tech would look in the game, from the surface
  and from space: their transport, military and other units and buildings, from every viewpoint (zoomed in, zoomed out,
  in space)**. *Done (AI's designs):* each card now has: what they look like; **In the game: zoomed in** (top-down tiles
  in the game's style, their buildings, haulers and fighters, labelled); **map view** (chunky pixels, how their land and
  units show zoomed out); **in space** (ships and stations); then their home and technology. Lumen: cloud tops; Thalassi:
  the ice from above and a second layer under it; Choir and Archive: their star and the star map; the Leviathan: orbit
  and the system map (no ground); the Gravemaw: no space view. Each card also lists "what you would see in the game"
  (named units and buildings) and two more facts (lifespan, numbers, senses...). **The Gravemaw was redrawn**: bloated,
  pale and see-through with organs showing, blind milky eyes, a mouth that peels open in four flaps lined with hooked
  teeth, a barbed tongue, grasping limbs with too many fingers, and long jointed "listening-fingers" it pushes up through
  the ground round its hunting grounds (in the game they show up in a ring round a busy mine a day before it strikes).
  The other portraits were kept as they were.
- **Aliens, round 3 (owner, 2026-11-30):** "refine the detail on all of these images much much further". Answers: (1) the
  in-game views: **between the game's look and near-realistic, leaning towards the game's look**; the pictures of the
  aliens themselves "and images that will automatically be appearing in game": **near-realistic** (*AI's reading*: the
  portraits, homes and technology pictures); (2) the in-game views **much richer** than the game's current art (they show
  what the real sprites should become); (3) **no** tap-to-enlarge; (4) **all 14 in one go**. *Done (AI's designs):* every
  picture (82) redrawn with lit, textured surfaces, soft shadows, glows, haze, lit clouds, realistic planets (oceans,
  continents, clouds, night lights, atmosphere), film grain and a vignette; in-game views with textured, lightly lit tiles,
  rounded sprites with shadows and more detail on every unit and building (labels kept). The Gravemaw portrait is new
  again: its body rises out of torn ground at a mine at night, the mouth at its top end open towards the viewer, four
  ragged flaps peeled back, rings of irregular hooked teeth down the throat, blind eye clusters on the rim, the barbed
  tongue round a hauler, fingers from its back and from the ground, grasping limbs with too many fingers. The Vel'Shari now
  stand in a bazaar inside their ring (its floor rising into the sky); the Arbiter is a head-and-shoulders portrait in a hall
  of judgement; the Kraal soldier has spines; the Leviathan has a veined sail and feeding fringe. Texts unchanged.
- **Aliens, round 4 (owner, 2026-11-30): redrawn from the owner's reference pictures.** The owner sent pictures made with
  ChatGPT (four versions of a sheet of all 14, sheets of their in-game look, a game-screen mock-up, two late sheets for the
  Gravemaw and the Leviathan) plus four inspiration pictures (one signed by a real artist, Alex Ries, so only the idea was
  borrowed; those four are not on the page). Answers: (1) **where the versions differ, the latest wins** (the Leviathan:
  a galaxy-skinned whale-shark); (2) **the Gravemaw keeps its listening-fingers; the pale, many-legged beast with the huge
  jaws is its eating tentacle: the maw is one of a few tentacles, in addition to the fingers** (the owner rejected the
  purple sucker tentacle); (3) in-game views **stay drawn from above** (not the angled view of the references);
  (4) **the reference pictures go on the cards for now, with the new drawings too**; the AI may adjust designs to fit the
  original descriptions ("a lot of discretion"). *Done (AI's designs):* Vel'Shari bird-headed with red-gold crest plumes,
  eyed tail plumes, purple-blue skin, gold-and-blue spires; Lumen float with a golden honeycomb lattice; Stoneborn with
  blue crystals along the back; Mycelari violet caps veined with light; Thalassi blue-violet with golden lights and a
  sunken spire city; Skaari gold-bronze hackles, red crest, blued steel, snowy mountains; Arbiters grey, robed, with a staff
  and blue light (the beam stays green); Remnant black with red eye clusters; Choir a turning vortex of strands above its
  star; Archive's portrait is now its avatar of light in turning rings (the Matrioshka brain became its home picture);
  Leviathan the galaxy whale-shark; Gravemaw: body never seen, listening-fingers, and eating tentacles = segmented arms
  with legs down both sides ending in a maw (armoured head, hooked teeth, two curved mandibles, blind eyes); Bloom with
  stalks of glowing bulbs. Texts updated to match.
- **Aliens, round 5 (owner, 2026-11-30): the Gemini references.** The owner shared a Gemini chat that read the PDF and
  drew 8 tilted in-game scenes (Vel'Shari, Lumen, Stoneborn, Mycelari, Remnant, Choir, Archive, Leviathan; its Thalassi
  failed; none for the other five) and wrote a style guide. Asked to "alter the art to reflect the cooler parts".
  Answers: (1) **keep the in-game views from straight above**, borrowing Gemini's richer, more solid look; (2) **all 14
  races** (all 15 in-game views); (3) **no made-up game screen frame** (Gemini's top bar, minimap, side buttons), only
  the dark name labels. *Done (AI's designs):* long cast shadows showing height, contact shadows, lit tops with a
  shine, glowing parts lighting the ground, richer ground; the Gemini pictures are on the cards as references
  (`aliens/ref/<id>-gemini.jpg`, cut from screenshots of that chat). Three of Gemini's ideas added to the texts: a
  Vel'Shari contract crystal turns dead grey and cracks when its deal is broken (drawn too), the Arbiters' green beam
  leaves a scar that glows like lava, the Kraal get a ☣ warning badge on the map. The other pictures (portraits, map,
  space, home, technology) are unchanged.
- **Aliens parked (owner, 2026-11-30):** "This is very good. I'd like to save this and put this to the side for now",
  added to README.md (section "Alien designs") so any AI refining the game can refer back to it. **Treat the designs as
  approved; don't change them unasked.** Next, when the owner returns to it: how each race shows up in the game, then
  other space techs (the orbital docking station).

### The galaxy (2026-11-30, being designed; nothing built yet)
The owner wants a procedurally generated galaxy: stars, planets and moons orbiting realistically, most rocky worlds
landable if conditions allow, as realistic as possible at the least cost to the game. References: yclen's galaxy demo
(https://yclen.github.io/map-factory/galaxy-demo/, source in github.com/yclen/map-factory `galaxy-demo/`, rules in
`js/rules.js`: 1,000 stars, 4 arms, red/yellow/blue stars, planet type by starlight "heat" and frost line, the same
Sun system as ours) and another AI's answer (types × settings; seed everything; orbits on rails; its 3D-engine advice
doesn't apply here). Owner's answers so far:
- **~1,000 stars, a fixed galaxy** from the map's seed. **Our solar system stays exactly as it is**, placed in a spiral
  arm **about 1/3 of the way out from the centre**.
- **Travel:** keep the Alcubierre drive; the AI is to propose **one step up from it, from real scientific hypotheses**.
- **Landing:** rocky planets and moons landable (domes where no air); **humans can't land on gas or ice giants**; harsh
  worlds need techs. **Later, with the alien technologies, some aliens settle giants in some way, and the player can
  get those techs from them** (owner: to be worked out then).
- **Variety matters most:** the owner wants as much variety of worlds as possible. The AI is to **design one or two
  realistic survival technologies for each kind of world.**
- **Performance (answer 5: a and b):** map size follows the body's size; worlds the player isn't on must put **as little
  load as possible on the game while keeping what's needed to carry on**; and in general **expansion must not slow the
  game or hurt play**.
- **Aliens:** the galaxy marks their places but **no alien appears until the owner approves**; note which races have no
  home star of their own.
- **Resources:** only the existing ones for now, spread by world type; the owner is **open to new resources later**.
- **Orbits:** whatever is more realistic (so: elliptical, on rails). **A preview page first** (like the aliens), then the
  game. One smooth zoom from your world to the galaxy; tapping a star shows its system and a card per world.
- **Second answers (owner, 2026-11-30):** all the combinations of type, temperature, air, water, gravity and hazards
  (impossible ones removed) **and** the rare special worlds (eyeball, carbon, iron, hycean, two-sun, rogue, stripped core)
  are in. **Wormholes** (traversable, Morris–Thorne) are the step after the Alcubierre drive. **Wars on worlds you aren't
  watching carry on as a summary** (answer 5a). Survival technologies: **each is its own research**, and the owner wants
  **more of them, creative ones too** (e.g. floating habitats on the gases of Venus-like worlds and of giants like Zeus),
  **some credited to alien species and not automatically open to the player**; **water may become a resource** (AI's
  discretion). **Don't build the technologies yet**: they come out together with the aliens, more polished; first a
  **design page to refine them together** (like the aliens page). Which aliens have no home star: the AI is to check its
  own alien notes, and to include **how even the unintelligent monsters spread from planet to planet** (AI's liberty).
- **Done at once (owner, 2026-11-30): chips are carried from the chip factory** by haulers like every other resource
  (cobalt and silicon already were), and **the domes became bubble habitats** (the look changed to clusters of bubbles).
- **The technology design page** (`techs.html`, 2026-11-30, v64): every proposal there is the AI's, waiting for the owner's
  answers to its questions. Correction recorded there: the Kraal and the Gravemaw do have a world they came from; the races
  with **no home star** are the Vel'Shari (caravan-rings), the Remnant (belts anywhere), the Void Leviathans (drift between
  stars) and the Bloom. Water proposed as a resource **off the home world only**. Next: the galaxy preview page.
- **The galaxy preview page** (`galaxy.html`, 2026-11-30, v65; owner: "Yes, please show it to me"): everything on it is the AI's proposal, waiting for the owner's answers to the five questions in its About panel (real galaxy size or shrunk, year length per system, map sizes, same galaxy for both players, missing world kinds). *AI's numbers:* 16% bulge / 64% arms / 20% disc; star kinds by real frequency; 30% companions (40% of them close); planet counts and spacing ×1.4–2.1; map size = 1,000 tiles × the world's radius (150 to 2,000).
- **Answers on the preview (owner, 2026-11-30):** (1) "looks pretty good"; **put this galaxy into every cutscene that shows
  a galaxy**; (2) **keep the immense scale** (real size, stars far apart); (3) the 12-minute year for every system: "a good
  idea, but not at the moment"; (4) map size by world size: good, **but the Moon must stay fairly large**, clearly smaller
  than Earth and the planets yet still large and fun; (5) **same galaxy for both players**. **Next: the galaxy in the
  game:** players can move round the galaxy and tap stars and planets as in the preview; a card shows the basic facts,
  **with nothing about technologies or aliens** (not in the game yet); **none of them can be reached for now.**
- **Follow-up answers (owner, 2026-11-30):** **no Galaxy button** in the Command panel (you zoom out to it); keep the
  existing Home / Map / Return to map ways back. **Don't put technologies or aliens in the game** (still being drafted).
  No "out of reach" line. The Moon: **shrink it halfway to the planned size now, moving everything on it closer together
  so nothing falls off the edge**; the full shrink (and Aries) waits until galaxy worlds can be reached. "The earth moon
  should also be a very large moon in comparison to most moons." Other systems' worlds **move**. Cards show the basic
  facts **and** resources.
- **Built (2026-12-01, v66), AI's choices:** zooming out past the solar system shows the galaxy (the same stars as
  `galaxy.html?seed=<map seed>`, so both multiplayer players see the same one); tap a star → its card and a smooth flight
  into its system; tap a world → its card (kind, orbit, year, size, gravity, temperature, air, water, life, hazards,
  resources, moons) and a flight to it; tap the Sun → back to our own system (drawn by the game as before). No card
  says anything about technologies, aliens, reaching it or map sizes. Worlds of other systems move on the game clock
  (years = game time ÷ `SUN.year`, Kepler). Panning, pinching or the wheel stop a flight. The galaxy cutscene now uses
  this galaxy's picture, starting on the Sun. **The Moon:** 0.83 of home's width (diameter about 825 tiles instead of
  996; the planned size was about 0.66; *AI's numbers*), so still far bigger than most moons in the galaxy. An older save's
  Moon is moved in on loading (every building, field, road, rail line, hauler and rocket target scaled towards the middle;
  a building whose new tile is taken goes to the nearest free land tile; land owned shrinks with the map; walls,
  roads out to buildings and bridges on the Moon are redrawn from their ends, bridges dropped; goods waiting on Moon quays
  go into their territory's stock). A new game's Moon is generated at full size and then shrunk the same way.
- **Technology pictures (owner, 2026-12-01):** the owner chose the next projects: (1) the technologies, (2) the aliens in
  the game, (3) the orbital docking station, (4) reachable galaxy worlds; 13 questions were asked about them and are **still
  unanswered**. First, at the owner's request: **pictures for all the technologies** (all of them, "all 35": 43 in fact),
  each **the technology at work plus a top-down in-game view, and a space or galaxy-map view where that is where it
  lives** (the AI's suggestion, owner: "What you suggest"); **a plain copy with written descriptions for other AIs**
  (yes); and while doing it, **refine the technology concepts further** (owner). *AI's choices:* four tiers; for each
  technology concrete "In the game" details with proposed numbers (power, costs, speeds, bonuses), several new buildings
  (Laser array, Pulsar observatory, Water reclaimer, Geothermal plant, Melt drill, Field coil, Cable mine, Fusion plant,
  Grow-light farm, Core mine, Rail city, Mind vault, Seismograph…); the finished Alcubierre drive becomes a starship
  (colony, troops or a gate kit; ~1 min per 20 light years; 100 ly a jump, 500 with pulsar navigation); wormhole gates are
  megaprojects in orbit paired like a link (200 MW each while open); the docking station is an upgrade of the space
  station; the questions on the page were rewritten (9). None of it is in the game.
- **Balance pass and brainstorm (owner, 2026-12-01: "Make it better and more balanced … exercise some freedom … brainstorm
  additional layers of content we can add after we finish with this"; the owner was away, so the AI decided everything):**
  the technology page got a **Balance** section (`techs/balance.html`): hard needs (can't settle) vs soft needs with **one
  standard penalty** (settlements capped at a quarter of their people; penalties add up but never below a tenth); research
  multiples by tier (×1, ×1.5, ×2, ×3; wormholes ×4); new power sources placed between the game's own (geothermal 15 MW,
  fusion 120 MW, caged black hole 500 MW against steam 8, oil 14, reactor 45, receiver 250); upkeep (2–5 MW per settlement)
  as the main price of harsh worlds; troop bonuses capped at +25%, build speed at ×1.5; every alien technology with a
  drawback. Each card now shows its research cost, building costs and trade-off. Changed for balance: fusion 150 → 120 MW,
  rail-lances +40% → +25%, assembly −30%/×2 → −20%/×1.5 (only where an assembler stands), a mind 10 → 5 people (max 100),
  caged black hole → 500 MW, geothermal at home only on volcanic or mountain ground, exoskeleton troops' bonus only for
  troops trained on heavy worlds. People in the pictures were redrawn in proportion. **`future.html`** holds the brainstorm.
  All of it is the AI's proposal, none of it in the game; the 13 earlier questions are still unanswered.
- **The opening (owner, 2026-12-01, v67):** a one-time scene **the first time the game is opened on each device** (old
  players and new players alike): the view zooms out **all the way to the whole galaxy**, then back in to **a view of the
  whole Earth**, then the game resumes (or starts). **Unskippable.** **Slower and grander** than the 12 s first proposed,
  with **a dramatic quote about the vastness of space** fading in and out **across the bottom of the screen** as it zooms
  out and in, **its last part concluding and fading as the zoom back in on Earth finishes** (owner suggested Carl Sagan
  or another famous thinker, "select your own quote"; one quote for the whole thing preferred, several allowed).
  *AI's choices:* Blaise Pascal, *Pensées* fragment 72 in W. F. Trotter's 1910 translation (public domain; Sagan's own
  words are still under copyright), shown in seven parts in order with the passages between left out, ending "What is a
  man in the Infinite? — Blaise Pascal, Pensées"; timings 17 s out, 7 s on the galaxy, 17 s in, 3.5 s for the last words
  (about 45 s); the game waits (as for all cutscenes); only "The Sun · you are here" is named on the way; in multiplayer
  each player sees it on their own screen; the tutorial's offer and any owed creative-mode scene come after it; it starts
  from wherever the saved camera was and ends on the whole Earth (home world). It is marked seen only when it has played
  to the end (closing the page mid-way plays it again next time).

- **The tech tree (owner, 2026-12-01, v71):** the technology design page became a full tech tree with branches and eras as
  sections: **green** in the game, **red** proposed (brainstormed), **yellow** proposed and further refined but not in the
  game. Owner's answers: (1a) the designed technologies are yellow, and **brainstormed technologies go in red** (from
  `future.html`); (2) **on the tech design page only for now** (the game's research screen is unchanged). Tapping a
  technology shows its information; **tap off it or ✕ to close**. **Alien technology in separate trees you can toggle to**;
  **an alien technology humans can unlock also stands on the human page, not connected to the tree**. *AI's choices:* the
  era names; the branches; where each technology sits; the 23 red technologies drawn from the brainstorm (Code of Laws,
  Currency and Taxes, Workshops, Theatres and Libraries, Banking, Republic, Medicine, Naval Warfare, Military Logistics,
  Meteorology, Ecology, Espionage, Submarines, Carriers and Fighters, Technocracy, Orbital Warships, Xenoarchaeology,
  Xenodiplomacy, AI-run State, Ring Habitat, Stellar Engine, Matrioshka Brain, Transcendence); the ten alien trees (4–6
  technologies each, three stages, the red ones drawn from the approved alien designs; monsters have none). The owner also
  asked that the design pages be **listed in the notes and kept up to date with the game** (top of this file).

- **Alien pictures and ability trees (owner, 2026-12-01, v72):** (1) **every alien technology the player can view gets
  pictures** (answers: all of them; two each: the technology at work and how the player would see it in the game, as for
  the human ones). (2) **Some aliens and monsters have an ability tree instead of, or as well as, a tech tree.** Answers:
  (a) the four monsters get **only** an ability tree; the Choir, Lumen, Mycelari and Remnant get one **as well**;
  (b) abilities belong to the creature's **growth cycle: as it grows it unlocks new abilities, and the strength of each
  depends on that individual's own age**; (c) two pictures per ability. *AI's choices:* the abilities (45), their growth
  stages and prerequisites, all red; their look on the page (round-ended nodes with ✦, under an "Abilities" heading);
  every picture and description.

- **The telescope ladder (owner, 2026-12-01, v73):** at first (cutscenes aside) the player **cannot zoom out past the
  solar system**. A **telescope** lets you zoom out to the **~500 nearest stars**, their planets not made out. The next
  upgrade: zoom **all the way out**, **~700 of the brighter or nearer stars**, the **planets of a few of the nearest
  systems** with only what an astronomer could easily work out. Next: **every star**, planets in **about half** of the
  systems (**nearest first**), and of those **only the nearest quarter** with full information (answer 2a). Next: **every
  planet**, full information for the nearer **50%**, partial for the rest. Last, the **observatory**: every star, full
  information on every planet. Owner's answers: **one building on Earth, upgraded in place**, all on the ground; **nearest
  first**; **everyone starts at level 0**, existing games too; the space telescope, interferometer and deep-space
  observatory go on the tech tree as **red drafts** "that make sense for the game". *AI's choices:* the names (Telescope,
  Radio telescope, Radio array, Great telescope, Observatory), the techs (new **Optics** after the Printing Press, then Radio,
  Electronics, Computing, Q.C.A.), costs, Build → Space, one in the realm, home world only; "a few" = 6 systems; "partial" =
  kind (from size and mass), orbit, year, size, mass, rough temperature; creative mode sees all; computer nations build none;
  Rivals: each player their own; co-op: shared (it's the realm's building); the red drafts made to add something the
  ground ladder doesn't (watching what moves in the solar system; maps of far worlds' surfaces; alien signals and early
  warning).

- **Alien encounters: the Vel'Shari and the Kraal Swarm (owner, 2026-12-02; being built).** The rule "no aliens in the
  solar system" holds **under normal circumstances**; these are **temporary encounters triggered only in specific
  scenarios**. *Vel'Shari* conditions (all): **every technology researched** (creative mode counts); **landed on at least
  one moon and one planet**; **at least 2–3 computer nations still alive and actively trading with you**; **a lot of
  trading** (AI's reading: 20 trades). *Kraal* conditions (all): **you wiped out at least two nations**; **settled at least
  two bodies with very weak or no air**; **used at least two nukes**; **2,000 haulers or more** (renting Vel'Shari hover
  porters doesn't count). **Spawning:** once the conditions hold, a small chance it happens at a random moment in the next
  10 minutes, the chance rising a little every 10 minutes, so that it **certainly happens within an hour of play**. **Kraal
  warning** by telescope level: with an observatory 10% none, 25% 30 s–1 min, 30% 1–2 min, 30% up to 3 min, 15% up to
  5 min; worse for each level below (AI's discretion); the only warning: "Astronomers detect a meteor heading in the direction
  of <world>". **The Kraal come only once a game, never on Peaceful, and if left unchecked destroy everything.** The
  asteroid can land **anywhere**, more often on a world with weaker or no air, the odds leaning slightly towards a place
  with more living things. *Vel'Shari arrival:* a **very dramatic cutscene** (their ring appears in orbit as if out of thin
  air); they **beam one of their kind down**; he **stands in a major part of your territory with a "!" over his head**;
  tapping him gives **trade options**: the first **three** basic ones = **rare resources very cheaply**; anything more needs
  **a deal over the contract crystal**. Deals (owner + AI): **renting their hover-porters** (fly anywhere, no roads, ports
  or pads, between worlds, each carrying a low-level rocket's load); **star charts** = your telescope is **maxed out**;
  the AI's timber pact and brokered peace; **information, once**: if you haven't fired enough nukes to draw the Kraal, a warning
  to **keep away from nuclear weapons**, hinting at the destruction; if you have 2,000+ haulers, instead a **vague warning
  about too many of them**; then an offer that **they pay you to agree not to use nukes** (using one breaks the deal) or
  **buy haulers from you**. **Keep every deal and don't change terms in your favour** and you unlock the **Shiny
  Whatchamacallit**: a rainbow crystal, up to **10**, very expensive, for gold **or** wood, shown in a small corner of the
  inventory; tapped: "You have no idea what to do with this but it's cool". **Breaking a deal: they leave and never come back
  that game; otherwise they stay.** All trade with them goes through that envoy. **Both aliens at once:** at the top trust
  level the Vel'Shari offer **very expensive help**; their troops sweep in and likely turn the tide. *Kraal:* **as violent
  and terrifying as possible, almost unstoppable**; abilities from real insects (army-ant bridges, bombardier acid, termite
  tunnels, locust stripping, parasitoid eggs, trapdoor ambush, driver ants; **no hornet panic**); **in a creative game also
  Ravenous Consumption** (they breed faster after eating grass, trees, troops, haulers, buildings, settlements; bonus sizes
  and lengths AI's) **and Group Predation** (troops surrounded and not holding them off lose soldiers pulled into the swarm
  and torn apart). Escort skiffs: **not now** (put in the brainstorm). **Alien technology stays off limits.** Rivals: each
  player's own conditions. **Cutscenes for both arrivals, as preview links first to workshop together.**
- **Built (2026-12-02, v75), AI's choices:** "trade a lot" = 20 trades with nations (any kind); "actively trading" = 2 or more
  nations that traded with you in the last 10 minutes; "landed on a moon and a planet" = a territory on the Moon and on
  Aries; "very weak or no air" = the Moon and Aries; the odds per 10 minutes 10%, 15%, 25%, 40%, 60%, then certain; the
  owner's warning chances add up to 110%, so they are used in proportion (about 9 / 23 / 27 / 27 / 14%), and each telescope
  level lower shifts them towards no warning (none at all: 80% no warning). The landing world: the Moon ×3, Aries ×2, home
  ×1, times up to ×1.5 by its share of people, haulers and troops. **The spot (owner, 2026-12-02): random** on that world's land (`krRandomSpot`: any land tile, not sea or polar ice; also for a second hive-asteroid and the preview), and **the scene shows exactly that spot** (the impact, the crater and the stain are where the swarm then starts). **The envoy on the map is the size of a porter** (owner, 2026-12-02: `vsSize` = the porter's box, clamp(z × 1.15, 12, 34) px; drawn from zoom 1.2 like haulers).
  *Vel'Shari:* rare goods = the 3 rarest of oil/uranium/silicon/cobalt/iron on Earth, at 30% of the market price, lots of
  100 or 500, paid in gold from the envoy's territory and beamed straight down; deals: hover-porters 5 for 10 min, 900 gold
  (they work on their own: carry a building site's paid goods, else the worst shortage another territory on any world can
  spare; 14 tiles/s, 20 s between worlds, 400 each); star charts 2,000 gold + 300 chips; timber pact 300 wood every 5 min,
  6 times, paid 2× the market price, 60 s grace when short; brokered peace 1,000 gold, keep it 20 min; information 500 gold
  (shown while you've fired under 2 nukes or have 2,000+ haulers; the haulers text when 2,000+, else the nuclear one); the
  nuke promise pays 3,000 gold and counts as kept after 15 min; they buy haulers at 12 gold each (100/500/1,000; never a
  territory's last); trust stars at 1/2/4/6 deals kept; the Whatchamacallit 25,000 gold or 60,000 wood, from 4 stars, never
  after haggling; their help 30,000 gold + 8,000 iron + 2,000 chips: 90 s of clearing, then 85% the queen-hive dies (else it
  is left at 30%). Haggling = a quarter off, remembered. Backing out (button on a running deal) = breaking it.
  *Kraal:* spreads 3 tiles/s + 2.2 per mound (a mound per 1,500 tiles); garrisons within 10 tiles clear 0.35 × √(troops ×
  attack) tiles a second and lose troops by how much swarm is near and the queen's age; troops sent in push through,
  clearing as they go; the queen-hive's strength 400 rising to 3,000; a grown queen-hive (20 min, 2,500+ tiles) throws
  another hive-asteroid at another of your worlds (90–180 s later, with the same warning rules); eggs hatch in 60–120 s;
  ambush: a quarter of haulers within 2 tiles each 2 s, a quarter of those get away carrying eggs; Ravenous Consumption
  (creative): a meal adds to a breeding boost (a tile 0.002, a building 0.05, a settlement 0.3, a soldier 0.004, a hauler
  0.02; up to ×4, halving every 30 s); Group Predation (creative): troops facing 1.5× their number of swarm tiles lose 3% a
  second more. Co-op: the second player sees everything and can use every button (orders); offers only the host's game makes.

### Climate, seasons, weather, disasters and events (2026-12-02; built, v79)
The owner asked for a draft of how weather, seasons, natural disasters and events would be added (`weather.html`), then
answered it and asked for everything to be built and published at once. **Owner's decisions (2026-12-02):** climate
**scientifically accurate** and in **bands by latitude**: Earth keeps its **poles at the top and bottom of the map** (as the
game already drew them: `CFG.poles`, caps by |dy|), with an **equator across the middle**; biomes may be added; **every world
has its own climate, weather and disasters, true to it**; some worlds (some super-Earths and others) have climate **in rings**,
depending on the world. Weather "good". Disasters as described; **meteors hit the Moon too and leave a new crater**.
(1b) **8-minute seasons**; (2b) seasons are **a real force to plan for**; (3) **volcanoes and meteors may destroy** buildings,
the rest only damage; (4) **Peaceful has no disasters**; (5) **plague → brainstorm**; (6) **winter heating with wood →
brainstorm** (owner "not super into the idea"). Follow-ups: (1b) **only new maps get the new biomes** (existing games still
get bands, seasons and weather); (2b) deserts **mostly by the real rules, a few left to chance**; (3) **build everything,
then publish once**.
*AI's choices (all numbers are the AI's):* the bands at 10/23/35/55/66° (latitude = distance from the middle row ÷ the
disk's radius × 90, so the ice caps start near 75°); one season clock per world, opposite in the two halves, Aries' year
1.88× (seasons ~15 min), none on the Moon; an old game's clock starts at its first load with this version (spring in the
north); wheat by season (`SEASON_WHEAT`: temperate 1 / 1.15 / 1.25 / 0.6, subarctic 0.8 / 1.1 / 1 / 0.2, dry belt 1 / 1.05 /
1 / 0.9, tropics ±20% wet/dry, equator 1); biomes' wheat (rainforest 1.1, temperate forest 0.9, taiga 0.75, scrub 0.8,
tundra none) and off-road speed (rainforest 0.8, taiga and tundra 0.9); snow to 38° at the depth of winter, off-road 0.7;
spring mud 0.85; sowing ×1.5 in spring, ×0.5 in winter; attacks in snow lose ×1.2 and gain ground ÷1.2; nations hold off a war
when winter is at their border (70%, 40% on Hard/Murder); ports at 55°+ frozen in winter for sailboats and galleons; the
Granary (wood 30, stone 20, +150 wheat stored, any number). Weather: a slot every 12 s per world (home 60% chance, Aries
40%), each kind's size, life, speed and effects in `WX` (e.g. rain fields +20%, off-road −10%; storm propeller planes −40%,
boats −30%; hurricane boats and planes −70%; blizzard everything −50%, planes grounded; sandstorm −40%); Aries gets Earth's
weather once 40% terraformed. Disasters: one every ~17.5 min on average (Easy ×1.5 the gap, Hard ×0.8, Murder ×0.7), none
before 20 min of the climate clock; weights by world and season (`disChoices`); volcanoes on the highest mountain of 70×70
blocks within 40 tiles of the sea (about half of them, up to 9), 2–5 min of smoke, 70–180 lava tiles, ash 55 tiles (½ wheat
for a season) then rich soil (+30% for two years); quakes magnitude 5.5–8 at home (4–6 Moon, 4.5–6.5 Aries) along 6 faults,
radius 6×1.6^(mag−5), quake-proofing −70%, roads cracked closed 45 s, a tsunami from magnitude 6.8 under the sea; floods on
land within 3 tiles of the sea, 90 s, farms lose the season, settlements a tenth of wheat, wood, stone, walls hold the sea;
wildfire spreads with the wind (forest 1, grass 0.55, rainforest 0.3), up to 1,200 tiles, burnt forest gives no wood for two
years, up to 40 troops sent from the notice; drought 70–110 tiles for a season, ½ wheat (irrigation ¾, a C.A.I.S. 0.85), 30
tiles of desert creep; meteors R 2.5–6 (Moon showers of 3–5), a 35% chance of iron, cobalt or uranium in the crater, a warning
with chance 15% + 17% per telescope level; solar storms 1–2 min with 30 s+ warning from a telescope; Aries' global dust storm
3–5 min (everything ×0.6). Severe weather over your land damages buildings (tornadoes 25%/s near the funnel, hurricanes
1.2%/s, coasts ×2), a hurricane coming ashore floods the coast, lightning knocks a power plant out for 30 s (not within 8
tiles of your buildings once Electricity gives lightning rods) or starts a fire in summer. Repairs cost 10% of the price
(60% stone, 40% wood, at least 2 each). Events every 8–12 min after the first ~10 (comet research +10% for 4 min, bumper ×2 or
pests ×0.7 for a season, migrants 20–60, strike 50 gold or 60 s, shipwreck 40–120 goods, bandits, gold rush, aid +15 / −3
opinion, signal from telescope level 4). The climate map is in the forecast (no Command button, to keep the panel short).
Not built from the draft: lava channels, evacuation, fire stations, sound, the galaxy worlds' climates (they can't be reached
yet), rockets waiting out dust storms.

### Launch pads: missions and one shared queue (2026-12-02; built, v80)
The owner asked to see both versions of the pad card (Launch, Freight) to make them "much more efficient and easy to
use", then decided (close to their words): **get rid of the modes** (launch and freight); **all the space building
projects** (space station, the drive, the Dyson swarm) go in an option that pops up after a **Build** button; **Send a
colony ship is one button**, giving options for all settleable planets and moons within reach. **The jobs listing gets
its own grid**: a clear **horizontal bar list**. Each pad shows the **mission it's loading, fuelling or launching at the
top, outlined green**; below it **that pad's next pending mission, outlined yellow**; below that **a stack of all the
pending missions in order**. The top one **moves up as soon as any launch pad has an availability for it**. **All pads
share the pending missions past the highlighted ones.** The player can **scroll the list and drag missions up and down**,
but **never into the green section**: only as far up as the yellow. **Fly the rocket** (steered by the player) is the
exception and follows the old rules. **Supply missions to other planets auto-generate when needed, by the previous rules
for transporting goods**; colony missions are added to the queue and wait (unless moved up); megaprojects and
construction add new missions; a megaproject's mission says which load ("Dyson Sphere Construction-load 4/10"); **supply
missions for space stations and others auto-generate as needed**. **Each planet's pads share a queue** (that player's);
other planets don't, **unless it's a space megaproject both can reach with relatively equal ease**. The general text on
the card: **hidden**. Small print on buttons: **kept for now**. A preview first (approved by the answers that followed).
Follow-ups (owner, 2026-12-02): (1) the AI's rocket rule is "generally good": station and ordinary colony = one-way;
supply between worlds and a big settler ship = reusable; station supplies and megaproject loads = either; **the factories
stop producing rockets once there are enough reusable rockets to keep on top of the missions or to keep the pads
consistently in use, whichever comes first**; (2) Fly the rocket takes the pad's rocket now and the NOW mission goes back
to NEXT: **yes**; (3) the round 29 settling with a reusable rocket: **answer (a)**, kept as one extra step inside Colony
ship… (ordinary or big settler ship), only offered with reusable rockets; (4) "relatively equal ease" = **within 25%** of
the easiest world: **yes**.
*AI's choices:* the order of a pad's slots and the queue's (a pad takes the first queued mission its world may fly, in
strict order); "enough to keep on top of the missions" = a reusable rocket of that territory on that world is idle; "to
keep the pads in use" = as many reusable rockets as your launch pads on all worlds; an 'either' mission takes a reusable
rocket when one is free or may be built, else a one-way rocket (decided again after 60 s); a one-way rocket on a pad
whose NOW mission needs a reusable one goes back to the factory's count; an idle reusable rocket on a pad whose NOW needs
a one-way rocket waits beside the pad (round 29's "aside") until it no longer does; idle reusable rockets are towed to
pads of their territory whose NOW mission needs one; one load of a megaproject on its way up at a time (the next waits:
"load 4 is still on its way up"); ✕ on a megaproject's load pauses the project (resume from Build…); ✕ on an AUTO
mission skips it for 90 s; ✕ is also on the NOW mission; a dragged mission dropped on the NOW row goes to NEXT; Build…
also has Pause / Resume / Cancel… / Dismantle… for the megaprojects; the station row is off away from home (stations
orbit home only, as before); the Dyson swarm's distance uses the sun's distance (home and the Moon 1, Aries 1.52), so its
loads go from home and the Moon; the drive's from the world it's built round; Colony ship… lists every other world (an
ordinary colony ship reaches any of them, as before), with the trip time and your territories there; the big settler
ship is greyed with the reason when your reusable rockets can't reach; station supplies need a computer to be made (as
supply rockets always did); the info section is "ⓘ About this pad" at the bottom of the missions; Connect to road and
Deconstruct sit last; the map shows the pad's NOW mission over it ("▶ …"), and the OCCUPIED banner and the teal freight
pad are gone; the rocket factory's card still has its kind switch and Make one (a rocket made by hand goes to a free pad
with no mission that needs a reusable one).

### Rocket factories: the switch, the stop rule, calling rockets back, sharing between worlds (2026-12-03, v81)
The owner (close to their words): the factories should **not** stop once there are as many rockets as pads; they stop
**once there are as many as needed to keep all the pads consistently occupied**. A rocket factory gets an **on/off
production toggle** that, like the other production toggles, **applies to all rocket factories on that planet**. Answer
to the AI's question on rockets piling up on other worlds: **usually (b)**: before a new one is built, an idle rocket on
another world flies back to the world whose pads are waiting, **loading some resources that world might need first**;
and **if rockets pile up on a moon or planet, it starts delivering resources to other planets with increasing frequency
until the rockets balance out**. Also: **automatic sharing between planets**, like supplies between settlements: **once
there are sufficient resources to make it easy enough**, a planet **low** on a resource gets it from a moon or planet
**in close proximity** where it is **abundant**; this makes ordering from other planets less needed since goods are often
there in advance; **not frequent, but increasingly often as tech and accumulated resources progress**.
*AI's choices:* "consistently occupied" = a pad's NOW mission waits for a reusable rocket and none can come (idle on that
world, landed, being towed, flying there, or called back); the switch is on the rocket factory's card, first; off = no
rocket is made (automatic or Make one), a half-built one waits, no power; missions there say the factories are switched
off; "low" = under 30% of a territory's storage, "abundant" = 60% or more; "close proximity" = every world, sooner the
closer (√ of the trip time against the Moon's 30 s); the wait per pair of worlds 300 s for the Moon early on, halved with
every tech, shorter by up to ×3 the fuller the source is and by (1 + spare idle rockets); a world with 2 or more spare idle
rockets (beyond one) also sends one with whatever the other world is scarcest of to a world with fewer rockets per pad; a
called-back rocket's mission goes to the top of its world's queue ("Rocket back to …").

### Peace holds (2026-12-03, v82)
The owner sent a screenshot of a nation's panel (the Kelquaa Sultanate): peace accepted, then at war again within moments,
over and over, and asked why and to fix it. Found two causes in the code (their save wasn't sent, so which one fired in
their game isn't proven): (1) right after peace, a nation could roll to declare war again at once, more likely the worse
its opinion of you and certain when "boxed in"; (2) when things were quiet, your troops marched to take back a fortress
that nation had captured, even at peace, and taking its land is an act of war. *Fixed (AI's choices):* a nation keeps
the peace for **5 minutes** after it is made (no declaring war, no war over a refused demand); your troops only go back
for a captured fortress while you're at war with that nation. You can still declare war yourself at any time.

### The top bar and notices (2026-12-03, v83)
The owner sent their game (`tests/fixtures/owner-dec03.txt`): "go through the edits I had you make … you did not make some
of the edits I requested such as the upper inventory box still flicking up and down when the status of certain items
change. Also the notification system is glitchy … please fix that." (v70 had only steadied the bottom people bar.)
Found and fixed (AI's choices): on a phone wider than 420 px a label like "WHEAT −88/s HUNGRY" wrapped to two lines, the
MATERIALS box was taller than the rest, and the season badge (its text changes every second) sat among the boxes and could
push them onto another row: now every box has a fixed height, nothing wraps, and the badges sit in the domain's row
(phones and tablets); tablets and narrow windows get two or three even rows instead of overlapping numbers. The notices:
**the university closed and reopened every step** when its territory's wheat was near empty, sending "Your university has
closed" several times a second and pushing every other notice out; now it is paid by all your territories on its world,
reopens only once they hold 20 s of the bill, and says so at most once in 5 minutes. The same news no longer stacks or
flickers (it updates the card showing), closed news doesn't pop straight back, the phone's one-at-a-time rule works on
older iPhones (it used `:has()`), and the short messages moved to just above the bottom panel on phones (they covered the
notices). Also: the Build button's long research text ("University closed: research stopped") pushed Command off the
screen on a phone; both now share the row. The owner was asked about the university's bill (~100 wheat a second in their game): answered and built in v84 (below).

### The university's upkeep (2026-12-03, v84)
The owner's answers to the question above: **"a mix of all of the above. Maybe it could cost a little bit less, and the
benefits will be reduced if you don't have as much wheat. It only closes down if it doesn't have enough gold. Or if it
has less than half of the needed wheat."** Also: **the closed notice can come once a minute**, and **an option to turn
the university on or off**. *Built (AI's choices):* the wheat part is charged on the wheat **to spare** (production after
people, haulers and troops eat), and the shares are a quarter lower (7.5% at the start of the tree to 22.5% with every
tech, was 10% to 30%; times the size factor as before), for you and the nations alike; the research bonus is 15% × the
share of the wheat paid (smoothed over ~5 s); under half the wheat or without its gold it closes; reopens once 20 s of
the gold and of half the wheat are in stock; the switch is on the university's card (closed by hand: no upkeep, research
from Mechanics on waits; saved; a multiplayer order). In the owner's game of 2026-12-03 the people eat all the wheat, so
its bill became about 1 gold a second and no wheat.

### Handoff in the README (2026-12-03, v85)
The owner: "work under the following premise: your memory of our entire conversation is about to be erased, and you must
leave as much instructions as well as all of the additional links within the read me section of the game link as you can
if they are not already there. Refine the information and double check it all to make sure it's accurate." Done: README.md
starts with "Handoff: start here…" (every link, the working rules, technical must-knows, where things stand). Checked on
the way: every linked file exists; every `MP_ORDERS` name exists in `game.js`; the game has 48 technologies (README said
36), 39 building types, 17 + 12 tutorial steps, worlds Home, the Moon and Aries; `game.js` is ~24,100 lines (this file said
14,800). **Keep the handoff current** whenever you publish.
Then (owner, 2026-12-03, v86): **"these notes should be updated every time the game is updated"**: written into section 1
(item 2c), section 0 step 4, section 9, the README handoff and `#ai-notes`.

### Earlier rounds (done; listed so you know they exist)
Tech tree edits; gun ranges; Casimir drive and Alcubierre drive; megaprojects; all the art redrawn (round 9); walls
(picking ends, straight walls); the transport progression; imports (from your nearest territory on the same planet
first, other worlds only if none); troop transfers; an iPhone freeze fix (the command panel closes when you pick
Expedition, Attack or Fire); diplomacy by envoy; counter-offers; round 18 (2026-11-27, above); round 17 (2026-11-26): multiplayer Host/Join with a 6-character code and
self-healing connections, Request porter, upgrades of empty haulers at any settlement stop, importing to hire troops
and buy haulers, Connect to road reaching 90 tiles, messages that fit one or several territories.

---

## 5. Testing

There is no build. Serve the repository folder and drive the game with Playwright and Chrome.

```bash
cd <repo folder> && python3 -m http.server 8765      # restart it if tests suddenly fail with "connection refused"
cd <repo folder>/tests && node r13.mjs                # run any test
```

- **Paths to change for your machine:** the scripts import Playwright from
  `/opt/npm-tools/node_modules/playwright/index.mjs` and start Chrome at `/usr/bin/google-chrome` with
  `--no-sandbox --use-gl=swiftshader`. On another machine use `import { chromium } from 'playwright'` (after
  `npm i playwright`) and your own Chrome path.
- **Not tested so far:** real iPhone Safari (WebKit could not be installed; phone layouts were tested at phone screen
  sizes in Chrome) and real two-device multiplayer over the internet (only two tabs of one browser).
- **How a test works:** open `http://localhost:8765/?seed=42`, wait until the `#loading` element is gone, clear
  `localStorage`, reload, then in `page.evaluate`: `const G = window.__game; G.stopSaving();`, set things up, and run
  the game with `G.tick(0.05)` in a loop (each call is 0.05 s of game time). `window.__game` exports most functions;
  reach anything else with `(0, eval)('someGlobal(...)')`. Always listen for `pageerror` and print "no errors" when
  there were none.
- **Which test covers what** (all in `tests/`):
  - Regression: `long` (a long game), `ui`, `hud` (top bar at 1300, 1500, 1920 px; a slight overflow at 1500 px is
    old and known), `mob5` and `mobexp` (phone), `flow4`, `stress7`, `artgame`, `wet`.
  - Logistics: `r5rail` (a far site supplied by train), `r9` and `r9ship` (other worlds, colonies, rockets), `r10` and
    `r10b` (troop transfers), `r11` (imports), `r13` (imports across water via ports, riders, troops by boat and
    converting, trades with nations through ports), `r13b` (upgrades, where bought haulers appear, road keeping,
    roadside buildings, in-game AI road restructuring, second lanes, straight planes), `r13c` (no hauler over
    capacity), `r14` (counter-offers, envoy timing, upkeep, load and speed).
  - Diplomacy, war, walls: `r5dip`, `r5wall`, `r5a`, `r6a`.
  - In-game AI and computers: `r6b`, `r6c` (r6c builds 27 buildings with 3 porters: slow on purpose since real loads).
  - Space: `r5pad`, `shut4`, `late4`, `ipbm4`.
  - Multiplayer over a real connection: `r17mp` (`node r17mp.mjs coop` and `rivals`): Host a game → the code → Join a
    game on a phone-sized screen with the code typed in small letters with a space → both in; then the line is cut,
    goes silent, the host reloads, the guest reloads: each time both come back by themselves. It needs a matchmaking
    server on this machine: `npm i peer`, then `node tests/peerserver.cjs` (the test passes `?ps=127.0.0.1:9000`).
  - Round 18: `r18raze` (deconstruct a fort for half, its troops march; abort a site; the C.A.I.S. warnings, verdict,
    plea and kill switch; the last-settlement warning; rocket landing chances; also `node r18raze.mjs phone`),
    `r18map` (the placement rule and greyed Confirm, a road tapped, expanded to three lanes, deleted, kept deleted,
    rebuilt; a bridge's turn-taking, troops first, upgrade, card, deconstruction; automatic-model gold prices),
    `r18market` (the market on phone and desktop sizes).
  - Round 19: `r19` (creative mode off from the bottom bar, the tutorial's porter step, the four congratulations
    wordings and only-once, Return to map after 30 s away and when the world is a dot, a saved camera in empty space
    put back on reload; phone size).
  - Round 20: `r20` (phone size: pinch far out and pan away, Map and Home bring the world back and close the panel,
    Map never returns to empty space, a game saved in deep space reopens over your land, a stuck finger is forgotten,
    blur forgets held keys, the page can't be pinch-zoomed), `r20mp` (co-op: the guest's expedition runs self-steering
    on the host without taking the host's camera, the defence toggles, warhead and a C.A.I.S. setting reach the host).
    The audits' reproduction scripts are not in the repo. Three older tests were repaired (their building spot had
    become invalid under round 18's placement rule, or their build loops were too short): `r5dip`, `r15snd`, `shut4`.
  - Round 21: `r21` (as on iOS 15 without `roundRect` and `Array.at`: every zoom draws without errors; a repeating error
    brings the lasting notice; 80 ms steps still refresh the screen and bring the "runs slower" note; a newer version
    online reloads the page exactly once; a circle of merged territories; the by-type index and site list match a full
    scan through a creative game with builds, upgrades and removals; storage full warns once).
  - Round 22: `r22` (Command → Send my game opens the page; a small game makes a short link; Copy; the link opens the
    very same game as a copy with the banner; the receiver's own save untouched; Back to my game; a broken link says so
    and doesn't loop; and with a big save as argument, `node r22.mjs <file with {k, v}>`, the file route and opening
    the file).
  - Round 23: `r23` (the friend's frozen game from `tests/fixtures/friend-freeze.txt`: it loads with its 1,788 porters;
    five routes round the coast that were "unreachable" are found in under 1 s each; a minute of play has no step over
    1.5 s and at most a few over 0.3 s, with porters moving). Suite runners must copy `tests/fixtures/` too.
  - Round 24: `r24` (on the friend's game: the faster path search gives the same paths as the old one written out in
    the test; the nearest settlement equals a look at all of them; a reused land count always equals a full one through
    a minute of shelling and building; a changed tile forces a full count; each world's building index matches a full
    scan across world swaps; the still picture of the route lines follows a new route; off-screen labels aren't drawn).
    Tools for speed work: `perf_eq.mjs` (old vs new, prints IDENTICAL or the differences) and `perf_bench.mjs`
    (ms per step and per frame); both take a `{k, v}` save file or a Send-my-game payload such as the fixture.
  - Round 25: `r25` (phone size: the stern question and both answers; the warning scene, paused, once per game; reopening:
    kings with 7 rivals → Murder, all allied and at war, saved first; kings2 (easy → hard); kings3 → doomed; the update
    reload plays nothing; the aliens, owed and replayed if closed, then a fresh world; the galaxy with no rival; one rival
    → Murder and one king; renaming), `r25mp` (`node r25mp.mjs coop` and `rivals`: both players see the host's scene, and
    an alien scene sends both to a fresh world). Both need `&cuttest=1` (in the scripts).
  - Round 26: `r26peace` (peace calls off an attack and sends marching troops home; a missile fired before peace lands
    without restarting the war; a total surrender stays at peace), `r26chip` (phone: the switch, no power while off,
    "stop at" with a computer, "keep silicon" with an M.C.C.S., setting a number by hand), `r26rocket` (phone: first
    rocket by itself, then only ordered ones, queued one at a time, prices by computer level, a Dyson pad occupied and
    greyed, a reusable rocket carrying a load and coming back), `r26ans` (phone: answers stay 40 s+ with reason and
    "→", logged on the panel, a tap closes one), `r26wall` (a wall across a road leaves a gap, a hauler's route and a real
    drive never step on the wall and go by a fort or gap, speed beside the wall, a new road goes by the fort, troops
    still cross), `r26def` (the wall decision for weak/even/strong, with and without a building beyond, a wave on the
    near side, held at the wall in play), `r26col` (one cabin per forest cluster where it reaches most, no second for a
    small rest, an idle cabin taken down, the nations' one mine per iron cluster), `r26gam` (the C.A.I.S.'s border line:
    forts near the border, at most two walls each).
  - Round 27: `perf_prof.mjs`, `perf_parts.mjs` (see section 3); `tests/fixtures/owner-lag.txt` is the owner's game
    of 2026-11-29 (920 buildings, 114 walls, 11 planes, colonies on the Moon and Aries): use it with `perf_bench.mjs`
    and `perf_eq.mjs`.
  - Round 28: `r28road` (phone: the card's Connect to road…, the two choices, Nearest laid then greyed, Select location's
    banner, a tap outside the circle ignored, a tap near the settlement picked, Confirm, one of each, both survive a
    reload, the picked one expanded and deleted on its own), `r28imp` (the owner's Moon from `owner-lag.txt`: an import
    from Lortha to Rahquais; `node r28imp.mjs 8765` walks it (the trains there have no fuel), `node r28imp.mjs 8765 fuel`
    gives the territories wood so the trains run, and it goes by train: 25.8 s against 32.4 s walking with the published
    code on port 8766).
  - The galaxy and the smaller Moon: `r41galaxy` (`node r41galaxy.mjs` and `desk`: 1,000 stars, the whole galaxy reachable,
    star and world cards with facts and resources and no techs or aliens, worlds moving, Home closes the card), `r41moon`
    (the owner's game: every Moon building comes back on land inside the smaller rim, none sharing a tile, land shrinks in
    proportion, routes and haulers kept, a minute of play, a second load moves nothing).
  - Launch missions: `r47pads` (the owner's game, ~5 min: the megaprojects' loads as missions numbered in a row, the
    Dyson's shared by home and the Moon, the drive's by home only; every pad gets NOW and NEXT; a station added, moved up
    into NEXT (the old NEXT back to the top), a NOW mission can't be moved; ✕; ✕ on a drive load pauses it, Resume
    brings them back; Dyson loads go up with goods and stay numbered; Fly the rocket turns NOW into NEXT; a station, an
    ordinary colony ship and a big settler ship fly as a pad's NOW; AUTO supply missions; one to the Moon loaded and flown
    by a reusable rocket; v81: more reusable rockets than pads while pads wait, none while one is idle here, an idle one on
    the Moon called back instead of a new one, the switch (this world only, a half-built rocket waits, no power, on again),
    a world low on stone gets a supply mission from one with plenty after a wait and not again at once; saved and loaded; the card at phone size, dragging a queued mission
    onto NEXT and onto NOW (it stops at NEXT), Build… and Colony ship… (ordinary or big)). Superseded and removed with
    v80: `r26rocket`, `r29rocket`, `r32fab`, `r34jobs`, `r38moon`, `r39freight`. `r33mega` now pauses and resumes from
    Build…. `r5pad`, `r5show2`, `s4`, `s4b` (older one-offs) still call removed functions. `r10` ("colony ship false")
    and `ipbm4` ("aiming on moon false") print the same with the published v79 code: their colony-ship steps were
    already out of date.
  - Top bar and notices: `r49hud` (the owner's game of 2026-12-03: one top bar height at 390, 430, 1000 and 1400 px whatever
    the goods and badges say; the university closes once with one notice and doesn't flicker; same news → one card; a
    flood keeps 3 news and the answer; one news at a time on a phone, offers beside it; news closed isn't shown again at
    once; news fades; the toast above the bottom panel).
  - The university (v84): `r50uni` (the owner's game: the bill on the wheat to spare; plenty → +15%; 70% of the wheat →
    open with a smaller bonus; 30% → closed; no gold → closed; the notice once a minute; the switch: no upkeep, research
    stops, the card says so, saved, on again).
  - Peace: `r48peace` (the owner's game: peace made; a boxed-in, hostile nation doesn't declare war for 200 thinks; after
    5 minutes it may; at peace no march to take back a captured fortress).
  - The climate: `r46climate` (the owner's game, ~6 min: an old game keeps its map and starts in spring; the badge; weather
    on home and Aries, none on the Moon, the same after a reload; winter in the north, wheat by band, farms' factors, snow
    slowing haulers, frozen ports, attacks in snow, nations' harvest; a quake makes repair sites, roads close, haulers and the
    crew mend it, a repair given up keeps its building; a volcano's lava, rock and ash; a flood; a wildfire and troops; a
    drought; a meteor's crater on the Moon; a solar storm and shielding; Aries' dust storm; none on Peaceful; every event;
    the granary; the techs; saved and loaded: lava, crater and season back; the forecast; then a new map: deserts in the dry
    belts, rainforest to tundra, a start outside rainforest, taiga and tundra).
  - The alien encounters: `r45aliens` (the owner's game: the Vel'Shari's conditions and the hour; arrival scene, the envoy on
    your land, his panel by a tap; cheap rare goods; hover-porters at work; star charts; timber delivered; haggling
    remembered; information; the Whatchamacallit only at full trust without haggling; a nuke after the promise sends them
    away; the warning odds with an observatory; the Kraal land (scene), spread and eat your land, the badge; saved and
    loaded mid-swarm; troops kill the queen-hive; the swarm dies off; the encounter ends). About 6 minutes.
  - The telescope: `r44scope` (phone: level 0 holds zoom and pan to the solar system; Optics, the telescope built, level 1;
    a second refused; each upgrade in turn to level 5; 700 stars at level 2). `r41galaxy` sets the level to 5 first.
  - The tech tree: `r43tree` (techs.html at desktop and phone sizes: nodes by colour, a card opens on a tap, a link in it
    opens another, a tap outside and ✕ close it, an alien tab shows its own tree with its lines). The 252 pictures were
    checked by eye in contact sheets (the tool fails if a picture is missing).
  - The opening: `r42intro` (`node r42intro.mjs` and `desk`, ~3 min: plays on a first visit, the tutorial waits, out at
    the whole galaxy, the game paused, over: the tutorial's offer and the seen mark; a saved game gets it once and ends on
    the whole Earth; the next opening has none; a creative world: the opening first, then the kings).
  - Freight between worlds: `r39freight` (the owner's game: an empty freight pad at home gets a reusable rocket from the
    factory, no more rockets than freight pads; a Moon rocket waits when nothing is short, flies home with stone when home
    is short, straight to Aries when Aries is (a landing pad is put on Aries for it), on the Moon-to-Aries trip time).
  - Chips from the factory: `r40chips` (chips wait in the yard, a hauler brings them to stock, a full yard stops the
    factory, the card says so). `r26chip`'s "stop at" now also counts chips still in the yard.
  - One-way rockets on every world: `r38moon` (the owner's Moon from `owner-lag.txt`: the pad card's switch and colony
    ships, no station button; a factory there makes a one-way rocket and a hauler brings it; fuelled; flown by hand with
    home in its navigation; a colony ship to Aries on the Moon-to-Aries trip).
  - Round 30 part 7: `r37trade` (phone: prices rise when scarcer; the gold opens the screen; a proposal by courier, gold at
    the market price accepted and carried; a fair swap accepted, a poor one refused; wary: swap refused, gold taken;
    gouging at war with all others; no trade at war; Everyone: a courier each, each its own price, Accept; a standing
    order waits while you have plenty, delivers when low, then waits; survives a reload; cancel; a nation proposes one).
    `r18market` was removed (the old market is gone). `r12riv`, `r14`, `r26ans`, `r5dip` now use `tradePropose` / the
    trade screen; `r36uni` checks the proportional upkeep.
  - Round 30 part 6: `r36uni` (costs 2.5×; the gate; no university → nothing past the middle ages and the bar says so;
    one university only; upkeep 2 gold + 3 wheat; it closes without gold and reopens; +15%; Railways unlock stations;
    Refrigeration; Radio makes a message; old saves keep their techs). Tests whose tech lists named Steam for rail now
    add Mechanics and Railways: `flow4`, `r5rail`, `r5wall`, `r6b`, `r9`.
  - Round 30 part 5: `r35nav` (phone: no menu without a computer; with one: countdown 10, orbit and the Moon lit, Aries
    greyed, the engine refused while counting, pick the Moon, GO with the engine still off, the player starts it, the
    menu steps aside, the Moon still in reach after burning fuel).
  - Round 30 part 4: `r33mega` (pause keeps it half built with its power and frees the pad; resume; cancel asks, then the
    blast, then gone with nothing back; a finished drive: self-destruct only without reusable rockets, bring it down for
    half with them), `r34jobs` (phone: three jobs in order, ↑, ✕, the first goes with the fuelled rocket, Fly the rocket
    offered while a job waits, a Dyson load and a station take turns, OCCUPIED without greying, Launch / Freight switch,
    freight asks and sends the rocket back to the factory).
  - Round 30 part 3: `r32fab` (phone: no factory, no rocket; the factory builds a pad's first rocket and a hauler brings
    it; Make one; a spare waits at the factory; a reusable one is made and towed; the pad card sells nothing; a Dyson pad
    is OCCUPIED and its load goes up on a factory rocket). Tests that need rockets now build a factory and a reactor:
    `r10` (also given 1,000 s to finish both megaprojects), `r26rocket` (waits instead of fixed times), `r29rocket`.
  - Round 30 part 2: `r31friend` (the friend's 4,000-hauler game: a forced C.A.I.S. road relay keeps every step under
    1 s (2.7 s on v47); 501 planes drawn zoomed out quickly). Pass a port to run it against the published code.
  - Round 30 part 1: `r30` (phone: one button per bridge end, the first end lays the deck road, then only the other end is
    offered and connects on its own; Request train moves a spare train over along connected lines and says why when none can
    be spared; a courier decides on arrival and answers on return; with a computer the message is instant and the reply
    takes 4 s; the panel shows it in progress).
  - Round 29: `r29rocket` (phone: no extra buttons before pausing; pausing returns the load and shows the paused menu;
    the one-way rocket goes first and the reusable one goes back on; the goods menu; the spot; "Are you sure?"; the
    rocket gone; a new Moon colony with a hold of wheat plus half the price and one farm; a second one joins it with no
    second farm; a freighter run is planned full).
  - After round 28: `r29save` (two tabs of one game: the older stops saving with the notice, the newer's game stays saved,
    Reload hands the save back; a road out to a building widened to a highway stays one after a reload).
  - Round 17 fixes: `r17fix` (one territory: no "shipped in" wording; upgrades of parked haulers and of one walking in
    empty to load; Connect to road far away and greyed; Request porter across a sea route; importing to buy a hauler
    and to hire troops). It runs about 5 minutes: the imports are carried by a few slow haulers.
  - Multiplayer: `r7mp` (run as `node r7mp.mjs coop`), `r12riv` (Rivals: the second player's farms, research,
    expansion, wars, losing land, trades, reload). `r7mp2` needs a real internet connection and fails offline.
  - Sound: `r15snd` (starts muted, the mute button, the zoom fade, a moving porter's loop, a nations' battle on and off
    screen, a builder's tap sequence, taps ignored when zoomed out), `phone_mute` (the speaker button on a phone
    screen). Chrome is started with `--autoplay-policy=no-user-gesture-required` for these. Nobody has listened to
    the result: tests check volumes and which clip plays, not how it sounds.
  - Tutorial: `r16tut` (offered on a fresh visit, pauses single player, every core step and its ring, Back, the
    Advanced part, skip asks and can be cancelled, the game runs again after skipping, the 📖 button restarts from
    step 1, "No thanks" closes at once). Run `node r16tut.mjs` and `node r16tut.mjs phone`. It must start with a fresh
    browser (no saved game), because a saved game skips the offer.
  - Saving: `r5save`. Other files are older one-off checks.
  - Round 25 changed how tests switch creative mode on: call `debugOn()` (`toggleDebug()` now opens the warning first);
    `r6c` and `mob5` tap the button, so they press "Do it anyway" and wait for the scene to end. `r7a` (old one-off) fails
    at the colony step on the published v38 code too: its pad isn't finished in time (timing-dependent), not a new bug.
- **Timing:** tests give the game a fixed amount of time. Since real loads, building takes longer, and some loops were
  lengthened. An error like "Cannot read properties of undefined" right after a build loop usually means the building
  wasn't finished in time. Check that before assuming a bug.

## 6. Publishing

```bash
# 1. In index.html, increase N in both style.css?v=N and game.js?v=N by one.
# 2. Update README.md (what players see) and CLAUDE.md (these notes) if behaviour changed.
git add -A
git commit -m "Short summary of the request"
git push origin main            # the live game updates in a minute or two
```
End commit messages with whatever attribution lines your own environment requires (don't copy another session's).

---

## 7. Known gaps and open items

- **Early building is slow** now that porters carry only 10 and nothing carries more than it holds. The owner chose
  this; upgrading haulers pays off a lot. Watch for complaints and offer options, don't change it unasked.
- **Multiplayer over the real internet is still untested by an AI**: the new connection code was tested between two
  separate browser windows over real WebRTC with a matchmaking server on the same machine (`r17mp`), not between two
  phones through the public PeerJS service. Two devices that both sit behind strict networks can only connect through
  PeerJS's free relay (TURN) servers; if those are down, such a pair cannot connect at all, and only a relay server of
  the owner's own would fix that.
- A phone that is locked or switched to another app freezes the page: the game cannot run or answer until the player
  comes back (then it reconnects by itself). The screen wake lock (`mpAwake`) only prevents the screen sleeping.
- Request porter: a hauler waiting on a quay for a boat that never comes (no boat on the route) waits for ever, like
  goods do. Imports ordered for a purchase (`game.pendingBuys`) are not saved: after a reload the goods still arrive,
  but go into stock and the player buys by hand. Calling a hauler from another world was not tested in a browser.
- Round 18, not tested in a browser: a plane actually crashing when the last airport goes, a towed plane reaching a
  new airport, a rocket turning back or landing on open ground (only the chances were checked), troops crossing a
  basic bridge while a train waits (the rules were checked directly), a new settlement's road over a bridge, the
  space buggies on the Moon (the sprites were checked side by side), and the in-game AI deleting a road.
- Bridges between two **different** territories: roads stay inside one territory (each road belongs to one), so
  "Connect to road" stops at the bridge's end when the far shore is another territory.
- When a deconstructed hub's vessels move to another route they start at its first end, wherever that is.
- In co-op, the C.A.I.S. dialogue count is kept on each player's own screen (the host's game decides only the kill
  switch). Not saved: imports for purchases (as before), a bridge that was coming down (it is saved as gone).
- Round 22: the share menu with a file (`navigator.share` with files) and WhatsApp itself were not tested (no phone
  here); the page falls back to saving the file. A game played from a home-screen icon keeps its save apart from Safari's:
  then `save.html` must be opened from that icon's app (the page says so when it finds no game).
- Round 23: the friend's game still runs below real time on a desktop (about 0.55 game seconds per second here, most
  of it drawing 1,788 porters in this machine's software graphics); on his phone it will be slower but should no
  longer stop. Not tried on his phone yet.
- One saver per game: what was overwritten in the friend's game can't be brought back; his exact cause isn't proven
  (no save). A game kept from a home-screen icon and in Safari has two separate stores, so those don't clash.
- The opening (v67): checked in Chrome at phone and desktop sizes, not on a real iPhone (the Palatino italic falls back to
  Georgia or Times there). In co-op the host's world waits while the host watches it (about 45 s), as for other scenes.
- Launch missions (v80): checked in Chrome at phone size (dragging with a mouse on a touch-sized screen), not on a real
  iPhone, and not between two devices in co-op (the orders are in `MP_ORDERS`). Only one load of a megaproject flies at a
  time, so several pads holding its loads wait in turn. In the owner's game the Dyson and drive loads fill every home
  pad's NOW and NEXT at first, so other missions wait behind them unless moved up. Missions on a world with no launch
  pads wait there unseen. A big settler ship's goods come from the territory of the pad that flies it, when it flies.
  v81: the sharing waits and thresholds are first guesses, not played over a long game; a called-back rocket that lands
  on another territory's pad on its home world is towed only within that territory.
- The climate (v79): checked in Chrome at phone size, not on a real iPhone, not played over a long game: the numbers (how
  harsh winter is, how often disasters come, how hard they hit) are first guesses. Old games keep their biomes (owner); a
  multiplayer guest whose map rules differ from the host's reloads once on joining (not tested between two devices).
  Events and disaster notices go to the host only in multiplayer (as nations' offers do); the friend sees the weather, the
  season and the disasters on the map. Nations' buildings aren't damaged by most disasters (they lose people and stock);
  lava and meteors destroy anything. A long game keeps every burnt tile in its save until it grows back (two years).
  The snow and autumn pictures cost a few ms a frame on the desktop (measured 1–2 ms); not measured on a phone.
- The alien encounters (v75): checked in Chrome at phone size, not on a real iPhone, not played in a long real game; the
  numbers (prices, the swarm's speed and strength) are first guesses: watch for a swarm that is too easy or impossible.
  Co-op tested only for no breakage (r7mp), not with the encounters between two devices. Rivals: each player's own game
  rolls its own encounters. Hover-porters don't use roads or haulers' traffic and aren't drawn while between worlds.
  The swarm's land can't be expanded into until it is cleared. Computer nations don't attack the swarm themselves (only
  their troops hold when it reaches them).
- The telescope (v73): checked in Chrome at phone size, not on a real iPhone. A game whose saved camera is far out in the
  galaxy is pulled back to what its telescope allows on loading. Taking the telescope down takes the sight away again.
- The galaxy (v66): checked in Chrome at phone and desktop sizes, not on a real iPhone. Very far out the whole galaxy is
  one picture plus ~1,000 dots, cheap; nothing of it is drawn while you're near home. Galaxy worlds can't be reached.
  The Moon's move on loading an old save: troops waiting on a Moon quay are not kept (goods are, in stock); walls on the
  Moon keep their ends (moved in) and are redrawn between them. Aries is unchanged for now.
- Freight between worlds: not played over a long game; a rocket waits on its pad when no world needs what its world can
  spare, so rockets may gather on colonies while home builds new ones for its empty freight pads (the fleet stays at most
  one per freight pad). Rockets already docked two to a pad in old saves stay so until they fly. The alien page was
  checked at phone and desktop sizes in Chrome, not on a real iPhone. Round 3's pictures use SVG filters (lighting, noise, blend modes): checked in Chrome only; Safari may draw the lighting a little differently (no iPhone here).
- One-way rockets on every world: checked in Chrome at phone size on the owner's Moon, not on a real iPhone. A
  hand-flown rocket from another world flies over that world's map; reaching a body still only gives a toast. A colony
  ship to your home world lands like any colony (domes, a greenhouse farm).
- Round 30 part 7: the trade screen was checked in Chrome at phone size, not on a real iPhone, nor in co-op between two
  devices (quotes and answers go to the host's screen, as other offers do). Prices haven't been played over a long game:
  watch for goods that get very dear or very cheap. Quotes aren't saved. Trading happens with your home-world
  territories only. Since v83 the university's upkeep is paid by all your territories on its world; a realm with no gold income (or no wheat to
  spare) pays none of that. Research is now much slower overall; nobody has played a
  full game with it yet.
- Round 30 part 5: a hand-flown rocket that reaches the Moon or another body can't land or do anything there (only a toast);
  only orbit (a space station) does something, as before. The reach of other bodies is a rough scale, not flight physics.
- Round 30 part 4: the job list is home only (one-way rockets are); the explosion was checked picture by picture, not
  on a real iPhone. A colony job checks settlers and goods only when its turn comes (it waits, saying why).
- Round 30 part 3: old saves with launch pads and no factory get no new rockets until a factory is built (the pad card
  says so); a megaproject under way in such a save stalls until then. Rocket haulers aren't saved mid-trip (the rocket
  counts back at the factory). Not seen on a real iPhone or in co-op between two devices.
- Round 30 part 2: the friend's game still runs below real time zoomed out (0.8 of real time here; slower on a phone):
  4,000 haulers each cost something every step, and many cross roadless islands, so their long routes over land are
  searched tile by tile (still ~30% of a step). Not proven what the friend meant by "glitch" (no description); the 3 s
  stalls are the likeliest. A faster way for those long searches (a shared map of distances to a goal) would choose a
  different but equally short way sometimes, so it was not done without asking.
- Round 29: not seen on a real iPhone or in co-op between two devices. The reusable rocket is moved aside at once (no
  tow animation). A rocket waiting to be full can wait long if its territory has little to spare (it goes after 3 min
  only if haulers can't finish loading). Shuttles saved before v46 lost their refit mark on reload (`mk` wasn't saved:
  an old bug, fixed now; refits made before can't be recovered).
- Round 28: not seen on a real iPhone or in co-op between two devices. The scores are estimates (a train's wait is half
  its round trip, whatever the timetable holds), so a close call can go either way. The owner's Moon: both trains are
  stuck because Rahquais and Torkelus have no wood, oil or power; nothing tells the player that a train is out of fuel
  (offered to the owner as an idea, not built). A hauler's wheat now changes with what it does, so a territory's upkeep
  number on the people bar moves up and down.
- Round 26: not seen on a real iPhone. Haulers already on their way when a new wall goes up finish that trip over it
  (the next trip goes round). The "beyond the wall" judgement uses the nearest wall within 30 tiles and the side of its
  line facing the central settlement; a wall that curls round on itself could be judged the wrong way. The C.A.I.S.'s
  "thinnest land" rule is read as: the thinner the land at that edge, the sooner a new line (30 tiles) and the wider,
  the later (up to 60); it does not search for the narrowest neck of land. A nation's recent answers (`n.replies`) are
  not saved. The rocket queue and reusable rockets doing megaproject loads were tested on home only.
- Round 25: the cutscenes were not seen on a real iPhone (Chrome at phone and desktop sizes, picture by picture), nor in
  multiplayer between two real devices (two tabs of one browser). A scene triggered by the host opening the game while
  the friend is not connected yet reaches the friend only if it is still playing when they join.
- Round 24: speed was measured in desktop Chrome with software graphics, not on an iPhone (whose canvas works
  differently: the gains in drawing calls should carry over, the exact numbers won't). Other worlds still run in full
  every step (to keep the game identical); a world of ~460 buildings costs ~2–3 ms a step here. Panning still draws
  every route line each frame; hundreds of air routes (every pair of airports gets one, so 44 airports make ~900) are
  the main cost then.
- Round 19/20/21: the friend's freeze was never seen on a real iPhone. Round 21's iOS 15 finding matches the screenshot
  exactly, but the friend's iOS version is not known. If it happens again: ask which iOS (Settings → General → About)
  and for a screenshot of the "Something keeps going wrong" notice if one appears.
- Very big realms still run slower than real time on a phone (by design since round 21, rather than freezing). Drawing
  is not budgeted: a frame with a lot on screen can still take a while on a slow phone.
- Round 20 leftovers: the in-game AI's builder on another world, and the build-menu previews, now recount the shared
  tile marks when needed (`marksHere`), which costs ~1.5 ms each time the world in hand changes. Not exercised on a
  real iPhone: the page-zoom block (Chrome's phone emulation honours `user-scalable=no`), `100dvh`.
- Co-op: offers with buttons from computer nations still go only to the host.
- Round 19: Nations living only on other worlds don't stop the congratulations (it is about the
  home planet).
- **Rivals:** computer nations raid only the host; their offers go only to the host; fights between computer nations
  and the second player are worked out on the host's side using a copy of the second player's troops.
- Troops sent to another world by rocket: if their launch pad is across water, the march to it may still show a boat
  on the way (old path).
- A side that can fly sends traded goods by plane directly, not via airports.
- Envoys are not saved: reloading the game drops proposals still on the way.
- Computer nations trading with each other have no counter-offers (out of sight).
- The tech tree (v71): checked in Chrome at phone and desktop sizes, not on a real iPhone. With 107 technologies the lines
  are busy in the later eras; hovering or opening one highlights its own lines. On a phone the tree is swiped sideways.
- People bar (v70): the note under the bar (`.bar-note`) is always two lines tall and `#people-rate` at most two, so the bottom panel no longer jumps up and down as "stores last…" / hunger notes come and go (owner, 2026-12-01).
- Top bar (v83): from 1281 to 1560 px the rates beside the labels may be cut short with "…" (nothing overlaps any more). Checked in Chrome at phone, tablet and desktop sizes, not on a real iPhone.
- Sound was never heard by an AI (they can't listen): it was checked by volumes, timings and which clip plays. Sound
  on a real iPhone was not tested (Safari needs the first tap, which the mute button provides).
- Boats, trains, planes, the electric truck, buildings and missiles have no sound yet (owner's choice for now).
- The tutorial was checked on desktop and phone sizes in Chrome, not on a real iPhone. It explains things in words
  and rings buttons; it doesn't wait for the player to actually do each thing.

## 8. Code style

- Plain functions. A short plain-English comment above each one saying what it does in game terms.
- Two-space indentation; keep the existing comment voice.
- Tuning numbers in `CFG` or in a named const beside the system.
- After every edit, run `node --check game.js` before the tests.
- Don't reformat or reorganise code you aren't changing (the file is large and other notes refer to names in it).
- Speed work must leave the game the same: check with `tests/perf_eq.mjs` against the published code (section 5).
  Drawing code may run on another canvas (`cachedLayer`): use the global `ctx`, never a saved copy of it.

## 9. Keeping these notes up to date

These notes are how the next AI knows what you know. A wrong note is worse than no note: the next AI will trust it
and build on it. So update them **carefully and accurately, as you go**, not only at the end.

### When
- **Every time the game is updated** (owner's rule, 2026-12-03): no push that changes the game goes out without the
  notes updated in the same commit (this file, README.md and its handoff, `#ai-notes` when needed, the design pages).
- **During the work:** after each stage, add what changed while you still remember exactly how it works.
- **When the owner answers questions:** record each decision right away in section 4, in their meaning, not yours.
- **Before you commit:** re-read every part of this file you touched, and the parts about the systems you changed,
  and check them against the code as it is now.

### What to update
- **Section 4 (decisions):** every new decision the owner makes. Record what they actually decided, close to their
  own words. Mark every number **you** chose as *(AI's number)*, and say which numbers **they** gave. If they change
  an earlier decision, replace the old line (don't leave both), and note what it replaced if that helps.
- **Section 3 (code map):** new or renamed functions, fields and consts that matter; anything you moved or removed.
  Use the exact names as they are in `game.js`, and search the file to confirm each name exists before writing it.
- **Section 5 (tests):** new tests and what they cover; tests whose timing or meaning changed.
- **Section 7 (gaps):** remove gaps you fixed; add new ones, including anything you couldn't test, couldn't finish, or
  noticed but left alone.
- **Section 1 (owner's words):** any new word or phrase of theirs that could be misread, and what it turned out to mean.
- **Top of file:** the date. **Section 2:** the current cache tag.
- **`index.html`:** if what an AI must know first changes, update the off-screen `#ai-notes` block at the top of
  `<body>` too. Keep it off-screen with CSS, **not** with the `hidden` attribute: AI page-readers skip hidden
  elements and HTML comments.
- **`README.md`:** the player-facing description, in the same commit.

### How (accuracy rules)
- **Write only what you have checked** in the code or seen in a test. If you are unsure, check; if you still can't
  tell, write that it's unverified rather than guessing.
- **Be specific:** exact names, numbers and conditions ("only when no boat is free", "off by default"), not vague
  summaries.
- **Keep the owner's decisions separate from your own choices**, always.
- **Don't delete information you don't understand.** If something looks outdated, check the code first; if it really
  is outdated, fix it and say so in your report.
- **Keep it readable:** plain English, the existing structure and headings, short entries. Put new things in the
  section where the next AI will look for them.
- **Mention in your report to the owner** that you updated the notes, and anything important you changed in them.
