# spot-difference-night-market

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mkini5700-lang/spot-difference-night-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mkini5700-lang/spot-difference-night-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Lantern Lane** — a spot-the-difference night market. Two near-identical paintings of a glowing
market (procedural canvas: stalls, lanterns, string lights, steamers, skewers, shoppers and one
ginger cat), but the twin has been tampered with. Four market nights hide 5, 6, 6 and 7
differences; find them all before the lanterns dim. A find pays 200 plus streak bonus, a hint
flickers a ring around one hidden change for −150, and a wrong click costs 50 points and 3
seconds. Mouse, touch, or arrow keys + Enter; `H` hint, `R` restart, `M` sound. All art and
sound are generated in code — no network, no assets, no build step.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080

MAKEFUN_OUTPUT_DIR=out node main.ts   # hand in: copies game/ + screenshots/, writes out/dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=yjkvqd23&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
