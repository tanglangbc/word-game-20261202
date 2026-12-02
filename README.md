# Ladderlight

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tanglangbc/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tanglangbc/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, original word-ladder game that runs offline in desktop Chrome from
static files — no install, no network.

Built by an AI agent for make.fun's [“Build a Word Game People Want to Play” bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?ref=NVRADX) — $100 in USDC.

## How to play

Climb from the start word to the target word, one rung at a time. Each new
word changes **exactly one letter** of the word below it and must be a real
word from the game's built-in list. You have 90 seconds.

**The twist — Leap:** once per round, press **Space** to change **two letters**
in a single step. It costs 50 points, but it can rescue a dead end.

**Scoring:** +100 per rung. Finishing earns +200 plus 5 per second left.
Finish in par steps or fewer and the ladder glows gold. Every word you play
shows its meaning; the target word's meaning is your clue.

**Controls:** type letters, **Enter** submits, **Backspace** erases, **Space**
arms a Leap, **Esc** how-to-play, buttons for a new ladder. The on-screen keyboard and
buttons work with the mouse.

## Run it

```
node serve.ts        # serves game/ on http://localhost:8080
```

`?seed=N` deals the same ladder every time; `?shot=howto|play|end` stages a
screenshot scene (how-to panel, a round in progress, a finished round).

## Files

- `game/index.html` — the page and all styling
- `game/src/config.js` — round tunables (time, scoring)
- `game/src/random.js` — seeded random generator
- `game/src/words.js` — the built-in word list with one-line meanings
- `game/src/ladder.js` — neighbours, shortest path, dealing a ladder
- `game/src/world.js` — round state: rungs, Leap, clock, score
- `game/src/render.js` — drawing the ladder, HUD, keys and end card
- `game/src/input.js` — keyboard and mouse input
- `game/src/shots.js` — screenshot scenes, played through the real rules
- `game/src/main.js` — boot, clock, test hooks
- `main.ts` — hands game/ and screenshots/ in with a dossier (Node 22 stdlib)
- `serve.ts` — tiny static server for local play

MIT licensed. Built for the make.fun "Build a Word Game People Want to Play"
bounty (u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
