# The owner's notes on the technologies (2026-12-24)

Before the notes, on the six questions of `techs.html` (visible mood; side branches and the science goal; plague; three made goods; the AI-run State's votes; what to build first):
**"Regarding your questions: your assumptions are correct."** → the suggestion after each question is the answer.

**"So, I am about to provide you with a long list of notes on the tech. Here is what I want you to do with the notes: take them, use them to help guide your refining work on the technologies. Once you complete that task, you are to sort through the tech I identify in the notes (all the tech is referenced in the players/human tech). The ones that I say to hold off on- do not put into the game just yet. Every other technology I identified should go through one additional refinement of its in game logic and art before being put into the game. Please keep in mind, I want you to avoid having these additional technologies add additional complications and difficulties to the gameplay as much as possible. Ask as many questions as are necessary to ensure that you incorporate the tech into the game properly."**

## The notes, word for word

- Note-tech specifically for dealing with a specific alien will only appear and be researchable if that alien appears.
- Geothermal plant: you can implement, however it should only be possible to place on ice or by/on volcanos. When placed on ice it would have to take time to drill down to a area where it can get electricity. That in and of itself should cost a considerable amount of energy and the percentage of drilling complete should also show.
- Grow light farms- I like it, please improve the visual design.
- Hold off on fusion power for now
- Hold off on deep Core mining for now
- Hold off on xeno archeology.
- Naval warfare- is good, but plz refine the art.
- Military logistics- I love the idea in principle, but I don't want to have to do extra building when I'm fighting a war. Please figure out a way to rework this so I don't have to be building stuff and can just focus on commanding troops while still having to keep in mind that supplies need to reach my troops.
- Submarines- I like it, but please refine the concept and make sure it's balanced so that it can be blocked as well when necessary by the other warships.
- Carriers and fighters- please refine this for the game.
- Quiet mining- should be tech the player gets from stoneborn.
- Seismograph- should be refined and should be a separate tech for humans.
- Chitin armor- I like the idea.
- Sterile ground, spore filters- I like the idea, but it needs some more refining. I want to make this a very functional mechanic with the game.
- Orbital warships- I feel like this needs a lot of refining, the notes mentioned that this is one of the things that gives interplanetary wars a new front, but I want to see that concept really refined to a great degree.
- Heat masking and decoys- One thing I should probably make clear is that I want void leviathans to be one of, if not the most terrifying entities in the game. Even the technology for hiding/fleeing from them should reflect that.
- Space telescope-needs some refining visually, but otherwise good.
- Inferometer and deep space observatory both look awesome, I want them to be refined a bit artistically tho.
- Matrioshka brain- definitely needs conceptual refining. For example, I'm not a fan of the question thing.
- Light sail probes- refine the art and concept a little bit, otherwise good.
- Orbital docking station could use with some visual refinement.
- Comet ice tugs sound good- I am not sure if comets are already coded into the Galaxy. If they are or not, now would be a good time to create a simple algorithm for comets and asteroids and how often they appear.
- Pulser navigation looks okay but should be refined a bit.
- Please refine traversable wormholes in every tech after that in the space and the stars category, however, hold off on them for now.
- Technology from the aliens needs a lot more refinement, but they are good. Please pay attention to them actually giving stuff of value at that point in the game, or if necessary, come up with a new benefit for them to provide. They should not be useless.

## Answers to the nine questions (2026-12-24)
Owner, word for word: **"1) (on second thought for the ones I approved of going into the game:)I want all of this to be ready to go out, but I want it to be pushed out as part of the big 2.0 update. This update will occur when the following happens- once all of your questions are answered here, you will explain that we are moving on to the final part of the 2.0 update, opening the galaxy. Then I want you to explain all the rules in currently in place for how those planets would generate so I can review them, make final tweaks and approve everything for the big update. 2)I want you to do all of them. Have them fully developed and tested and ready to go in the game. As for when they all get put in, see answer to 1. 3)yes 4)yes 5) exactly as you say 6)ok 7)yes 8)they should wait, but the others you just mentioned about laws and taxes should wait as well. 9) as long as it will not negatively impact the results, do all of them in one go."**
- **Nothing of this may reach players before 2.0** (the live game is what is on `main`: build it on a branch of its own).
- (2) *The AI's reading:* all eleven visitors not yet in the game: Leviathans, Bloom, Stoneborn, Skaari, Mycelari, Lumen, Remnant, Choir, Thalassi, Archive, Gravemaw.
- (8) replaces the earlier "laws and taxes first".

## The galaxy, measured (2026-12-24, six maps, the game's own generator)
About 1,000 stars, 7,350 worlds and moons, 6,830 rocky. Nearest star 635 to 1,312 light years; stars within 3,000: 6 to 11; 5,000: 15 to 18; 10,000: 64 to 89. Hopping 3,000 at a time reaches about 650 stars.
Living worlds about 35 (23 breathable), the nearest 1,364 to 9,512 away. Six in ten rocky worlds are ice, barren or scorched. Hot Jupiters: one in three galaxies has one (too few: the rule wants fixing).
**Mistake found:** the AI's older ranges (starship 100, pulsars 500, array 300 light years) reached no star at all. Now 3,000, 10,000 and 5,000 (*AI's proposal, waiting for the owner*).

## Where it stands
The refined designs are in `techs/round2.js` (it replaces parts of `data.js` and `human.js`), pictures in `techs/art13.js`, shown on `techs.html` with a label: goes into the game, comes with its visitor, on hold.
