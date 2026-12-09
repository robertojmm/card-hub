# To do

## Animations (Klondike)

Estimates are working time, including tests and a check in the browser.

Every animation must respect `prefers-reduced-motion`: without motion, the final state shows at once.

| # | Animation | What it does | Estimate |
|---|---|---|---|
| 1 | Moving cards | Cards glide from where they were to where they go, instead of jumping. Covers moves by click, double click and hint, drawing (stock → waste) and recycling (waste → stock). It is the base of most of the others. | 1–1.5 h |
| 2 | Turning over | A face down card turns in 3D when it is uncovered, and when drawn. | 30–45 min |
| 3 | Dealing | On a new or restarted game, a short shuffle on the stock, then the cards are dealt as in real life, row by row. The last card of each column turns over as it lands. One soft sound per card, 1.5–2 s in all. It starts once the card images are loaded, not after a fixed wait. A click or a key skips it. It is not played again when reloading a game in progress. | 45 min–1 h |
| 4 | Victory | A celebration of our own: cards jumping from the foundations, golden sparkles or confetti. | 45 min |
| 5 | Picking up and dropping | A slight lift on hover, a tilt and a deeper shadow while dragging, and a settle when dropped. | 30–45 min, with 6 and 7 |
| 6 | Foundation | A small glow when a foundation takes a card, and a bigger one when it is complete. | 30–45 min, with 5 and 7 |
| 7 | Dialogs | They fade and zoom in, instead of popping up. | 30–45 min, with 5 and 6 |
| 8 | Animated autocomplete | Once every card is face up and the stock is empty, a "Finish" button sends the cards to the foundations one by one. It is a feature too: the API has to chain the moves. | 1.5–2 h |

Suggested order: 1 → 2 → 3 → 4, then 5–7 whenever, and 8 last.

Watch out with 1: it has to get along with dragging, with optimistic updates and with rejected moves, and must not bring the FPS down while dragging.

## Other

- Difficulty levels.
- Undo.
- "No exports found" on a Vercel cold start.
- White cards on some phones: needs the device, browser and deck to reproduce.
- Drag announcements of dnd-kit in the player's language.
- To decide: shuffling the waste when recycling it (recommended: no), a looser dead end warning, a solver.
