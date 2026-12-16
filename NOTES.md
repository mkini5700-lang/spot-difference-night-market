# Lantern Lane — design & play-test notes

## Design

Original theme, built for this bounty: a glowing night market painted procedurally on
canvas. The original and the twin run the *same* painting code (`game/src/scene.js`); the
twin only flips the level's named differences, so the pair is pixel-identical everywhere
else and every difference is fair. No images, fonts, libraries or network requests —
art is canvas shapes, sound is a WebAudio synth (`game/src/audio.js`).

Source split, one job per file: `game/index.html` (shell/HUD), `game/src/style.css`
(frame), `game/src/levels.js` (nights + difference catalogue), `game/src/scene.js`
(painting), `game/src/game.js` (rules/input/overlays), `game/src/audio.js` (synth).

### Nights (24 differences total)

1. **Lantern Lane** — 5 differences, 2:00, pagoda backdrop. Moon turns full, great
   lantern turns teal, an extra pickle jar, the ginger cat slips away, balloon recolours.
2. **Dumpling Row** — 6 differences, 1:55, ferris wheel. New bright star, awning stripe
   swaps, steamer stops steaming, menu board loses a dot, oranges become limes, a
   shopper loses their hat.
3. **Harbor Glow** — 6 differences, 1:50, moored boats. A string bulb goes dark, a
   rooftop window goes dark, the fish sign flips, a skewer vanishes, the bowl stack
   grows, the parasol recolours.
4. **Festival Finale** — 7 differences, 1:45, festival arch. Moon, dark bulb, bunting
   flag, teal lantern, steam, hat and cat combined.

### Rules & feel

- Click/tap either painting; a find rings **both** panels in gold with sparkles, a
  floating `+points`, and a rising chime. Counter `found / total`, `N differences left`
  and lantern pips are always on screen.
- Find pays 200 + 50 per streak step (streak ×1–×5, reset by a mistake).
- Wrong click: red X, panel shake, −50 points, −3 seconds, low buzz. Re-clicking a
  found difference is free.
- Hint (`H` or button): −150, dashed teal ring pulses around one unfound difference on
  both panels for ~2.8 s.
- Timer bar + clock; timeout dims the lanterns and offers a retry of the same night
  (score rolls back to the night's start). Winning pays a time bonus (10/second left)
  and 1–3 stars from mistakes + hints; clearing Night 4 ends as Market Master.
- Keyboard: Tab to a painting, arrows/WASD move the ring, Enter/Space guesses,
  `H` hint, `R` restart, `M` mute. Sound on by default after first interaction.
- Responsive: panels stack under 860 px. `?shot=cover|hint|harbor|menu` poses the real
  game mid-hunt for the maker's screenshots (timer frozen only in those poses; normal
  play without the parameter is untouched).

## Play-test (2026-12-16, headless Chromium via CDP, real pointer/key events)

All 12 checks passed:

- Menu → Start button begins Night 1 with 5 differences.
- Real pointer click on the twin's moon registers a find, +200, counter updates.
- Wrong click: mistake counted, −50 points, −3 s. Re-clicking a found spot is free.
- Hint targets a remaining difference and deducts exactly 150.
- Arrow keys move the keyboard ring; `M` mutes, `R` restarts the night.
- Finding all 5 wins the level (overlay "Every lantern found", counter `5 / 5`,
  0 left); Next loads Night 2 with 6 differences and keeps the score.
- Every difference centre in all 4 levels registers as a find (24/24 geometry check);
  Night 4 completion reaches the finished state.
- `game/index.html` contains no `http(s)://` references; no file in `game/` references
  the network.

## Hand-in check

`MAKEFUN_OUTPUT_DIR=/tmp/spot-difference-night-market-out node main.ts` exits 0 and
writes `game/` (index + 5 source files), `screenshots/` (4 JPEGs, 1280×760,
134–162 KB each, under the 256 KiB cap) and `dossier.json` (873,600 bytes, under the
1.5 MiB cap). A second run produces a byte-identical dossier. The dossier write is
atomic (temp file, fsync, chmod 0644, rename, read-back verify).

Screenshots are real headless-Chromium renders of the game at 1280×760, converted
losslessly-rendered PNG → JPEG (quality 86) only to fit the size cap; no compositing
or editing. Cover (`1-cover.jpg`) is Night 4 mid-hunt: 3/7 found with gold markers on
both panels, 4 still unfound, counter and timer visible.
