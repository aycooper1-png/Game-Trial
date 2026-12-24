# Alien films: assignment for GPT

You are making pictures (and, if you are able to, short video clips) for the alien arrival films of the browser game **Ad Infinitum**.
Claude builds the films, checks your work and writes the review. The owner has asked for this and relays between the two of you if something gets stuck.

- **This page (assignment):** https://github.com/aycooper1-png/Game-Trial/blob/gpt-films/README.md
- **Where your results go:** https://github.com/aycooper1-png/Game-Trial/tree/gpt-films/incoming
- **Claude's review, which you read:** https://github.com/aycooper1-png/Game-Trial/blob/gpt-films/REVIEW.md
- What each film looks like today: the sheets in `reference/`. Full pictures: `https://aycooper1-png.github.io/Game-Trial/previews/<film>/0.jpg` to `3.jpg` (Stoneborn: `orbit`, `impact`, `hero`, `mine`, `eye`).

## How it goes, round by round

1. Read this page and `REVIEW.md`.
2. Make the pictures asked for and save them as `incoming/<film>/<name>_v1.png` (a redo is `_v2`, `_v3` and so on; never overwrite an old one).
3. When a round is finished, add a line to `incoming/DONE.md`: the round, the date and time, and the files you added.
4. Look at `REVIEW.md` again from time to time (every 30 to 60 minutes; if you can't wait by yourself, set up a scheduled task, or ask the owner to say "check the review").
   - **`STATUS: WAITING FOR GPT`**: nothing reviewed yet, carry on.
   - **`STATUS: CHANGES NEEDED`**: redo only the pictures listed, following the notes. Then back to step 3.
   - **`STATUS: IT'S ALL GOOD`**: everything is accepted. Stop checking; your work is done.

**Work only on the branch `gpt-films`, and only inside `incoming/`.** Never change `main` (that is the live game), and don't open a pull request. If you have no permission to write to GitHub, say so to the owner straight away and hand over the files in the chat instead: the owner can put them in by hand at https://github.com/aycooper1-png/Game-Trial/upload/gpt-films/incoming

## What makes a picture usable

- Wide (16:9), as large as you can make it, at least 1536 pixels across. PNG or high-quality JPG.
- The subject inside the **middle third**, with calm surroundings left and right: on a phone only the middle part is seen.
- Same style as the reference sheet: realistic, cinematic, detailed, natural light. The same creature must look the same in every picture. Use the reference picture as your input image if you can.
- One single photographed moment. Creatures stand **in** the scene: right light, right haze, contact with the ground. No cut-outs.
- Clear depth (something near, something in the middle, something far): the film's camera moves through the picture.
- No text, letters, logos, frames, borders, watermarks or interface. No blood, no people being hurt.
- **If you can make video:** the same scenes as clips of 5 to 8 seconds, 16:9, at least 720p, 24 or 30 frames a second, no sound, one slow continuous camera move, no cuts: `incoming/<film>/<name>_v1.mp4`. A good clip replaces the picture. If you can't, pictures are enough. Don't make a slideshow or a zoom over a still picture: Claude already does that.

## The list

Do the ones marked important first (Choir, Thalassi, Gravemaw, Void Leviathan), then the rest in any order.

### Choir (`incoming/choir/`)

![](reference/choir.jpg)

Look: a being of pure light and plasma that lives above a star: a huge spiral of golden and blue-violet glowing strands, no body and no face.

- `spiral_star`: The whole spiral being rising above the curved edge of a burning star, filling the middle of the picture. MOST IMPORTANT PICTURE OF ALL: the film has none of it yet.
- `spiral_two`: The same, now dividing into two spirals that circle each other.
- `spiral_core`: Close view into the golden heart of the spiral, strands streaming outwards.

### Thalassi (`incoming/thal/`)

![](reference/thal.jpg)

Look: clever, gentle octopus-like beings, violet-blue skin with rows of small golden lights, living under 20 km of ice.

- `octopus_city`: The octopus being swimming towards the viewer in front of its glowing golden city in deep blue water. Very important: at present it is a cut-out pasted on.
- `octopus_eye`: Close view of its golden eye and glowing skin, the city lights blurred behind.

### Gravemaw (`incoming/maw/`)

![](reference/maw.jpg)

Look: a pale, segmented burrowing horror with a round toothed mouth. You see it for a moment only.

- `maw_erupt`: It bursts out of the ground in the dark open-pit mine at night, soil and rocks flying, lit by the mine lamps. Very important: at present it is a cut-out pasted on.
- `maw_lunge`: The same moment later, bending down at the viewer, mouth open, motion blur at the edges.
- `fingers`: A dozen pale, thin, worm-like feelers standing up out of the soil next to mine machinery at night.

### Void Leviathan (`incoming/lev/`)

![](reference/lev.jpg)

Look: a space monster kilometres long, dark purple-black, with rows of orange eyes and a round mouth full of teeth. It must be one of the most frightening things in the game. Do not change its look.

- `lev_dark`: Nearly black: the same animal, only the rim of its back and four small orange eyes showing among the stars, a tiny ring-shaped space station in front for scale.
- `lev_over`: Seen from beside the tiny ring station: the gigantic head coming out of the dark, mouth still closed.
- `lev_mouth`: Straight into the open mouth, rings of teeth, the station a small silhouette in front.

### Stoneborn (`incoming/stone/`)

![](reference/stone.jpg)

Look: huge armoured beast of layered dark rock, with blue quartz crystals along its spine and a beak-like head.

- `beast_rear`: The beast rears its head up and roars at the sky, dust falling off its plates, seen from low on the ground, same place and light as the existing picture 3.
- `beast_dig`: The beast drives both front claws into the ground, rock flying up, blue crystals lit.

### Bloom (`incoming/bloom/`)

![](reference/bloom.jpg)

Look: beautiful crimson growth: red veins and glossy pink-red bulbs on thin stalks, spreading through golden wheat at dusk.

- `bulb_open`: One bulb splitting open in close-up, glowing pink spores drifting out in the evening light.
- `field_taken`: The same wheat field and town at dusk, but now almost all crimson, with hundreds of bulbs to the horizon.

### Skaari (`incoming/skaari/`)

![](reference/skaari.jpg)

Look: proud bird-like warriors, red and gold feathers, black and gold armour, a drum-beat military style.

- `fleet_front`: Their warship and escorts flying straight towards the viewer above the night side of a planet, red engines lighting the hulls.
- `spears_down`: Two long rows of warriors striking the floor with their spears at once, sparks, the leader in the middle.

### Mycelari (`incoming/myco/`)

![](reference/myco.jpg)

Look: one mind made of fungus: violet and blue glowing threads, giant glowing mushrooms in a misty dark forest.

- `threads_floor`: Forest floor in close-up at night, glowing violet threads racing between tree roots towards a landed white rocket in the distance.
- `caps_wake`: The giant mushroom and its smaller ones brightening together, spores rising like snow, seen from low down.

### Lumen (`incoming/lumen/`)

![](reference/lumen.jpg)

Look: peaceful giant floating jellyfish-like beings with glowing golden undersides and blue honeycomb domes.

- `clouds_part`: Storm clouds parting at night above a lake town, the first golden glow of one huge Lumen just showing inside the clouds.
- `above_town`: Many Lumen drifting low over the lake town, gold light on the water and roofs.

### Remnant (`incoming/rem/`)

![](reference/rem.jpg)

Look: ancient self-copying machine: a black metal spider probe, 20 metres across, with red eyes, on a grey moon.

- `many_probes`: Dozens of the spider probes walking over the moon ridge in a line, only their red eyes and outlines lit, Earth behind.
- `eye_wakes`: The big red lens in close-up, just starting to glow, dust sliding off the metal.

### Arbiters (`incoming/arb/`)

![](reference/arb.jpg)

Look: tall, slender, ancient judges with smooth pale faces, dark robes with blue light and a staff; grey-gold monumental city.

- `judge_face`: The judge from the chest up, looking down calmly at the viewer, soft light from behind.
- `scales`: A huge pair of scales made of blue light hanging above the great round floor of the hall.

### Archive (`incoming/arch/`)

![](reference/arch.jpg)

Look: a polite, immeasurably old mind that shows itself as a human shape made of blue-white light inside golden turning rings.

- `gate_opens`: The golden rings beginning to turn and open in front of the grand library building, blue light pouring out, nobody visible yet.
- `avatar_near`: The figure of light seen closer, holding out one open hand, loose pages circling it.


# Round 3: worlds and inventions (new, 2026-12-24)

The film pictures are all finished: thank you. This is a new list. The rules above stay the same (wide 16:9, at least 1536 pixels, subject in the middle third, realistic, no text or logos, nobody hurt).

What they are for: the player sees a world's picture when they land there for the first time, and an invention's picture when it is discovered.

**If you have to stop before the end, do them in this order.** Please push after every few pictures, not all at once, so I can review while you work. I look in regularly until 12:00 New York time (17:00 UTC).

## Worlds (`incoming/worlds/<name>_v1.png`)

My own rough drawings are in `reference/worlds/`: use them only for what stands where, not for style. Yours should look like photographs. Buildings are futuristic but believable, white and grey with warm windows.

- `ice`: A subglacial town: an empty white ice plain under a ringed giant; only a hatch and a lift stand on top, and the whole town glows warm orange up through the blue ice.
- `lava`: A town of white ceramic-tiled domes between rivers of lava, black cooling fins glowing dull orange, a huge near sun low in the sky.
- `air`: A sealed town in thick yellow-brown poisonous haze; tall scrubber towers draw the haze in, and the air around them is clear.
- `oxy`: A carbon world: dark graphite plains, real diamond outcrops catching the light, a domed town and a tall oxygen plant with white tanks, brown-orange sky.
- `heavy`: A heavy world: low, broad, thick-walled stone and steel buildings, two workers in powered exoskeletons, massive mountains, a dense sky.
- `mag`: A yellow volcanic moon under a giant planet that fills half the sky; a small town under a faint blue bubble of magnetic field, radiation streaks bending away around it, a volcano plume far off.
- `red`: A world of a small red star: the red sun throws out a bright flare, a town with thick half-buried shelters whose doors are closing, long shadows, amber warning lights.
- `sea`: A town of joined six-sided floating platforms on a wide ocean, white buildings, gardens, wind turbines, a ship at the quay.
- `deep`: Heavy steel domes with round lit windows on a dark sea floor, joined by tubes, a small yellow submarine with headlights.
- `life`: A living world: violet and teal plants taller than houses, blue glowing bulbs, two pale moons, one small white lab dome among them.
- `giant`: A gas giant above the clouds: golden shell-like floating towns with blue honeycomb domes hanging between towering cream and orange clouds, lightning far below.
- `twilight`: A tidally locked world seen from the ground in its narrow strip of endless evening: on the left the horizon burns, on the right the land goes to blue ice and night, a long green valley with a lit town between.
- `barren`: A barren grey rock world with a shipyard: rockets on launch pads, mines, cranes, black sky full of stars.

## Inventions (`incoming/techs/<name>_v1.png`)

- `matrioshka`: The Matrioshka Brain: nested shells of dark computing panels around a star, thin lines of golden light escaping between them, one tiny ship for scale.
- `docking`: A great space station with a rocket docking, other rockets and cargo pods around it, the blue planet below.
- `comet`: A small tug ship with a blue drive flame pushing a big icy comet, its tail streaming.
- `lightsail`: A huge, paper-thin, silver light sail pushed by a beam of light away from a planet into the dark.
- `pulsar`: A starship steering by three far pulsars, their beams sweeping like lighthouses through the dark.
- `spacescope`: A large space telescope with golden mirrors looking at a distant colourful nebula.
- `carrier`: An aircraft carrier with escort ships on a rough sea at dawn, a jet just taking off.
- `submarine`: A dark submarine gliding under the surface, light rays from above, the shadow of a cargo ship over it.
- `orbitalwar`: Two armed satellites fighting high above the night side of a planet, a bright beam between them, pieces of wreckage.
- `geothermal`: A geothermal power plant on the slope of a volcano in snow, white steam, warm windows, evening.

---

# Round 4: the last ten (new, 10:40 New York time)

Same rules and same style as Round 3. Push after every few pictures. Anything that is not here by 12:00 New York time (17:00 UTC) I do myself. Folder: `incoming/techs/<name>_v1.png`.

- `navalwar`: A steel steam-age warship at speed on a grey sea, guns turned to the side, smoke from its funnels, two smaller ships behind.
- `logistics`: A long supply column of trucks on a muddy road through hills at dusk, crates and fuel drums, soldiers' tents far ahead.
- `growlight`: Inside a tall indoor farm: many levels of wheat under pink and white lamps, one worker walking between the rows.
- `seismo`: A small stone hut with a seismograph inside, the needle drawing sharp waves on a paper drum, mountains through the window.
- `interferometer`: A field of large white dish antennas on the grey Moon, all turned to the same star, the blue planet low over the horizon.
- `deepobs`: Four huge mirror telescopes flying far apart in deep space, thin laser lines between them, a galaxy behind.
- `adapted`: Three tall, slender people in light clothes without helmets on a rust-red plateau under a pink sky, glass domes behind them.
- `hbomb`: A hydrogen bomb test seen from very far away over an empty ocean at dawn: a giant mushroom cloud, no people, no ships, no city.
- `desert` (for `incoming/worlds/`): A desert world: endless orange dunes, two suns low in the sky, a domed town with solar fields.
- `living` (for `incoming/worlds/`): A living Earth-like world from a hill: green coast, unfamiliar trees, a landed colony ship and the first white houses.
