# Pig Game

A two-player dice game where you roll to build points and hold to bank them — but a
rolled **1** wipes out everything you had accumulated that turn.

Built as a learning project while studying JavaScript.

![Pig Game — main screen](Pig-Game/pig-game-flowchart.png)

---

## How to play

Two players share one keyboard and screen. Player 1 goes first.

| Action | What happens |
| --- | --- |
| **Roll dice** | The die shows a number from 1 to 6. |
| Roll a **2–6** | The number is added to your **Current** total. Keep rolling to build it up further. |
| Roll a **1** | Your **Current** total is forfeited and the turn passes to the other player immediately. |
| **Hold** | Your Current total is added to your banked **Score**, and the turn passes to the other player. |
| **New game** | Resets both scores to zero and starts a fresh game with Player 1. |

The **first player to reach 100 points wins.** Scoring above 100 also wins.

### The strategy

Each turn is a risk decision. The longer you roll, the more points you stand to bank —
but every additional roll is another chance to throw a 1 and lose the lot. Holding
early protects a small score; holding late risks losing a large one.

### Controls

You can play entirely with the mouse, or use the keyboard:

| Key | Action |
| --- | --- |
| <kbd>Enter</kbd> | Roll dice |
| <kbd>Space</kbd> | Hold |
| <kbd>R</kbd> | New game |

---

## Game flow

```mermaid
flowchart TD
    Start([New game]) --> Roll["Player 1 rolls"]
    Roll --> Face{What was rolled?}
    Face -->|2-6| Add["Add to Current total"]
    Add --> Choice{Player's choice}
    Choice -->|Roll again| Roll
    Choice -->|Hold| Bank["Current added to Score"]
    Face -->|1| Forfeit["Forfeit Current total"]
    Bank --> Check{Is the score 100 or more?}
    Check -->|No| Switch["Pass the turn"]
    Forfeit --> Switch
    Switch --> Roll
    Check -->|Yes| Win(["Player wins"])
```

---

## Running it locally

There is no build step and no dependencies. The game is plain HTML, CSS and
JavaScript, so any static file server works:

```bash
# Option 1 — Python (already installed on macOS and Linux)
cd Pig-Game
python3 -m http.server 8000

# Option 2 — Node.js
npx serve Pig-Game
```

Then open <http://localhost:8000>.

You can also just double-click `Pig-Game/index.html` to open it directly in a
browser. The game works either way; a local server is only recommended if you
want the browser to load the web font.

---

## Project structure

```
.
├── README.md
└── Pig-Game/
    ├── index.html          # Page structure: two player panels, dice, controls
    ├── style.css           # All styling, with responsive breakpoints
    ├── script.js           # Game logic, event handling, keyboard support
    ├── dice-1.png          # Dice faces
    ├── dice-2.png
    ├── dice-3.png
    ├── dice-4.png
    ├── dice-5.png
    ├── dice-6.png
    └── pig-game-flowchart.png
```

### How the code is organised

`script.js` keeps the game state in four variables:

| Variable | Meaning |
| --- | --- |
| `scores` | The banked score of each player — `[player1, player2]` |
| `currentScore` | The turn total for the player whose turn it is |
| `activePlayer` | Whose turn it is — `0` or `1` |
| `playing` | `false` once someone has won; used to ignore further input |

Each turn resolves through two small functions:

- **`rollDice()`** — generates a number from 1 to 6, shows the matching face, then
  either adds it to `currentScore` or (on a 1) forfeits the turn.
- **`holdScore()`** — moves `currentScore` into `scores`, checks for the win, and
  passes the turn.

`switchPlayer()` clears the outgoing player's Current box and flips the
`player--active` class, which is what highlights the active panel in CSS.

For testing, `window.pigGame.state` exposes a read-only snapshot of the state, and
`window.pigGame.setRandom(fn)` lets you substitute the dice source so a specific
face can be forced.

---

## What was improved in this version

The original version worked, but had a few rough edges that are now fixed:

- **Responsive layout.** The panel used fixed pixel sizing, so on a phone the two
  player panels overlapped, "Player 2" was clipped, and the dice sat on top of the
  score. The layout now has breakpoints at 900px, 560px and 380px, where it stacks
  the panels vertically and removes the absolute positioning so nothing can overlap.
- **Overlapping buttons.** The New Game button was absolutely positioned over the
  Roll and Hold buttons and intercepted their clicks. The centre column is now a
  single flex stack, so no element can block another.
- **Wrong starting scores.** The HTML hardcoded `43` and `24` as the starting scores.
  The JavaScript reset them to `0` on load, but the markup was misleading. Now `0`.
- **Missing favicon.** Added as an inline SVG, which removes a 404 request.
- **Keyboard support.** Enter rolls, Space holds, R restarts.
- **Accessibility.** The dice now has a descriptive `alt` that updates with each
  roll, there is a screen-reader live region announcing rolls, holds and wins,
  buttons have a visible focus ring, and `prefers-reduced-motion` is respected.
- **Offline-friendly fonts.** The Nunito web font now has a system-font fallback, so
  the game still renders correctly without a network connection.

---

## Credits and licence

This project was built while learning JavaScript, following the **Pig Game** project
in Jonas Schmedtmann's *The Complete JavaScript Course* on Udemy.

The course material and the original project design belong to their respective
owners. This repository is a personal learning exercise and is published for
reference only.

**There is no licence file in this repository.** The code is not covered by an open
source licence, and it should not be treated as freely reusable. If you want to use
it, please reference the original course and project it was based on.

The dice images follow the same attribution.

---

## Built with

- **HTML** — page structure and semantics
- **CSS** — styling, gradients, backdrop blur, responsive layout
- **JavaScript** — game logic, DOM manipulation, event handling
