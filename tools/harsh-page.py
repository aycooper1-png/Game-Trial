# Builds harsh.html (the harsh-world technologies, for the owner to approve before they are built). Run: python3 tools/harsh-page.py
import html
T=[
('ice','1','Towns under the Ice','Ice worlds, frozen oceans, methane worlds and planets with no star','Sub-ice habitats + the melt drill',
 'You see an empty white plain with a hatch and a lift. Zoom in and a whole town glows through the ice under it.',
 ['Every building you place is lowered under the ice by itself. Nothing extra to build.',
  'Ice is water: these worlds send it to all your dry colonies, so the others never run short.',
  'Later, one melt drill per world opens the ocean below: fish, new mines, and perhaps somebody who lives there.'],
 'Water for every colony. Safe from storms, raiders and radiation.','Little sunlight, so no solar power; towns grow a tenth slower.'),
('lava','2','Heat-Proof Shells','Lava worlds, scorched worlds, iron worlds and burnt-out giants','Heat-proof ceramics + heat-pipe radiators',
 'White tiled domes stand among rivers of lava, their feet glowing red. Black fins beside them shine orange as they throw off the heat.',
 ['The shell and the fins come with every building.',
  'The lava itself is a wall no army can cross. Now and then it moves, and the map warns you a minute before.',
  'Buildings next to lava get free power from it: 10 MW each.'],
 'By far the most cobalt and uranium in the galaxy.','No farms at all. Food must be flown in or grown under lamps.'),
('air','3','Air Works','Worlds with poisonous air or none of the right kind, and carbon worlds','Atmospheric scrubbers + oxygen extraction',
 'Tall towers breathe the brown haze in and let clean air out. Around the towers you can see the ground clearly; further out it fades.',
 ['One tower stands beside each town, built together with it.',
  'It clears the haze around it, and the circle grows as the town does.',
  'Terraforming goes half again as fast here, because the towers help.'],
 'Carbon worlds glitter: silicon and gold lie on the surface, and the tar seas are oil.','If the power fails, the town has five minutes of air. The game warns you at once.'),
('heavy','4','Powered Frames','Heavy worlds: twice the size of home and more','Powered exoskeletons',
 'Everything is low, broad and thick-walled. Your people wear dark metal frames, and so do your soldiers.',
 ['Workers move at full speed, as at home. Nothing to fit out one by one.',
  'Soldiers trained here are 15% stronger everywhere else, for the rest of their lives.',
  'These worlds have the biggest maps of all.'],
 'The most land, the most iron, and the best soldiers.','Rockets need twice the fuel to leave. Things are easier to bring down than to take away.'),
('red','5','Magnetic Shields','Volcanic moons, worlds close to a dead star, and the wildest red stars','Magnetic shielding + flare shelters',
 'A huge red sun hangs still on the horizon. When it flares, the sky goes white, and a blue bubble of light flickers over every town.',
 ['Each town carries its own shield.',
  'At a flare people go inside for 20 seconds and then carry on. Nobody dies.',
  'Every flare also charges your batteries: 20 seconds of free power for the whole world.'],
 'Places nobody else can live, and free power with every flare. On worlds that never turn, it also ends the trouble with flares.','Radio is silent during a flare, so troops can\'t be given new orders for those 20 seconds.'),
('sea','6','Sea Towns','Ocean worlds, and the deep warm seas under hydrogen skies. And your own seas at home','Seasteading + pressure habitats',
 'Six-sided decks lock together into a town on the waves, with gardens, windmills and boats tied up at the edge.',
 ['You build on water exactly as on land. The deck appears under each building, and roads become causeways.',
  'It works at home too: when your land is full, move out to sea.',
  'Where the sea has no surface you could live on, the same buildings go down as steel domes on the sea floor.'],
 'Every town is a port, and there is fish enough for everyone.','Storms strike sea towns first.'),
('life','7','Living with Alien Life','Earth-like worlds that have plants and animals of their own','Xenobiology',
 'Violet stalks taller than houses, blue lights that open at dusk, two moons. And one small white dome in the middle of it.',
 ['You can settle such a world without it: the air is good. But strange germs keep it to one town.',
  'With it, the whole world opens, and native plants can be farmed: they give a quarter more than wheat.',
  'Each living world also teaches you one medicine. After three worlds, sickness at home is halved.'],
 'The best places to live anywhere. There is always one near you.','If you clear the native forest, the animals come for your farms.'),
('giant','8','Ships in the Clouds','Gas giants and ice giants','Floatships, taught by the Lumen',
 'Golden shells as big as towns hang between towering clouds. Lightning moves far below them.',
 ['As you asked, these are places to settle again, not only a machine that sends fuel. Each floatship is a town with 24 tiles of its own, and grows ring by ring.',
  'They drift where you send them, and lock together into bigger cities.',
  'Each one also drinks fuel from the clouds: 60 a minute, for all your rockets and planes.'],
 'All the fuel you will ever need, and the most beautiful view in the game.','Humans can\'t invent it. You need the Lumen as friends, and a floatship without power sinks slowly.'),
]
PRICE={'ice': ('+25%', '+15% to +40%', 'the colder, the dearer'), 'lava': ('+75%', '+50% to +100%', 'the hotter, the dearer'), 'air': ('+30%', '+20% to +50%', 'the thicker the poison, the dearer'), 'heavy': ('+40%', '+20% to +70%', 'the heavier, the dearer'), 'red': ('+50%', '+30% to +80%', 'the wilder its star, the dearer'), 'sea': ('+20%', '+10% to +60%', 'calm shallow seas are cheap, the deep sea floor is dear'), 'life': ('+10%', '+5% to +20%', 'the more hostile its nature, the dearer'), 'giant': ('+100%', '+80% to +150%', 'the stormier, the dearer')}
css='''<style>
:root{--bg:#0b0f17;--card:#141b27;--line:#263247;--ink:#e8edf6;--dim:#a9b8cf;--gold:#f2c14e;--green:#7ee0a0;--red:#ffb09a;--blue:#8ec5ff}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:1080px;margin:0 auto;padding:20px 16px 60px}h1{margin:0 0 6px;font-size:27px;line-height:1.2}h2{margin:34px 0 6px;font-size:21px;color:var(--gold)}
.lead{color:var(--dim);margin:0 0 14px}.box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:14px 0}
.box ol,.box ul{margin:6px 0;padding-left:22px}.box li{margin:7px 0}
article{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;margin:18px 0}article img{display:block;width:100%;height:auto}
.in{padding:14px 16px 16px}h3{margin:0;font-size:20px}.for{color:var(--blue);margin:2px 0 8px;font-size:15px}.pr{margin:0 0 8px;color:var(--gold)}.see{font-style:italic;color:#d5deed;margin:0 0 8px}
.in ul{margin:0 0 10px;padding-left:20px}.in li{margin:5px 0}.g,.b{margin:6px 0;padding-left:12px;border-left:3px solid var(--green)}.b{border-color:#c9694f}.g b{color:var(--green)}.b b{color:var(--red)}
.was{color:var(--dim);font-size:13.5px;margin:10px 0 0}a{color:var(--blue)}
@media(min-width:860px){article{display:grid;grid-template-columns:52% 1fr}article img{height:100%;object-fit:cover}}
</style>'''
e=html.escape
o=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ad Infinitum · Settling the harsh worlds</title>{css}</head><body><main>
<h1>Settling the harsh worlds</h1>
<p class="lead">A refined design for update 2.0. Nothing here is built yet. Third version, with your answers of December 24 worked in: prices follow how harsh the land is, and worlds that never turn have a strip of good land between day and night.</p>
<div class="box"><b>Four rules that keep it simple</b><ol>
<li><b>One lock, one key.</b> Tap a world and it says what it needs, for example "Needs Heat-Proof Shells". Once you have that technology, every world of that kind is open.</li>
<li><b>Nothing extra to build.</b> Shells, towers, shields and decks come with each building by themselves.</li>
<li><b>The harsher the land, the dearer.</b> Each world has its own price, worked out from its real heat, gravity, air and radiation. You see that one number before you settle, for example "Building costs +35% here".</li>
<li><b>Every world is worth it.</b> Each kind has something you can't get as easily anywhere else, and one weakness.</li></ol></div>
<h2>The eight technologies</h2>
'''
for k,n,name,where,was,see,game,good,bad in T:
    o+=f'''<article id="{k}"><img src="harsh/{k}.jpg" alt="{e(name)}" loading="lazy" width="1200" height="750"><div class="in"><h3>{n}. {e(name)}</h3><p class="for">{e(where)}</p><p class="pr"><b>Building costs {PRICE[k][1]}</b>, usually about {PRICE[k][0]}: {PRICE[k][2]}.</p><p class="see">{e(see)}</p><ul>{''.join(f'<li>{e(x)}</li>' for x in game)}</ul><p class="g"><b>Worth it for:</b> {e(good)}</p><p class="b"><b>Weakness:</b> {e(bad)}</p><p class="was">Was: {e(was)}</p></div></article>
'''
o+='''<h2>Worlds that never turn</h2>
<article id="twilight"><img src="harsh/twilight.jpg" alt="A world with one burning side, one frozen side and a green strip with town lights between them" loading="lazy" width="1200" height="750"><div class="in"><h3>The strip between day and night</h3><p class="for">Tidally locked worlds: one side always faces the sun, the other never does</p><p class="see">On one side it is always noon, on the other always midnight. Between them runs a narrow strip of endless evening, and that is where everybody lives.</p><ul>
<li><b>At first only the strip can be settled.</b> It runs down the middle of the map, about a tenth of its width, and needs no special technology.</li>
<li><b>Towards the light:</b> you need Heat-Proof Shells. First dry sand, then bare rock, then lava. Cobalt and uranium lie there.</li>
<li><b>Towards the dark:</b> you need Towns under the Ice. First snow, then deep ice. All the water of the world lies there.</li>
<li><b>Step by step:</b> building costs no more in the strip, and the further you go from it, the dearer it gets: up to +100% in the full heat, up to +40% in the deepest cold.</li>
<li>Land you can't enter yet is shaded red or blue. Tap it and it says what you need.</li></ul>
<p class="g"><b>Worth it for:</b> The three kinds of land on one planet, and a whole new half with each technology.</p><p class="b"><b>Weakness:</b> The strip is long and thin: everybody wants it, and it is easy to cut in two.</p></div></article>
<h2>And at the very end: Adapted Colonists</h2>
<div class="box"><p style="margin:0">People born for the worlds they live on. Once you have it, the extra price disappears everywhere, and towns on harsh worlds grow at full speed. The earlier penalty at home is gone.</p></div>
<h2>Worlds that need none of this</h2>
<div class="box"><ul><li><b>Barren rock, cold deserts, tundra, dry deserts and lifeless seas:</b> the bubble habitats you already have are enough. About 4 in 10 rocky worlds.</li><li><b>Barren rock</b> gets a purpose of its own: plenty of iron and very cheap launches, so it is the place for a shipyard.</li><li><b>Crushing hot air, like Venus:</b> only sky-towns, which the Lumen teach.</li><li><b>Hot Jupiters:</b> closed until the Lumen are your friends, then the richest fuel of all.</li></ul></div>
<h2>Where they stand in the tree</h2>
<div class="box"><ul><li>They are a side branch: they don't make other research dearer, and the science goal doesn't need them.</li><li>First: Air Works, Sea Towns and Living with Alien Life. Then Under the Ice, Heat-Proof Shells and Powered Frames. Last: Magnetic Shields and Adapted Colonists.</li><li>You need only the one for the world you want. Nobody has to research them all.</li></ul></div>
<h2>What was merged, and what went</h2>
<div class="box"><ul>
<li><b>Towns under the Ice</b> = sub-ice habitats + the melt drill</li>
<li><b>Heat-Proof Shells</b> = heat-proof ceramics + heat-pipe radiators</li>
<li><b>Air Works</b> = atmospheric scrubbers + oxygen extraction</li>
<li><b>Magnetic Shields</b> = magnetic shielding + flare shelters</li>
<li><b>Sea Towns</b> = seasteading + pressure habitats</li>
<li><b>Unchanged, only renamed:</b> Powered Frames, Living with Alien Life, Ships in the Clouds</li>
<li><b>Out:</b> cities on rails (terminator cities). Instead, worlds that never turn have the strip between day and night.</li></ul>
<p style="margin:8px 0 0;color:var(--dim)">All numbers on this page are my suggestions. The pictures show the mood of each world; in the game everything is drawn from above, like the rest of the map.</p></div>
<p><a href="techs.html">All technologies</a> · <a href="galaxy.html">The galaxy preview</a></p>
</main></body></html>'''
open('harsh.html','w').write(o)
