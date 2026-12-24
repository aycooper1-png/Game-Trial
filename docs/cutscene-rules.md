# Alien arrival cutscenes: rules for every AI that builds one

**Changed 2026-12-24 (owner):** the narration goes, scenes must flow into each other with fluid movement "as opposed to weird graphics over a picture", and they must not glitch on a phone. So the twelve films are now finished videos (`tools/films/README.md`), which replaces rules 3 and 6 below: nothing is drawn over a picture, no narrator, and an alien's own words only.

The owner (2026-12-23) asked for a simple script for each alien, to paste into a chat so that an AI can build its scene. The pasted script says **what happens**; this file says **how to build it**.
The Vel'Shari and the Kraal already have scenes: use them as the example. The other twelve ids: `stone`, `bloom`, `skaari`, `myco`, `lumen`, `rem`, `choir`, `arb`, `thal`, `arch`, `lev`, `maw`.

1. **Read first:** `CLAUDE.md`, `docs/code-map.md` ("The alien encounters' scenes"), the alien's part of `aliens/README.md`, its pictures `aliens/pics/<id>_*.jpg` and the owner's reference pictures `aliens/ref/<id>-*.jpg`. **Follow those looks.**
2. **Only the scene.** Don't build the encounter, its conditions or its rewards. Nothing in the game may start the scene yet.
3. **How:** a new list of timed parts in `CUT_SCENES.<id>`, `{ d, cam(e, t, S), draw(g, e, t, S), cover }` (`js/27-cutscenes.js`), drawn with canvas like the others. Reuse `cutText`, `cutCam`, `cutFade`, `cutPlanet`, `cutSky`, `cutMain`, `cutRand`.
   No pictures or videos to download, no new library. The real map stays visible wherever the script says "the map".
4. **Preview:** let `cutPreview()` open it at `?cutscene=<id>`, as `velshari` and `kraal` do (`&on=moon` or `&on=aries` for scenes on another world; if the player has never been there, use a drawn stand-in).
5. **Length** as in the script, 25 seconds at most. The game is paused, taps do nothing, the camera returns to where it was. It must run smoothly on an iPhone and fit an upright phone (390 x 844) and a computer screen. ES2020 only.
6. **Words on the screen:** exactly those in the script, readable for at least 2 seconds, never over a face. `[realm]` is the player's main territory (`S.main.name`), `[world]` the world it happens on.
7. **Sound:** none of its own for now; the owner's song First Contact already belongs to the aliens.
8. **Not gory**; no people shown being hurt.
9. **Check:** look at a still from every part, at phone and computer size, before showing it. Run `node tests/check.mjs`. Then publish as `CLAUDE.md` says and give the owner the preview link. **The owner approves each scene before it goes into the game.**
10. **One scene at a time:** pull the newest `main` first, since several AIs work here, and don't change another alien's scene.
