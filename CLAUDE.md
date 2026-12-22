# Game Trial: notes for any AI (or developer) working on the game

Keep the university invitation (1.80) a user-initiated new tab. Pirate World assets belong in its separate repository.

For 1.79 through 1.79.3 see [the release notes and checks](docs/1.79.md). Run the porter load test after changes to job assignment.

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
| **Test lab** (v96): each feature on its own, in a small ready-made world; bug reports go to GitHub issues labelled `lab-bug` | https://aycooper1-png.github.io/Game-Trial/lab.html | `js/39-labs.js` (`LAB_LIST`); reports: `gh api "repos/aycooper1-png/Game-Trial/issues?labels=lab-bug&state=open"` |

**Keep them up to date with the game:** whenever you add, change or remove a technology in the game's code (`CFG.techs` in `js/01-config.js`), re-run
`node tools/render-techs.mjs` (it reads the game's technologies live, so they show green) and commit the result; when a
designed technology is built into the game, mark it in `techs/data.js` (`have: true`, or map it with `DESIGN_IS_GAME` in
`techs/tree.js`); when a brainstormed (red) technology is refined, move it from `IDEAS` in `techs/tree.js` to `TECHS` in
`techs/data.js` (it turns yellow). When aliens, the galaxy or brainstormed features are built, say so on their pages too.
**The test lab too** (owner, 2026-12-07: it "should update as the game updates"): it runs on the game's own code, so it
follows every change by itself; but when you add a feature, give it a lab in `LAB_LIST` (`js/39-labs.js`) or add it to
the lab it belongs to (its buildings, commands, technologies, ⚡ triggers), and keep each lab's short text true. When the
owner says "check the bug reports", read the issues labelled `lab-bug` (`gh api "repos/aycooper1-png/Game-Trial/issues?labels=lab-bug"`; `gh issue list`
needs GraphQL, which some AI sessions can't use).

The live site is published automatically from `main` by GitHub Pages: pushing to `main` updates the game in a minute
or two. There is no other server, build step or database.

**These notes are organised for quick, reliable reading (v87, owner 2026-12-03).** This file is short and is read in
full every time; the detail lives in topic files under `docs/`, read by subject (section 0, Step 1, says exactly what
to read when). Nothing was dropped when the notes were split: every line of the old single file is in one of these.

| File | What it holds | When to read it |
|---|---|---|
| `CLAUDE.md` (this file) | The procedure, the owner and their words, how the code is laid out, a digest of every standing decision, testing, publishing, keeping the notes | **Every time**, in full |
| `docs/open-questions.md` | Questions waiting for the owner | **Every time** (short) |
| `docs/decisions.md` | **The full record of the owner's decisions**, round by round, close to their words, with the AI's own choices marked. The authority: section 4 below is only its digest | The sections for every system a request touches, in full; all of it for broad requests |
| `docs/code-map.md` | How the code works: systems, key functions, fields, what is saved, rules for each system | Before changing a system, its bullets in full |
| `docs/code-index.md` | **Generated** (`node tools/code-index.mjs`): every part of the code, its sections, and every top-level name with its line | To find where anything is |
| `docs/testing.md` | The one-command check, and which test covers what | Before testing |
| `docs/open-items.md` | Known gaps: what is untested, unfinished or left alone | When touching a system (its items); before reporting |
| `docs/files.md` | Every file of the repository, including the design pages' own code | Before changing a file you don't know |
| `docs/changelog.md` | What changed for players, round by round | When the owner asks what changed, or writing a new entry |
| `docs/iphone-checklist.md` | The owner's 5-minute check on a real iPhone | When asking the owner to check an update |
| `README.md` | The player guide (every feature as players see it) and a short handoff (links, where things stand) | When a request touches a feature: its README section; update it with every change players see |
| `index.html` `#ai-notes` | A summary for an AI that was given only the game's link | Keep it in step with this file |

Last updated: 2026-12-21 (v147 = **1.78**). Colony water, automatic pipes and emergency reactor output.
See js/50-lobby.js and js/51-rooms.js. Private Co-op remains two players. See docs/testing.md for loopback WebRTC.
Previous release (v142 = **1.74**). The Vel'Shari Contract Vault is playable. See js/49-contracts.js and tests/contracts.mjs.
The approved Sail-sled is local transport. The Lumen alone teach floating colonies, with lethal retaliation only
after attack, all for the future galaxy. Previous release (v141 = 1.73, **The Yossi update 2.0**). Menu locator, planning pause controlled by host, food from fisheries and farms, manual building tiers, separate automatic Mega Farm permission, era-specific inhabitants, Hard and Murder tactics and a local border search. See docs/decisions.md under 1.73. Previous update (v140 = 1.72.1: reactors may stand inland when they get cooling water, from ice melters or
fetched from the sea by porters (owner). v139 = **1.72**: the owner's answers (owner): **the game is called Ad Infinitum** (the project and
repository stay Game Trial); five first goals open the controls one by one (bigger counts, owner "b"), with gifts, no
starving meanwhile, a box at the top left, new part `js/47-objectives.js`; the step-by-step reveal (Pressure after a war,
standing deals after a trade, storage after a full store, "New: …"); "Are you an idiot?" (the simplified view) at the
bottom of ☰; boats that leave their routes for direct sailings (troops too); nuclear craters belong to no one and cost
×4 (H) / ×7 (atom) to claim; troop bars and town rings; smoke, flags and people in every town up close; the CONTROLS panel
only the first minutes on a computer (⌨ Controls in ☰). Waiting: Co-op teams, city zones, smoother fronts. v138 = **1.71**: the owner's decisions in the Map Conquest doc, first part (owner): a title screen
(the whole planet with artwork, a menu: Continue, New game, New multiplayer game, Continue hosting), the opening on every
new world from it, skippable by a double tap; the tutorial only in ☰; first-time tips (the red !, hunger, raids…); an
event log in ☰; the game's own sound effects with the music a little lower; nuclear craters that fade and bare trees that
regrow; reactors on the coast; the first colony ship's scene with the owner's song Shower; the Build menu keeps its
section; ☰ and ⌂ moved left; a lighter top bar when zoomed out; the co-op guest sees grander names; many questions
waiting. v137 = 1.70.1: the game's own music mixed in as pieces of their own, about one in five (owner approved). v136 = **1.70**: the owner's 19 songs play (owner): the theme first in a new world; peace, golden, space, tense war, fighting, epic battles; the first war, triumphs, a war's end, lost territories, aliens and battles in space each their song; later-game songs; never the same song twice in a row; the made-up music became backup in the songs' styles (as songs of its own only if the owner approves). v135 = 1.69.1: the music truly generated, every piece new (owner: it repeated). v134 = **1.69**: music (owner): made up by the game as placeholder music, inspired by the owner's songs and the theme heard in them; by mood and age, with quiet gaps; the owner's own songs for epic battles and golden ages after a long peace; it replaced the sound effects; new part `js/46-music.js`; songs in `music/`; a Music lab. v133 = **1.68**: the hydrogen bomb (owner): Thermonuclear Weapons after Nuclear Weapons and Computing; 10× a nuke in area and killing; silos, bombers, interplanetary missiles; 3 nukes for play style, 1 for the aliens; a new blast picture; the nations using nukes waits on questions. v132 = **1.67**: rocket fixes (owner): any rocket lands on an open launch or landing pad, else waits in orbit; idle reusable rockets stored and refitted at a rocket factory; factories build the best affordable model; bigger settler ship; a hand-flown rocket with settlers founds a colony with the rocket as its tower; stations round any planet, none round moons; stalled loads leave after 75 s. v131 = 1.66.1: Grok's first review (R01) handled: quicker nearest-hauler search, cheaper hauler drawing, smarter route keys, a mountain-road route bug; reviews in `grok-bot/`. v130 = **1.66**: the nations learned from the seven saved games (owner): rich land, forts facing the threat, iron spent, towns spread; on Hard and Murder also armies in step with size, more growth and smarter waves; Normal a little; Easy, Peaceful and the dumb nations unchanged. v129 = 1.65.3: the Kraal Swarm needs 666 haulers, not 2,000 (owner). v128 = 1.65.2: on Peaceful only the player can start a war, and then it is a real one (owner).
v127 = 1.65.1: on Peaceful the bad events of your own mismanagement (strikes, deserters) still
come (owner). v126 = **1.65**: the realm's events (owner, from a list of ideas): a hidden mood per territory, golden
ages, triumphs, harvest festivals, jubilees, statues (seven looks), strikes by gold and work, petitions, volunteers, a great
inventor, war weariness, deserters, refugees, space firsts; the nations get golden ages and war weariness; new part
`js/45-realm.js`; the king waits on the brainstorm page. v125 = 1.64.2: a train out of fuel shows a small red ! that explains when tapped (owner). v123–124 = 1.64.1, **THE YOSSI UPDATE** (owner's name): a friend's notes (the pocket rule kept, owner): the mechanized farm stays in the Build menu while a territory
lacks the mega farm's wood; no nation leaves a war you are pressing; attacks move on to the nation's next land; pockets
shut in together give up; no far colonies from remnants. v122 = **1.64**: the mega farm, an upgrade of the mechanized farm with Electronics: fields in an
11 x 11 square, 4.5x per field, a lot of wood (owner). v121 = **1.63**: when a war ends, the peace hands its cut-off pockets to the side round them (owner: "B"). v120 = 1.62.1: old pockets count again when a war starts; a tap on a town's picture picks the town, not the road. v119 = **1.62**: vassal states follow their overlord's wars and peace; small cut-off pockets of land (≤ 60 tiles, nothing built, no troops of their side) pass to the enemy round them during a war, for everyone (owner). v118 = 1.61.1: in co-op the second player's renaming reaches both players (owner). v117 = **1.61**: territories on the same land carry each other building goods, and food and water to one running out (owner, from their co-op save); co-op sends slim updates between full ones (the friend's lag). v116 = 1.60: no haze and no discovering nations (every nation known; they still find you as before); before a telescope the zoom stays on your world (owner). v115 = 1.59: a simpler Build menu (only what you can build, the best version of each), Upgrade all for farms and collectors, diplomacy and trade tidied (owner, after a before-and-after page). v114 = 1.58: the dumb nations (grey, 12, only build and fight), outlines (allies green, protected blue, enemies red), a random start on new maps. v113 = 1.57.1: multiplayer through a relay (free public message services, `js/44-relay.js`) when the two devices can't connect directly (owner: "multiplayer should just work for anybody"). v112 = 1.57: ready for dozens of planets (owner: "do exactly what you suggest"): unwatched planets run in jumps, pictures of planets not seen lately put away, very big saves packed (`fflate.min.js`). v111 = 1.56: less lag, the same game (owner: "minimize lag … while not changing gameplay at all"): settlements and roads kept as ready pictures, only the visible land drawn, road planning and harvest counting quicker; checked IDENTICAL. v110 = 1.55.1: the Next domain button removed (owner). v109 = **1.55**: simpler controls after a three-draft review (owner): taps that do the obvious
thing, ☰ menu, building cards with 🗑 / ⋯ / switches, diplomacy in tabs, Buy / Sell trading with standing deals,
short Build lines with ⓘ, an icons-only top bar. v108 = 1.54.3: porters work the old way until Radio, then the dispatcher's (owner); research picks
itself again, with 🤖 Auto / ✋ I choose in the tech tree (owner).
v107 = 1.54.2: version names big.normal.small, every old version renumbered (owner); the
`?v=` build number stays a plain counter. v106: the update log rewritten short and friendly, like an advert (owner). v105: the update log in the game (📜 beside 📖 in the Command menu) and a one-time notice after each update; **every update now adds its line to `UPDATES`**. v104: a dispatcher hands out the haulers' jobs (nearest hauler for each job; idle ones spread out), full stores stop their collectors, ten storage buildings with two upgrades each, Sell excess. v103: 57 drawings redrawn, picked by the owner after a graphics review by an AI committee (blind judging); none of the map changes. v102: volcanoes in the land on new maps, four kinds where real ones stand; a quake may raise one on any map. v101: the v97 volcano cones, which covered the map, replaced by a small crater mark. v100: a shorter top bar on phones (the territory and season join the gold and power row). v99: the Build menu's kinds (All, then an icon per kind). v98: Aries needs water until 85% terraformed (owner). v97: water on dry worlds, ice melters and water recyclers, rocket fuel hauled to the pads' own stores, notices that fade by importance, disasters redrawn and great quakes that reshape the land. Before it: the tech tree page made compact. v96: the test lab (lab.html). v95: walls are saved again (lost on every reload since v82). v94: exploring, the haze, discovering nations, telescopes and other worlds. v93: surrendering yourself, tributaries, vassal states, total surrender with concealed territory. v92: protectorates between the two Rivals players. v91: naming settlements removed (owner). v90: settlements styled and roomier by age; new diplomacy, demands both ways, protectorates. v89: freezes, fading notices, red ! marks, learning by doing, raider camps, ten nations).

---

## 0. Start here: what to do with a new request

The owner wants every AI to **ask clarifying questions before writing code**, so the result is the game they
actually want, not a guess. Follow these steps in order, **for every new message from the owner** (owner's standing
instruction, 2026-11-26: "each time I give a prompt"). The owner may check that you did, so say plainly in your reply
which notes you read.

**Exception (owner, 2026-11-26):** brief questions that need no change to the game (for example "what is the link to
the game?") need neither the reading below nor clarifying questions: just answer.

### Step 1: Read and understand (no code yet)
**What to read** (owner, 2026-12-03: a short core file every time plus the topic notes a request touches, "with
slightly more expansive reading to ensure that it doesn't miss anything important"; this replaced "re-read all the
notes, every time" of 2026-11-26, when the notes had grown to about 350 KB):
1. **This whole file, every time**, even if you read it earlier in the same session, and `docs/open-questions.md`.
2. **Search all the notes for each item's subject.** Write down the key words of every numbered item: the things it
   names, the owner's own words for them and their other names (section 1's table: "porters" → haulers, cars; "the AI" →
   C.A.I.S. or the nations; "domain" → territory), and the building, tech or screen involved. Search `docs/`,
   `README.md` and `index.html`'s `#ai-notes` for each (for example `grep -n -i -E "porter|hauler" docs/*.md README.md`),
   and for aliens, technologies, the galaxy, climate or later content also their design page's plain copy (the table
   at the top). **Read every section with a hit in full**, not only the matching line.
3. **Read in full the `docs/decisions.md` sections** for every system the request touches (they are headed by system
   and by round), their bullets in `docs/code-map.md`, and their entries in `docs/open-items.md`.
4. **When a request is broad** (it touches many systems, asks for a big debug, a balance pass or a review), or you
   aren't sure whether something matters: **read `docs/decisions.md` in full.** When in doubt, read more.
   (Why the owner checks: in round 17 an AI read only part of the notes, and the owner asked whether it had read them all:
   it hadn't. Say what you read.)
5. Read the owner's request carefully. Their requests are often long and numbered. Keep their numbering in your reply.
6. For each item, find the code it touches (`docs/code-index.md` says where) and read it. Check how it works **now**
   before deciding what to change. Things you assume are missing may already exist.
7. Check each item against the decisions (section 4 and `docs/decisions.md`). If an item seems to contradict one of
   them, do not silently pick one: point it out and ask.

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
2. For each stage: change the code, run `node --check` on each file you changed, run the tests that cover it
   (`docs/testing.md`), and look at a screenshot when something visual changed (desktop and phone size).
3. Fix what you broke. Fix real bugs you find on the way (and mention them).
4. If you discover something that changes what the owner will get (a side effect, a limit, a slowdown), tell them.
5. **Update the notes as you go** (section 9), stage by stage, while the details are fresh. Don't leave it all to the
   end, when things are easy to forget or get wrong.

### Step 4: Check, publish and report
1. **Run `node tests/check.mjs`** (add `--compare` when the change must leave the game the same). **If anything fails,
   tell the owner plainly, even if your change didn't cause it** (owner, 2026-12-03: "please do update me if something
   happens").
2. Raise the cache tag on every line of `index.html` (section 6), **add the new version's line at the top of `UPDATES`
   in `js/43-updates.js`** (its name, the date, one sentence for players, the new build number. **Names are
   big.normal.small** (owner, 2026-12-09): anything new raises the middle number (1.55); fine-tuning or fixing an earlier
   update, even an old one, or behind-the-scenes work raises the last (1.54.3; its line names what it fixes, "Fixes the
   volcanoes from 1.48"); **the first number only when the owner says so: ask whenever an update might be big enough**
   (the lower numbers reset: 2.0); small tweaks bring no pop-up. The sentence: the in-game update log, owner
   2026-12-09; **written like a friendly advert, fun and short, never technical**: "porters waste less time", new
   buildings just named), update the notes (section 9: this file, the `docs/`
   files whose subject changed, `README.md` with its handoff, `docs/changelog.md` when players see a change), re-run
   `node tools/code-index.mjs` if names or sections changed, commit once for the whole request, push to `main`.
   **Never push a game change without updating the notes** (owner's rule, 2026-12-03; section 1, item 2c).
3. Report to the owner in plain language (they are not a programmer):
   - what changed, item by item, in their numbering;
   - what you tested and what you could **not** test (for example: real iPhone Safari, real two-device multiplayer);
     when an iPhone look is worth it, name the steps of `docs/iphone-checklist.md` that matter;
   - side effects and any numbers you chose yourself, so they can adjust them;
   - which notes you read and anything important you changed in them;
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
1. **Read the notes (section 0, Step 1), then ask clarifying questions (quality over quantity, 2026-11-27), then wait for
   every answer before changing code** (section 0). This applies to every new message (owner, 2026-11-26; the reading
   rule as of 2026-12-03).
1b. **Ask follow-up questions** when an answer is unclear, illogical, or could hurt the game (section 0, Step 2).
2. **Build in stages and test each stage.**
2b. **Keep these notes exact enough that any other AI could pick up exactly where the last one left off** (owner,
   2026-11-26): update them during the work, as section 9 says.
2c. **Update the notes every time the game is updated** (owner, 2026-12-03: "these notes should be updated every time the
   game is updated"): every push that changes the game also updates, in the same commit, this file, the `docs/` files
   whose subject changed, the handoff section of `README.md` (its version number and "Where things stand") and the
   player-facing part of `README.md`, `docs/changelog.md` when players see a change, the `#ai-notes` block in
   `index.html` when what an AI must know first changes, and the design pages whose subject changed. No game update goes
   out without them.
2d. **Tell the owner when something breaks** (owner, 2026-12-03): run `node tests/check.mjs` on every request that changes
   anything and report any failure in plain words, whatever caused it. Automatic checks on GitHub were offered and
   declined "for now": don't add them unasked.
3. **One commit and push per request** ("round"), unless splitting it genuinely improves quality. A round is one
   message from the owner with one or more numbered items.
4. **Every change must make the game better.** Review the graphics you touch, check the phone layout, fix bugs.
5. **Report honestly**, including what you could not test and side effects.
6. **Plain language** with the owner. No code words.
7. **Multiplayer parity:** players have equal gameplay controls. Creative mode is disabled for everyone in multiplayer (1.75).
8. No security constraints were given.
9. **Every report after an update ends with the game's link** (owner, 2026-11-29): https://aycooper1-png.github.io/Game-Trial/ ,
   **but only when the game was changed**, not in replies that only ask or explain (owner, 2026-11-29).
10b. **Grok's reviews** (owner, 2026-12-15): an outside reviewer ("grok bot") posts reviews of speed, bugs and visuals.
   Check each against the decisions: **pure speed work and real bug fixes: implement** (proved to leave the game the
   same where it should); **anything that changes how the game plays or looks, or goes against a decision: report it to
   the owner and wait** (decisions: "Grok's reviews"). Its reviews are in `grok-bot/reviews/`, its status list in
   `grok-bot/STATUS.md`; name the finding IDs (e.g. `R01-P3`) in the commit message.
10c. **Mind the owner's usage** (2026-12-18/19): they watch how much a chat uses and asked to "minimize your efforts in
   areas you don't need to look at": read and test what a request needs (Step 1 still applies), skip the rest, and keep
   rounds in fresh chats rather than one very long chat. The README handoff's "Starting a new chat" says what comes next.
10. **Don't tune anything to the owner's own games**: base balance on in-game criteria only (owner, 2026-11-29). Their
   saved games in `tests/fixtures/` are for finding bugs and measuring speed.

### The owner's words, and what they mean in the code
These are easy to misread. Read requests with this table in mind, and ask when unsure.

| Owner says | Means | In the code |
|---|---|---|
| "the AI" (in a game request) | Usually the **in-game AI**: the central computer upgraded to C.A.I.S., which runs parts of your territory for you (roads, building, trade, war...). Sometimes the **computer nations**. Rarely you, the assistant. | `aiState`, `AICMD`, `aiDo*` (in-game AI) vs `game.nations`, `aiThink` (computer nations) |
| "computer nations", "NPCs", "nations" | The AI-controlled countries on the map | `game.nations[k]`, `n` |
| "dumb AIs", "dumb NPCs" | The grey nations that only build and fight (1.58) | `n.dumb` |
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

## 2. Files (the short list; every file in detail: `docs/files.md`)

| File | What it is |
|---|---|
| `index.html` | The page: canvas, HUD markup, panels, the off-screen `#ai-notes` for AIs. Loads `style.css`, `peerjs.min.js`, the code's parts in order, then `game.js`, each with `?v=N`. |
| `js/01-config.js` … `js/47-objectives.js`, `game.js` | **The game's code**, about 30,000 lines of plain JavaScript in 47 parts by subject sharing one global scope; `game.js` (last) starts the game. Section 3. |
| `style.css` | All styling, including the phone layout. |
| `peerjs.min.js` | Bundled PeerJS library for multiplayer. **Do not edit.** |
| `fflate.min.js` | Bundled packing library (1.57): packs a very big save. **Do not edit.** |
| `sounds/` | The game's sound effects, cut from the owner's own recording (switched off since 1.69). |
| `music/` | The owner's own songs (1.69), played at great moments; the rest of the music is made by `js/46-music.js`. |
| `save.html` | **Send my game**: packs the saved game into a link or a file, and opens one someone sent (no game code). |
| `aliens.html`, `aliens-art.js`, `aliens/` | The alien designs (approved, parked) and their plain copy for AIs (`tools/render-aliens.mjs`). |
| `techs.html`, `techs/` | The tech tree page (generated by `tools/render-techs.mjs` from `techs/` and the game's own techs). |
| `future.html`, `weather.html`, `galaxy.html` | The brainstorm (nothing decided), the climate design (built, v79), the galaxy preview. |
| `lab.html` | The test lab's list of labs (v96): it loads `js/39-labs.js` on its own; each lab opens `./?lab=<id>`. |
| `tests/` | Playwright tests; `tests/check.mjs` is the one-command check; `tests/fixtures/` holds the owner's and a friend's saved games. |
| `tools/` | `render-aliens.mjs`, `render-techs.mjs`, `code-index.mjs`. |
| `docs/` | The notes beyond this file (table at the top). |
| `CLAUDE.md`, `AGENTS.md`, `README.md` | These notes, the pointer other AI tools look for, the player guide with the handoff. |
| `.nojekyll` | Makes GitHub Pages serve files as they are. Keep it. |

The live site is published automatically from `main` by GitHub Pages; there is no other server, build step or database.

---

## 3. The code: how it is laid out (full map: `docs/code-map.md`; where everything is: `docs/code-index.md`)

- **47 parts by subject, one program** (v88; 34 raiders and early events, v89; 35 age styles and 36 protectorates and diplomacy, v90; 37 surrender, v93; 38 exploring, v94; 39 the test lab, v96; 40 water and rocket fuel, v97; 41 the haulers' dispatcher and 42 full stores and selling, v104; 43 the update log, v105; 44 the multiplayer relay, 1.57.1; 45 the realm's events, 1.65; 46 music, 1.69; 47 the first goals, 1.72). `index.html` loads `js/01-config.js` … `js/47-objectives.js`, then
  `game.js`, as plain scripts in that order. Every top-level `function`, `const` and `let` is global and shared by all
  parts, as when they were one file (until v86). Each part holds one subject (its second line says which); a few small
  pieces sit beside the code that calls them, so **find things with `docs/code-index.md`**, not by guessing.
- **Load order matters only for code that runs while the page loads** (top-level statements): it may use only what its
  own or an earlier part defines. Functions called later (from `init`, the frame loop, clicks, timers) can be anywhere.
- **A new part** gets the same 4-line header (`'use strict';` first), a `<script>` tag in `index.html` in the right
  place, and `node tools/code-index.mjs` re-run. **The last part keeps the name `game.js`**: old phones find a new
  version by looking for `game.js?v=N` in `index.html` (`checkFresh`).
- **Everything in `CFG`** (`js/01-config.js`) or in a named const beside its system: all tuning numbers.
- **Keep the code ES2020** so older iPhones (iOS 13.4+) run it: no `||=` / `??=` / `&&=`, numeric separators, regex
  lookbehind, `structuredClone`, `findLast`, `Object.hasOwn`, `createConicGradient`, `ctx.reset()` without a fallback
  (`tests/check.mjs` looks for the commonest). **No CSS `:has()`** (iOS before 15.4).
- **The top bar must never change height**: give new items a fixed size. **Give new card buttons a `tip`** when their
  words don't say plainly what they do.
- **Every new player action goes in `MP_ORDERS`** (unless host-only) and must work for the second player in Co-op and
  Rivals. **A new field that must survive a reload goes in both `saveGame()` and `loadGame()`.**
- **One world at a time is swapped in**: code that touches a world must run while that world is in hand
  (`onWorld(w, fn)`). If you change `owner`, `aiOf`, `countryOf` or `biome` without the usual functions, bump `landVer`.
  Scanning all buildings of one type: use `byType`. Don't set `ctx.filter` while drawing the map (make a tinted copy
  once). Details and more such rules: `docs/code-map.md`.
- **Saves** live in the browser (`localStorage`); the owner sends games with **Send my game** (a payload starting `g`
  (gzip) or `j` (plain), base64url after it); how to unpack and load one: `docs/code-map.md`, "Sending a game".
- **URL parameters**: `?seed=N`, `?mode=…`, the multiplayer ones: `docs/code-map.md`, "URL parameters".

---

## 4. The owner's decisions: the digest (the full record, the authority: `docs/decisions.md`)

These are rules the owner set and that still hold, one line each, with where to read them in full. **Don't change any
of them without asking.** Numbers marked *AI's* were chosen by an AI (you may suggest others, but ask first). This digest
is a reminder, not a replacement: before changing a system, read its sections in `docs/decisions.md`.

**Hauling and logistics** (decisions: "Hauling and logistics", rounds 18, 28)
- Haulers never change shape (porter → port → boat → port → the other territory's hauler). Overland only when it scores
  better than the link; trains run over land too. Across water with no link: no import; the game says what to build.
- A territory with no haulers gets one riding along, never a territory's last; no other automatic transfer of haulers.
- Haulers ride boats and trains only when they must; the exception is a hauler called with Request porter (takes the
  train when 20%+ quicker, *AI's*; confirm with the owner if it comes up).
- Each better model keeps to roads more (porters cut across country freely). A bought hauler appears at its settlement
  and serves the sites round it first. Upgrades go one model at a time, whenever an empty hauler stops in a settlement.
- No vehicle carries more than it holds; cargo sizes stay inside the owner's "Allowed" ranges (table in decisions).
  Full is slower, empty faster, full still moves most. Jammed roads get a second lane. Quays hold "very very high".
  Moving haulers eat more wheat than standing ones; troops eat wheat. Planes fly straight lines.
- Messages fit the situation (one territory: nothing is "shipped in"). Connect to road is offered on every building off
  the road (two choices since round 28: Nearest road, Select location; one of each). Imports pick train or boat when
  that's better, counting the haulers' busy time equally and fuel more when it's scarce.
- **Early building is slow on purpose** (porters carry 10): the owner's choice; watch for complaints, offer options,
  don't change it unasked.
- v104 (decisions: "Porters: a dispatcher..."): each territory's **dispatcher** gives every job to the **nearest free hauler**,
  most important first (owner chose it after a side-by-side test); where haulers keep idling at a settlement, one at a
  time moves to a settlement of the same territory and land with work and none waiting (never to another territory).
  **Full stores stop their collectors** once their yards fill (no power, no haulers sent; gold too). **Storage buildings**
  for every good (chips, batteries, oil, rocket fuel, water each their own), each with **two upgrades**. **Sell excess**:
  one switch per good; porters carry the excess to the best-paying nation, gold back on arrival; price by supply and
  demand only (no floor); from other worlds a rocket only when worth twice the flight.
- 1.61 (owner, decisions: "The owner's co-op game…"): **territories on the same land help each other by haulers over
  land** (no link needed): building goods for sites, and **wheat, and water on dry worlds, sent automatically to one
  running out**, keeping enough for the giver; over land the needy territory's own hauler fetches it (*AI's numbers*).
- 1.54.3 (owner): **before Radio, porters work the old way** (each free one takes its own nearest job; idle ones stay at their
  settlement); **with Radio, the dispatcher and spreading** (a notice says so). Per player (Rivals: each their own research).

**War, troops, peace** (decisions: "Troops", rounds 18, 20, 26, v82)
- Troops cross water on real boats; mechanized troops (Electronics) may convert only when no boat is free (green, slow).
- 1.62 (owner; decisions: "Vassal states follow your wars…"): **a vassal state's wars follow its overlord's** (peace with
  everyone the overlord is at peace with; its wars on the overlord's enemies end with the overlord's; new wars only on the
  overlord's enemies; a war declared on it is its own, with the aid asks); **during a war a cut-off pocket of ≤ 60 tiles
  (1.77) without settlements, military buildings or active defenders, surrounded by one enemy, passes to that enemy**, for everyone;
  **1.63: when a war ends, the peace hands such pockets over too** (owner: "B"); at peace all along they stay.
  1.64.1 (a friend's notes; decisions: "A friend's notes after more play"): pockets shut in together (two enemies' side by
  side, or with shut-in free land) give up as one; a nation can't leave a war on its own while you attack it or for 3 min
  after (*AI's*); an attack whose front runs out moves to the nation's nearest land touching yours (40 tiles, *AI's*).
- **Peaceful (1.65.2, owner): no nation ever starts a war; only you can**, and then it is fought as a normal war (raids,
  shelling, the enemy's allies may join; owner "2)a"); after peace nobody restarts it. Disasters and raider camps stay off.
- Peace or surrender calls off every attack; shells already flying don't restart the war; a nation keeps the peace for
  5 minutes after it is made (v82). Walls block haulers (not troops), forts are the gates; troops behind a wall go out by
  the wall's force against the wave (round 26 rules).

**Trade and diplomacy** (decisions: "Trade and diplomacy", round 30 parts 1 and 7)
- Proposals go by courier (seen on the map; with a computer or Radio, instantly, the reply a few seconds later); every
  answer is accept, refuse or counter, for everyone. Answers fade after 15 s on screen (v89; they used to stay until tapped).
- One trade screen replaced the market: gold goes through at the market price unless at war; at war with most nations
  you get gouged; goods for goods costs nothing extra; anyone may refuse (gold refused much less often); no price limits
  beyond what really limits a market; standing orders (fire when a party runs low, never give what the giver is low on,
  either side may cancel; nations propose them too).
- v90: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing (stronger when you are liked),
  reparations; 7 demands both ways (all, owner); protectorates: agreed when friendly (40+) and 2× stronger, or kept after a
  surrender; tax 10–90% (owner), limits, rebellion likelier with harsh terms and a close balance of power (owner); aid:
  wait / send / refuse twice, then no waiting in that war, refusing ends it (owner); you can be one (forced after losing,
  or agreed) and may defy or break free (owner); between the two humans in Rivals too (v92). Naming settlements: removed
  (owner, v91).
- v93 (decisions: "Surrendering yourself, tributaries, vassal states"): you can **offer your surrender** as well as demand
  theirs (goods, people, soldiers, transport units, **border towns**, a strip of border, whole territories); ways to submit:
  tribute, a **tributary** (pays for good; anyone may refuse to pay: relations suffer and the receiver is asked about war),
  a **vassal state** (the owner's new name for a subject protectorate); a vassal may ask to become a protectorate only when
  its overlord likes it very much (80+, *AI's*) and may still be refused; **total surrender gives the winner every
  option** (annex, any terms); annexing a player goes territory by territory; land on a world the winner isn't on comes
  only by total surrender; **total planetary surrender** (the home world only); **concealing** territory the winner can't
  see (they think you fell); found out soon: cheated (opinion falls, likely war); found out late: surprise, opinion up a
  little, more the later; a real total surrender: the banner, you lose. The windows "simple and easy to use" (owner).

**The dumb nations** (decisions: "The dumb nations, outlines and a random start", 1.58)
- New maps: 12 grey "dumb" nations ("dumb AIs / dumb NPCs"), about a tenth of the land, nearer you than the real ones
  (which start further out); they only build and fight: no talk, trade or deals; wars now and then that fizzle out;
  research 60%; never attack on Peaceful. Outlines: allies green, those you protect blue, anyone at war with you or your
  allies red. You start anywhere on the globe. The real nations stay as they were.

**The nations learn from players** (decisions: "The nations learn from players' games", 1.66)
- Strategies taken from the seven saves, tested on fresh maps only (the 2026-11-29 rule kept, owner "1)a"); **Normal a
  little, Hard and Murder fully, the best games' lessons (big armies, bold waves, more growth) only on Hard and Murder**
  (owner); Easy, Peaceful and the dumb nations as before. `MODES[].learn` / `best`, `LESSONS`, `aiDefSpot`, `aiLandScore`.

**Exploring** (decisions: "No haze, no discovering…", 1.60, which replaced v94's)
- **1.60 (owner): no haze and no discovering nations**: the whole map is visible, every nation is known; nations still
  find you before they deal with you (`knowsP`, `nationsSeek`). **Before a telescope the zoom stays on your world**; the
  telescope opens the solar system and the nearest stars, then the v73 ladder (owner: "b"). The v94 code is kept but
  switched off (`fogOn()` is false). What v94 was:
- The map beyond your land blurs, then hazes; **Explore** (since 1.55: tap the haze; it was a Command menu button) sends people, used up, much cheaper than expanding,
  more over mountains and water (water only from a port); explored land stays clear. You interact with a nation only once
  **you** discover it ("You have discovered…" when your exploring reaches its land); one that found you first can send
  couriers, which you can only answer. Telescopes: grey nameless territories on other worlds, thinner haze there; the best
  hides only resources and owners. Once a world is charted, a congratulations notice (the
  Command menu's hint line shows the % explored until then). Older saves: worlds you were on fully explored, every nation known. Rivals: own haze.

**Water and rocket fuel** (decisions: "Water, rocket fuel, notices by importance, disasters redrawn", v97)
- Water only where there is no liquid water (the Moon, Aries until 85% terraformed, space stations); "-- --" where there is.
  People and haulers with a driver drink (not self-driving ones); out of water: like hunger but faster. Ice melters (Ice
  Harvesting), water recyclers (Closed-loop Water Recycling, 200 people each, 95% to 99.99% with research, also on stations). Off-world pipes serve reactors within 15 tiles. Dry reactors retain 10% capacity with fuel. See js/40-water.js for priority and rates. Rockets at home get water from the
  nearest water. Colonies got 25 minutes of water (owner). Rocket fuel is a resource (beside chips) that haulers carry; **each
  pad has its own store of either kind, and a rocket fuels only from it** (owner).

**The test lab** (decisions: "The test lab", v96)
- `lab.html`: each feature alone in a ready-made world, its technology already researched (unless research is the point),
  resources set per lab; everything else crossed out (✕) with a short note; a lab bar (Restart, ×1/×4, ⚡ triggers, 🐞,
  the list); never saved, never touches the player's game; single player. 🐞 Report a bug opens a ready-filled GitHub
  issue (label `lab-bug`) and copies it for a chat. It follows the game; new features get their lab.

**Research and the university** (decisions: round 30 parts 6 and 7, v84, v88)
- Research is 2.5× slower; Mechanics and everything after it needs the one university (unlocked by Irrigation), for you
  and the nations alike ("the playing field should always be equal"). Its upkeep is proportional to size, income and
  progress, charged on the wheat to spare; less wheat = a smaller bonus; it closes only without its gold or under half
  its wheat; the closed notice at most once a minute; an on/off switch on its card.
- **Research picks itself** (1.54.3, owner: "revert to automatic like in earlier versions for the time being"), as before
  v88, unless the player switches the tech tree's **🤖 Auto / ✋ I choose** to I choose. The in-game tech tree (v88: left to
  right, circles with the game's drawing and the name, a card with a new picture), opened from the Build menu's research
  box; with I choose, a notice asks for the next choice, a line of 3 (*AI's*), no switching once started, nothing picked. Only the game's techs are in it; the design page
  keeps the rest, in the same look. Nations still choose for themselves. A ★ suggested pick for the first 6, and
  learning by doing (+10% per deed, 20% per tech at most) (v89, *AI's numbers*).

**The realm's events** (decisions: "The realm's events", 1.65)
- A **hidden mood per territory** (owner) from food, water, gold, the haulers' work, war losses and recent events; it makes
  good events likelier and bad ones rarer. Built: golden age (15 min of care; **+10% gold** from mines and trade, owner;
  faster growth), triumph (a big or dangerous war won; **no paying gold**, owner), harvest festival (**a notable surplus**,
  owner), jubilee (**a yes / no offer**, owner), statues (**only for deeds beyond the norm**, owner; seven looks), peace and
  prosperity warming the nations, loyal volunteers, a great inventor, the strike (**gold and hard work**; **much rarer when
  things are good**; **dearer**, owner), war weariness and deserters (**gently**, owner), refugees, petitions (**not too
  often**, owner), space firsts and homesick colonists; the nations get golden ages and war weariness (**kept cheap**, owner);
  **on Peaceful the bad events of your own mismanagement (strikes, deserters) still come** (1.65.1, owner), and those of
  war only in a war you started (1.65.2); each banner has several texts by play style and how it happened (owner).
  Overfull territories send people to one with room (owner: "not an event"). The king, heirs, riots, breakaways and the
  rest: the brainstorm page. Numbers not named here are *AI's*.

**The early ages** (decisions: "Freezes, notices, the first hours…", v89)
- Raider camps that belong to nobody until Gunpowder (never on Peaceful); new events: merchant, ruins, royal wedding;
  10 nations on new maps. Royal goals: undecided (brainstorm); wonders "not yet"; the chronicle and recent news are on the
  brainstorm page. v90: each age reached gives settlements +15% room (on top of the land rule; nations too) and a new
  look (6 styles × 4 sizes, colour shifts between paired ages).

**The in-game AI (C.A.I.S.)** (decisions: "The in-game AI", rounds 18, 26, "the in-game AI and other worlds")
- Road restructuring may stretch a road 20% → 50% with compute; spur roads off by default; it may delete little-used
  roads only at 75%+ energy share. It guards itself when it holds all the power (warnings, verdict, plea). Collectors one
  per cluster; farms only when net wheat is short; it may take down idle collectors. Hadrian's Gambit: one line of
  forts and wall along the border, a new line only once the border has moved 25–60 tiles past the old one. It controls nothing on other worlds except the three ways the
  owner accepted.

**Buildings, roads, bridges, placement** (decisions: round 18)
- 1.64 (owner; decisions: "The mega farm"): the **mega farm** upgrades the mechanized farm, comes with **Electronics** (no
  research of its own); its fields fill a **square** 5 tiles out (11 x 11) and its placing border is that square; much more
  wheat per field (4.5x, *AI's*), so its wheat grows with its fields; costs a **large amount of wood** (400, *AI's*).
- Deconstruct gives half of everything paid back (abort: half of what was delivered); the last settlement may go;
  planes in the air when the last airport goes: 13% survive (owner's number). Tap a road: Expand (up to 3 lanes) or
  Delete. Collectors only where they have something to harvest no other collector claims. Desert wheat 3× slower, half
  the harvest. A basic bridge carries one kind of traffic at a time, troops first; upgrading lets all cross.

**Space** (decisions: round 30 parts 3–5, v54, v55, "Launch pads" v80, "Rocket factories" v81)
- Rockets are made only at a rocket factory (haulers bring them to pads). Launch pads have no modes: every job is a
  mission in one queue per world (NOW green, NEXT yellow, then the queue; drag up to NEXT, never into NOW; Fly the rocket
  turns NOW into NEXT). Supplies between worlds and for stations are made automatically. Factories make reusable rockets
  only while a pad waits for one and none can come (an idle one elsewhere is called back first); one on/off switch per
  world. Navigation menu with a computer: countdown from 10, the player starts the engine, no autopilot along the line.
- **1.67 (owner; decisions: "Rocket fixes"):** every rocket lands on any **open** launch pad or landing pad, else **waits
  in orbit** (one rocket a pad); no pad of either kind: the round 18 rules; no launch pad: grounded. Idle reusable rockets
  are **towed to a rocket factory and stored**, refitted there **one model a visit** like porters; factories build the
  **best model affordable** (a lower one if enough, refitted later); missions get new rockets automatically; the big
  settler ship **60 settlers, hold ×1.5**, goods chosen on **Mk II+**; a **hand-flown rocket** with settlers (Bubble
  Habitats) founds a colony where you tap, **the rocket as its tower**; **stations from any planet round that planet,
  none round moons**; a stalled load leaves after **75 s**. Hand-flying reusable rockets: not for now.

**The Map Conquest decisions** (decisions: "The Map Conquest decisions", 1.71; many parts wait on questions)
- Built: 📰 event log in ☰; first-time tips once per game (the red ! means trouble; hunger, thirst, raids, war, a fallen
  territory, disasters, strikes); **nuclear craters** (H-bomb: big, black; atom: smaller, greenish, slower) fading from
  the rim over 1–2 game years, **only trees die** (regrow in 7–10 min H, 20–30 min atom, by nearness), gold stays, uranium
  only on a direct hit and not always; **reactors anywhere** (1.72.1, owner, replacing 1.71's coast-only rule): on the coast the sea cools
  them; **inland they need cooling water, from ice melters or fetched from the sea by porters** (tank and loads AI's); zoomed out of every territory a **lighter top bar** (totals only); a ring where you expand or place a building.
- **1.72 (the owner's answers, 2026-12-17):** **the game is called Ad Infinitum**; crater land **belongs to no one** and
  costs **×4 (H-bomb) / ×7 (atom)** to claim while scarred (AI's numbers); **boats keep their routes but leave them when
  needed**: two sea routes or more in a row and a boat sails straight there (direct sailing; troops too; both ends need a
  port; back home after 90 s idle, AI's); **first goals** (expand 3, 3 farms, 7 woodcutters or mining camps, look at the
  technologies, expand 5) **must be met before the next controls open** (owner "b"), a gift each, nobody starves
  meanwhile, the tutorial ends them; old saves, labs, multiplayer skip them; **step-by-step reveal** (Pressure, standing
  deals, storage); **"Are you an idiot?"** Yes / No at the bottom of ☰ (the label as the owner wrote it); **troop bars and
  town rings** (mockup approved); **smoke, a flag and people in every town, only zoomed in very close**; the CONTROLS
  panel **only the first minutes** on a computer, ⌨ Controls in ☰.
  **1.75** implements four-player Rivals, public and private. The host chooses teams only in a future
  optional Co-op mode. Still waiting: city zones and walls, smoother fronts (design and balance tests first).

**The hydrogen bomb** (decisions: "The hydrogen bomb", 1.68)
- Thermonuclear Weapons (after Nuclear Weapons + Computing): **10× a nuke in area and killing** (owner "c"), from silos,
  bombers and interplanetary missiles; **3 nukes for play style, 1 for the aliens**; price *AI's*. The nations will get
  nukes and hydrogen bombs "eventually" (owner): not built, questions waiting.

**Worlds, galaxy, climate** (decisions: "The galaxy", "Climate…", v66, v67, v73, v79)
- 1.60: before a telescope you can't zoom out past your own world (owner).
- ~1,000 stars from the map's seed, real scale, the solar system unchanged, the same galaxy for both players; **nothing
  beyond the solar system can be reached yet**; galaxy cards show facts and resources only (no techs or aliens); no
  Galaxy button. The Moon is 0.83 of home's width for now. A telescope ladder decides how far you can zoom out. **1.71 (owner): the
  game opens on a title screen** (the whole home world with artwork, a menu: Continue, New game, New multiplayer game,
  Continue hosting); **the opening plays for every new world** from that view (the artwork fades, the zoom starts slowly
  and speeds up); **a double tap shows Skip at the bottom right, fading after 5 s**; other scenes stay unskippable.
- v102 (decisions: "Volcanoes in the land"): on new maps volcanoes are part of the land (tall cones, calderas, cinder cones, lava
  shields, placed as real ones; old lava channels lava follows; deposits round them); older maps none, but a strong quake
  may raise a cinder cone on any map (owner). v97: disasters redrawn; great quakes break the ground in a jagged line, a new ridge or a rift, sometimes a vein (owner).
- Climate in bands by latitude, 8-minute seasons that matter, weather per world; disasters never on Peaceful, volcanoes
  and meteors may destroy, the rest damage; only new maps get the new biomes; plague and winter heating are brainstorm only.

**Aliens** (decisions: "Aliens, step 1" to "parked", "Alien encounters")
- The 14 alien designs are **approved and parked: don't change them unasked**. Round 6 (owner, 2026-12-14): each race's
  units picture (a standard alien, soldiers, a porter where it needs one), on the design page only. No aliens in the solar system, except the
  two rare encounters (the Vel'Shari, the Kraal Swarm) under the owner's conditions; alien technology stays off limits;
  escort skiffs "not now". The Kraal Swarm's conditions: 2 nations wiped out, 2 airless worlds settled, 2 nukes,
  **666 haulers** (1.65.3, owner; was 2,000); never on Peaceful.

**Cutscenes and creative mode** (decisions: round 25)
- **1.77.1** follows aliens/README.md and the portraits. The officer and pointing hand belong to the grey, blue-robed Arbiters. Keep the detailed Vel’Shari greeting separate from the small map sprite. The Kraal soldier has an armoured segmented abdomen and sprays acid from its tip.
- Switching creative mode on asks sternly; reopening a creative world raises the kings (harder mode, all rivals allied
  against you); after the third, the next opening wipes you out; an alien scene starts a new world. Scenes are
  unskippable, play once per game, pause the game and reach both players.

**Sound, tutorial, multiplayer** (decisions: "Sound", "Tutorial", "Multiplayer")
- **Music (1.69, owner; decisions: "Music", "The owner's songs"): replaced the sound effects** (switched off, `SND_FX`);
  **1.70: the owner's 19 songs** (`music/`, `MUS_SONGS`): the theme (Stone-Resonant Chant) first in a new world; songs by
  mood (peace, golden, space, tense war, fighting, epic) and by moment (first war: Fimbulwinter's Call; triumph: The
  Hero's Ascent; war's end or a lost territory: The Weight of Silence; aliens: First Contact; a battle in space:
  Frostfield Annihilation, then in any battle); later-game songs from half the Industrial age; **never the same song
  twice in a row**; songs may return wherever they fit; quiet gaps, sometimes longer with backup music in them; the
  made-up music is backup in the songs' styles and, **1.70.1 (owner approved), mixed in as pieces of their own** (about one in five). **1.76** starts music on, remembers mute on Continue and resets it for new games. Title tracks alternate (Hero first 90%), then Stone-Resonant Chant starts with the intro. **1.71 (owner): new sound effects made by the game** (expanding, placing, finished, discoveries, ages,
  war, triumphs, towns taken, grander names), the music always a little lower and dipping under them; **Shower** plays with
  the first colony ship's scene (once per game, 30 s) and then joins that game's music, never before. Tutorial: **1.71
  (owner): only in the ☰ menu** (a tip says where; no offer on a new world or to a joining second player), very
  easy to skip, rings the real buttons, Next / Back, skip asks first, pauses single player; core 17 steps + Advanced 12;
  simple and humorous; creative mode and sound left out; the 📖 button restarts it. Multiplayer: Host / Join with a
  6-character code; stability first; creative mode is unavailable to all multiplayer players.
  1.61: co-op sends the whole game only when the map changed, at most every 8–30 s (by the friend's load time), slim
  updates in between (the owner, as the friend on a phone, found a long game unplayable).
  1.57.1: when no direct line comes up in 10 s, the friend's game goes through a relay of free public message services
  (no account: the owner turned one down); code and link unchanged.

**Screens** (decisions: v70, v83, v89)
- **Simpler controls (1.55, owner; decisions: "The controls review")**: a tap expands, explores (haze), or at war offers
  Attack / Talk (1.77, Battle Lock until ×, peace, defeat or choosing a new target); the Command menu holds Expedition, 🎯 Strike, one Send per tap
  row, the army and alliances; ☰ with ⌂ in the map's **left** corner (1.71, owner: so they never cover a window's ✕; no Map button; **no Next domain button**, 1.55.1, owner: tap a domain's land); cards: 🗑, ⋯ More, On / Off
  switches, "Buy 1 … · costs"; **Connect to road stays on every building but settlements, Request porter stays** (owner);
  diplomacy: Talk · Deals · Pressure, reasons, chances, agreed treaties with ✕, Make peace window; trade: Buy / Sell,
  "every time I run low", Sell what won't fit, standing deals with switches and a permission switch, **trade never works
  against diplomacy** (embargo / promise / dislike pause, war ends) and every trade warms relations a little (owner);
  Build list: short funny lines with ⓘ, no upgrades; top bar icons only (owner). The launch pad, one-tap placing, the
  one-number top bar and a news inbox were turned down.
- Version names (v107, owner): **big.normal.small** (now 1.54.2; every old version renumbered by that rule; the first
  number rises only when the owner agrees, then the rest reset; small tweaks get a log line but no pop-up).
- The update log (v105, owner): 📜 beside 📖 (in the ☰ menu since 1.55; hovering shows more on a computer), every version since 1 with its date and one short, fun, non-technical sentence (v106, owner: "like a advert or a friendly PSA"), newest first; once after an update a notice shows the
  latest (a player who missed several is told their numbers, only the latest is shown); a new player gets none.
- The top bar and the bottom panel keep one height. News shows 8 s **while on screen**, then fades over 4 s; answers and
  reminders fade after 15 s on screen; offers keep 30 s (v89); v97 by importance: weather 4 s, warnings 10 s (owner: "shorten
  warnings a bit"), "Show me" alone is not an offer; on a phone one piece of news at a time. Trouble shows as a
  small red ! on the box or button (not a pop-up). The Build menu (v99): All, then an icon per kind under the research box;
  **1.71 (owner): opens on the section you left it on**; **1.73 replaces best-only selection**. Locked buildings stay hidden. Choose unlocked tiers with arrows, default to the highest affordable, and opt into automatic Mega Farms separately. On a phone the territory name and season badge sit in the
  gold and power row (v100, owner approved from a picture): no text made smaller.

**Speed work** (decisions: rounds 24, 27; round 30 part 2)
- **Planets (1.57, owner; decisions: "Dozens of planets")**: home and the planet on screen (and the other player's) run every
  moment; other planets with a player's land run in staggered jumps (at most 1 s), planets with nothing of the players' every
  second; pictures kept for the last 3 planets seen; one save, packed when over 1 M characters. Later: map size by planet size.
- Speed work must not sacrifice any game mechanics (owner, round 24); 1.56 (owner: "minimize lag … not changing gameplay at all") followed it: `tests/perf_vis.mjs` also compares the pictures. It is checked to leave the game the same
  (`tests/perf_eq.mjs`, `node tests/check.mjs --compare`); any change in how the game plays is reported to the owner.

**Graphics** (decisions: "The graphics review", v103)
- Every drawing was reviewed by an AI committee and judged blind; the owner picked 57 redraws (style A: the current flat
  look made better). Settlements and aliens were left out; the land, roads, army markers and menu icons stay as they are
  (not picked). Don't redraw picked or kept drawings unasked; style B (detailed, shaded) was only a sample.

**The design pages and the notes** (decisions: 2026-12-01, v85, v86, v87, v88)
- The design pages are kept up to date with the game; nothing in the brainstorm is decided.
- The notes are updated with every game update (v86). v87: the notes became this file plus `docs/` with the reading rule
  in section 0; the code became 30 parts; one check command; no automatic GitHub checks for now. v88: the code regrouped
  into 33 parts by subject, allowed only because it is clearer and proved to play the same.

---

## 5. Testing (everything: `docs/testing.md`)

```bash
node tests/check.mjs              # every time: syntax, ES2020, version tags, loads with no errors on phone and desktop,
                                  # two minutes of play, a save comes back, the code index is current (~2 min)
node tests/check.mjs --compare    # also: the last commit and your copy play the owner's latest game identically
```
Then the tests for what you changed (`docs/testing.md` lists which test covers what; serve the repo with
`python3 -m http.server 8765` first). Paths to Playwright and Chrome: `tests/pw.mjs`. **Not testable here:** a real iPhone
(Safari) and two real devices in multiplayer: say so in every report.

---

## 6. Publishing

```bash
node tests/check.mjs                           # all must pass, or tell the owner what failed
sed -i 's/?v=87"/?v=88"/g' index.html lab.html # raise N on every line of index.html (style.css and every script) and lab.html
# and add ['1.X.Y', 'date', 'one short, fun sentence', N] at the top of UPDATES in js/43-updates.js (the update log)
node tools/code-index.mjs                      # if names or sections changed
git add -A && git commit -m "Short summary of the request" && git push origin main   # live in a minute or two
```
Update the notes in the same commit (section 9). End commit messages with whatever attribution lines your own
environment requires (don't copy another session's).

---

## 7. Known gaps (all of them: `docs/open-items.md`; questions waiting: `docs/open-questions.md`)

- **Never checked on a real iPhone or between two real devices**: everything was tested in Chrome at phone size and in
  two tabs of one browser. Keep saying so; `docs/iphone-checklist.md` is the owner's quick check.
- **First guesses, never played over a long game:** the climate's numbers, the alien encounters' prices and the swarm,
  trade prices, sharing between worlds, and research since it was made 2.5× slower.
- **Multiplayer over the real internet** relies on PeerJS's free service and relays.
- **Early building is slow** (the owner's choice).

---

## 8. Code style

- Plain functions. A short plain-English comment above each one saying what it does in game terms.
- Two-space indentation; keep the existing comment voice.
- Tuning numbers in `CFG` or in a named const beside the system.
- After every edit, run `node --check` on the files you changed (`node tests/check.mjs` checks them all).
- Don't reformat or reorganise code you aren't changing (other notes refer to names in it). Moving code between parts
  is fine when it makes things clearer, if `node tests/check.mjs --compare` says IDENTICAL.
- Speed work must leave the game the same: check with `tests/perf_eq.mjs` against the published code (`docs/testing.md`).
  Drawing code may run on another canvas (`cachedLayer`): use the global `ctx`, never a saved copy of it.

---

## 9. Keeping these notes up to date

These notes are how the next AI knows what you know. A wrong note is worse than no note: the next AI will trust it
and build on it. So update them **carefully and accurately, as you go**, not only at the end.

### When
- **Every time the game is updated** (owner's rule, 2026-12-03): no push that changes the game goes out without the
  notes updated in the same commit.
- **During the work:** after each stage, add what changed while you still remember exactly how it works.
- **When the owner answers questions:** record each decision right away in `docs/decisions.md`, in their meaning, not
  yours, and take the question off `docs/open-questions.md`.
- **Before you commit:** re-read every part of the notes you touched, and the parts about the systems you changed,
  and check them against the code as it is now.

### What to update, and where
- **`docs/decisions.md`:** every new decision the owner makes, under its system or a new round heading. Record what they
  actually decided, close to their own words. Mark every number **you** chose as *(AI's number)*, and say which numbers
  **they** gave. If they change an earlier decision, replace the old line (don't leave both), and note what it replaced.
  **A new standing rule also gets one line in section 4 of this file.**
- **`docs/code-map.md`:** new or renamed functions, fields and consts that matter, how a system works, what is saved;
  anything you moved or removed. Use exact names, and search the code to confirm each name exists before writing it.
  **`docs/code-index.md`:** never by hand: `node tools/code-index.mjs` (the check fails when it is out of date).
- **`docs/testing.md`:** new tests and what they cover; tests whose timing or meaning changed.
- **`docs/open-items.md`:** remove gaps you fixed; add new ones, including anything you couldn't test, couldn't finish,
  or noticed but left alone. **`docs/open-questions.md`:** questions left unanswered at the end of a round.
- **Section 1 of this file:** any new word or phrase of the owner's that could be misread, and what it turned out to mean.
- **`README.md`:** the player-facing description, and the handoff's version and "Where things stand", in the same
  commit; **`docs/changelog.md`:** a short entry at the top for every update players can see.
- **Top of this file:** the date and version. **`index.html`:** if what an AI must know first changes, update the
  off-screen `#ai-notes` block at the top of `<body>` too. Keep it off-screen with CSS, **not** with the `hidden`
  attribute: AI page-readers skip hidden elements and HTML comments.
- **Keep this file short.** Detail goes in `docs/`; this file keeps the procedure, the rules and one-line pointers.

### How (accuracy rules)
- **Write only what you have checked** in the code or seen in a test. If you are unsure, check; if you still can't
  tell, write that it's unverified rather than guessing.
- **Be specific:** exact names, numbers and conditions ("only when no boat is free", "off by default"), not vague
  summaries.
- **Keep the owner's decisions separate from your own choices**, always.
- **Don't delete information you don't understand.** If something looks outdated, check the code first; if it really
  is outdated, fix it and say so in your report.
- **Keep it readable:** plain English, the existing structure and headings, short entries. Put new things in the
  file and section where the next AI will look for them.
- **Mention in your report to the owner** that you updated the notes, and anything important you changed in them.

### 1.79 update

Read docs/1.79.md before changing game code. Run node tools/pack.mjs and node tools/code-index.mjs
after edits and commit the generated files. The game now has 53 source parts. Rivals supports up
to eight independent seats. Keep solo, Rivals and Co-op return paths, automatic AI population
and independent skill and aggression. Practice is isolated from saved games.
