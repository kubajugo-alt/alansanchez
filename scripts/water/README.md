# How the filmed water was made

The films came from Higgsfield (5 s, started from the game's own painting, or water on black). The source films and the
frames cut from them aren't in the repo; each script runs in a work folder that holds them and writes into `art/`.

| Script | Makes |
|---|---|
| `loop.py`, then `smooth.py`, then `loops_out.py` | `art/video/cistern.*` (the pool) and `flood.*` (the hall under water): the frames laid on the painting, the doubled ones redrawn, the loop closed, the painting's colours, the mask |
| `films.py arm`, `crest`, `whirl`, `splash` | `art/layers/film_*.webp`: water on black, keyed, as sheets of frames (sizes in `js/story/sea.js`, `FILMS`) |
| `reel_loop.py` | `art/video/reels.*` and `art/closeups/close_recorder_reels.jpg`: Bastos's tape turning |
| `reg.py` | a repaint laid back onto the painting it replaces (used by the shop's and the museum's) |

Where each loop sits on its painting: `js/story/sea_clips.js`. The waves on the water aren't filmed: `js/story/swell.js`.
