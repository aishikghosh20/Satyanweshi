# Phase 3 — Character Models and Daily Investigation Clock

## Added in v0.3.0

### Character models
- Added individual hand-painted portrait models for Nishanath Sen, Bijoy, Mukul, Panugopal, Brajadas, Nepal Gupta, Dr. Bhujangadhar Das and Banalakshmi.
- Models appear in resident cards, the live estate directory and interview headers.
- Portrait crops use one consistent watercolor-and-ink cast sheet, palette and framing.

### Time system
- The colony investigation begins at 8:00 AM on Day 1.
- Each in-game day ends at 6:00 PM.
- Day 1 and Day 2 can be followed by a new morning at 8:00 AM.
- Reaching 6:00 PM on Day 3 triggers the bad deadline ending.
- Time and day are saved locally, including recovery if the browser is refreshed at the end of a day.

### Action costs
| Action | Time cost |
|---|---:|
| Travel to another main location | 20 minutes |
| Enter an unlocked side area | 15 minutes |
| Begin an interview | 5 minutes |
| Ask an NPC a question | 15 minutes |
| First-time examination of an object | 10 minutes |
| Write and record a field note | 10 minutes |
| Ask Ajit for a hint | 5 minutes |
| Re-open diary/evidence or an already-recorded item | Free |

### Character schedules
- Residents have day-specific time slots.
- Their location is recalculated after time-consuming actions.
- The map directory lists each resident's current location.
- If an NPC's schedule changes while the player is questioning them, the interview closes after that answer and the player is prompted to check the map.
- Some schedule slots point to side areas; if the side area is still locked, the character remains at a sensible parent location until it becomes accessible.

### Iconography and visual identity
- Replaced ambiguous toolbar and map glyphs with a small inline SVG icon set.
- Controls retain visible text labels and descriptive accessible names.
- Each colony building has a distinct symbol.
- Kept Cormorant Garamond display typography, Hind Siliguri reading/Bengali typography, parchment surfaces, sepia, maroon, ochre, muted indigo and botanical green.

## Important design rules
- Time advances through player actions, not in real-world seconds. The player can read the diary and evidence without spending time.
- The schedule is a gameplay abstraction for the adaptation. It is not a claim that every character's exact hour-by-hour routine appears in the original novella.
- The 3-day deadline is a game mechanic. The canonical story facts and culprit are not randomly changed by the clock.
- Reaching the deadline triggers a bad ending; the full good/neutral final-deduction logic is a later phase.

## Local run

Requirements: Node.js 18 or newer. No dependencies to install.

```bash
npm run dev
```

Open <http://localhost:4173>.


## Interaction fixes in v0.3.1

- Removed the automatic Main Gate visit flag on arrival. The save migration also clears this old false-positive from existing v0.3.0 saves; the location is marked only after the player selects it.
- First selection from the estate map is treated as arrival; travel time is charged only when moving from a previously entered location.
- Rebalanced the map and field directory so the resident list and place list scroll inside their paper panel instead of extending the page far below the estate illustration.
- Reworked NPC replies into shorter, first-person, character-appropriate lines, with multiple variants on some topics and question suggestions tailored to each resident.
- Changed interview presentation from chat-style bubbles to a restrained visual-novel dialogue log with an illustrated portrait.
- Interview replies append to the existing dialogue history; the underlying location scene is not rebuilt. Prologue dialogue choices update only the dialogue panel. Toasts and modal panels also update without replacing the world screen.
- Save key bumped to v4 so v0.3.0 progress migrates safely.

NPC dialogue remains locally scripted and topic-matched in this build; it is not a live LLM connection.


## Superseded timing values (v0.3.2)
The action costs above describe the initial Phase 3 timing and have been replaced by the faster pacing introduced in `PHASE_3_2_CHANGES.md`: travel 10m, side-place entry 4m, each interview question 5m, first-time examination 3m, field note 2m and hint 1m. Opening an interview is free. The three-day 8:00 AM–6:00 PM deadline remains unchanged.
