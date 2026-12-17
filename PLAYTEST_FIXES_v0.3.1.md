# Play-test fixes — v0.3.1

## Reported issues addressed

### Main Gate incorrectly marked visited
- Arrival at Golap Colony no longer adds `main-gate` to `visitedLocations`.
- The player begins with all places available/locked according to story state, but none is visited until selected.
- Existing v0.3.0 saves are migrated to the v4 save key and the automatically-added Main Gate visit is removed. Selecting the gate later marks it visited normally.

### Map layout imbalance
- The estate map and directory now stretch as a balanced two-column layout.
- Long place and resident lists scroll inside the parchment directory panel.
- Mobile layout remains a single-column map followed by the directory.

### NPC dialogue sounded machine-generated
- Rewrote the major characters' local lines into shorter, spoken, first-person replies.
- Added alternate responses for repeated topics where appropriate.
- Added resident-specific suggested questions instead of showing the same generic prompts for everyone.
- Changed interview history to visual-novel style dialogue entries rather than left/right chat bubbles.

### Screen blink during dialogue and menu actions
- Interview messages are appended to the existing dialogue history instead of calling the full-screen renderer.
- Starting/closing a conversation preserves the underlying location scene.
- Prologue choices replace only the dialogue panel.
- Diary, evidence, hint and settings overlays are mounted/removed independently of the underlying scene.
- Toasts update independently and no longer redraw the game screen.

## Important limitation

Dialogue is still authored, locally matched text. This update improves tone and presentation but does not connect a live generative-AI service.
