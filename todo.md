# To do

## Animations (Klondike)

Every animation must respect `prefers-reduced-motion`: without motion, the final state shows at once.

| Animation | What it does | Size |
|---|---|---|
| Waste fan | Drawing three at a time, the cards already in the fan slide over to make room, instead of jumping. The only thing on the table still moving at once. | Small |
| Gathering for a new game | Starting another game halfway through, the cards go back to the stock before the new deal. | Small–medium |
| Points of the victory | In the victory dialog, the score and the time bonus count up. | Small |
| Dead end | When no move is left, the cards dim a little, so that the warning does not come out of nowhere. | Small |
| Leaderboard | The rows come in one after another, and the player's own lights up on a new record. | Small |
| Between pages | A soft fade or slide between the home page and the game. | Medium |

Suggested: the waste fan first, then the points of the victory.

Done: finishing at once, picking up and dropping, the victory celebration, cards gliding to where they go, dealing, turning over, dialogs fading and zooming in, foundations glowing as they take a card, and cards rising on hover.


## Other

- Difficulty levels.
- Undo: being designed.
- Template leftovers: the `book` and `author` tables, in the database library and its first migration.
- "No exports found" on a Vercel cold start.
- White cards on some phones: needs the device, browser and deck to reproduce.
- Drag announcements of dnd-kit in the player's language.
- To decide: shuffling the waste when recycling it (recommended: no), a looser dead end warning, a solver.
