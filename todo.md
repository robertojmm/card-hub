# To do

## Animations (Klondike)

Estimates are working time, including tests and a check in the browser.

Every animation must respect `prefers-reduced-motion`: without motion, the final state shows at once.

| # | Animation | What it does | Estimate |
|---|---|---|---|
| 4 | Victory | A celebration of our own: cards jumping from the foundations, golden sparkles or confetti. | 45 min |
| 5 | Picking up and dropping | A tilt and a deeper shadow while dragging, and a settle when dropped. The lift on hover is done. | 20–30 min |
| 8 | Animated autocomplete | Once every card is face up and the stock is empty, a "Finish" button sends the cards to the foundations one by one. It is a feature too: the API has to chain the moves. | 1.5–2 h |

Suggested order: 4, then 5 whenever, and 8 last.

Done: cards gliding to where they go, dealing, turning over, dialogs fading and zooming in, foundations glowing as they take a card, and cards rising on hover.


## Other

- Difficulty levels.
- Undo.
- "No exports found" on a Vercel cold start.
- White cards on some phones: needs the device, browser and deck to reproduce.
- Drag announcements of dnd-kit in the player's language.
- To decide: shuffling the waste when recycling it (recommended: no), a looser dead end warning, a solver.
