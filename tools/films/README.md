# How the arrival films are made

The twelve films are videos, filmed here from the still pictures in `previews/<id>/` and then only *played* by the game (`previews/films.js`). A phone could not keep up with the older ones, which were drawn live.

1. **Depth and sharpness, once per picture:** `depth.py` (Depth Anything V2, `depth_anything_v2_vitb.onnx` from github.com/fabio-sim/Depth-Anything-ONNX) and `sr.py` (Real-ESRGAN `realesr-general-x4v3.pth`, saved as `/tmp/dl/sr/g.pth`). Results go to `depth/` and `up/` in the working folder; they are not kept in the project (about 15 minutes to make again).
2. **The camera:** `cam.c`, compiled with the line at its top. It moves through a picture with real depth, bends parts of it (breathing, a head turning), lets clouds, water and fire flow, lights what is in the picture, and puts mist and dust at their right distance.
3. **One file per film:** `f_<id>.py`, a list of shots. Words that belong to the picture (Remnant's screen, the Archive's letter) are written into it here; words an alien says are in `FILM_WORDS` in `previews/films.js`, because they name the player's realm.
4. **Look, then film:** `python3 sheet.py <id>` makes a contact sheet `/tmp/s_<id>.jpg`; `python3 look.py <id> 6.5,8` shows single moments; `python3 ren.py <id>:wide <id>:tall` writes `out/<id>_wide.mp4` (1280 x 720) and `_tall.mp4` (720 x 960, for an upright phone).
5. Copy them to `previews/film/`, change `?f=` in `previews/films.js` when a film changes and its length in the list at the bottom, and run `node tests/films.mjs`.

The Gravemaw's cut-out (`up/maw_subject.png`) was made greyer and darker towards the bottom before filming (colour x 0.52 + grey x 0.48, times 1.05 to 0.55 from top to bottom). `worlds.c` renders the pictures of `harsh.html` (`./rm 0` to `8`).

**The second version (2026-12-24):** `f2.py` holds all shots with GPT's pictures (branch `gpt-films`, `incoming/`; put them into `up/` as `<id>_<name>_v1.png`, with depth maps from `depth.py`), `sheet2.py` draws contact sheets, `ren2.py <id>:<tall|wide> …` renders. `cam.c` is the camera, compiled to `cam.so`.
