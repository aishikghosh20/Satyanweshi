# Satyanweshi — The Chiriyakhana Case

A browser-based, hand-illustrated Bengali detective visual novel starring Byomkesh Bakshi. The game is being developed in phases around one continuous story: *Chiriyakhana*.

## Phase 3.1: Interaction and presentation fixes

The latest build addresses the first play-test issues: the Main Gate is no longer pre-marked as visited, the map directory is constrained to the map viewport, NPC conversations use character-specific and more natural dialogue, and opening or advancing dialogue no longer rebuilds the entire scene. Existing v0.3.0 saves are migrated automatically to the corrected save format.

## Phase 3: Character Models and Daily Investigation Clock

Phase 3 extends the existing single-story investigation with illustrated resident models, daily schedules and a timed investigation window.

### What is playable
- Individual illustrated models for all major Golap Colony residents.
- A three-day investigation clock: 8:00 AM to 6:00 PM each day.
- Day-specific resident schedules; characters move as in-game time advances.
- A live resident directory on the estate map showing where each character is now.
- Action time costs: travel (20m), enter a side area (15m), begin interview (5m), each question (15m), first-time examine (10m), write a field note (10m), hint (5m).
- A dusk transition after Day 1 and Day 2; reaching 6:00 PM on Day 3 triggers the deadline bad ending.
- Clearer inline SVG icons with visible labels and accessible names.
- Illustrated title menu and Byomkesh/Ajit introduction.
- Nishanath Sen’s opening case briefing and optional questions.
- Arrival interstitial for Golap Colony.
- Interactive illustrated estate map with location markers and a field directory.
- Bungalow, rose nursery, animal shed, Nepal Gupta’s laboratory and Dr. Das’s quarters.
- Directional navigation between connected locations.
- Character presence at different locations, recalculated from the current in-game day and time.
- Object hotspots labelled “Examine” and inspection records.
- Evidence Satchel entries are clickable; selecting an item opens its full field record.
- Character interview overlay with free-text questions, character-specific conversational responses and tailored question suggestions.
- NPC dialogue is presented as visual-novel narration rather than alternating chat bubbles; new lines append without rebuilding the location scene.
- Opening/closing diary, evidence, hint and settings panels preserves the underlying location view.
- The Main Gate begins as available but unvisited; it is marked visited only after the player enters it. Legacy save data is corrected automatically.
- The first location selected after arriving at the colony is not charged as an inter-location journey; subsequent travel is charged normally.
- The estate directory and resident schedule now scroll within a balanced panel to avoid leaving a large empty area beneath the map.
- Conversation leads require a player-written field note before new areas unlock.
- Six discoverable sub-areas appear inside their parent locations after matching conversations and notes.
- Ajit’s Diary, Evidence Satchel, map-key explanations and contextual hints.
- Suspenseful animated story teaser with rain, camera drift, lantern flicker and reduced-motion support.
- Local save using browser `localStorage`, with migration from the earlier Phase 2 and v0.3.0 saves.

### Run locally in VS Code

**Requirements:** Node.js 18 or newer. No `npm install` is needed.

1. Extract the ZIP.
2. Open the `Satyanweshi_Chiriyakhana_Game` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

   ```bash
   npm run dev
   ```

5. Open <http://localhost:4173>.

On Windows, double-click `start.bat`. Stop the server with `Ctrl+C`.

## Controls
- Click map markers or the location directory to enter a place.
- Use the left/right arrows or keyboard arrow keys to move between connected locations.
- Click the “Examine” markers to inspect objects; recorded observations can be reopened from Evidence.
- Click a character card to begin an interview.
- Use Map, Diary, Evidence and Hint in the top bar.

## Visual system (kept consistent across phases)
- **Art:** hand-drawn Bengali storybook illustration, ink outlines and watercolor textures.
- **Palette:** aged cream, sepia, maroon, terracotta, muted indigo, botanical green and ochre.
- **Display font:** Cormorant Garamond.
- **Reading/Bengali font:** Hind Siliguri, with local serif fallbacks.
- **UI language:** parchment panels, thin ink borders, small floral/ornamental details and restrained motion.

Web fonts load from Google Fonts when an internet connection is available. The game remains usable with system fallback fonts offline.

## Project structure

```text
Satyanweshi_Chiriyakhana_Game/
├── assets/
│   ├── characters/        # Individual resident portrait models
│   ├── title-screen.png
│   ├── estate-map.png / estate-map.webp
│   ├── location-*.webp
│   ├── study-background.png
│   ├── prologue-scene.png
│   └── portraits and evidence artwork
├── src/
│   ├── main.js          # screen flow, action time costs and game clock
│   ├── story.js         # opening story and client briefing
│   ├── world.js         # locations, NPC dialogue, objects and hints
│   ├── cast.js          # individual portraits and resident day schedules
│   ├── icons.js         # consistent inline SVG icon set
│   └── styles.css       # shared visual design system
├── PHASE_1_SCOPE.md
├── PHASE_2_SCOPE.md
├── PHASE_2_1_CHANGES.md
├── PHASE_3_SCOPE.md
├── ART_STYLE_GUIDE.md
├── INTRO_ANIMATION_PROMPT.md
├── index.html
├── package.json
├── server.js
└── start.bat
```

## Current limitations
- Resident routines and the three-day deadline are game systems designed for this adaptation; exact hour-by-hour schedules are not sourced story facts.
- The day-three deadline ending is implemented; the full good/neutral deduction endings are still a later phase.
- NPC responses are local topic-matched scripts, not AI-generated yet. This allows the phase to run without an API key.
- Resident schedules currently repeat a small set of day-specific routines; later story chapters can introduce one-off schedule changes and scripted absences.
- The tailoring room and several side areas unlock only after the player has both heard a relevant lead and written it into the diary.
- Hotspot inspection, notes and collected observations are implemented; the full clue-pairing board and good/neutral resolution endings remain future phases. The deadline bad ending is implemented.
- No voice acting, soundtrack or separately generated intro video is bundled.

See `PHASE_1_SCOPE.md`, `PHASE_2_SCOPE.md`, `PHASE_2_1_CHANGES.md`, `PHASE_3_SCOPE.md`, `ART_STYLE_GUIDE.md` and `INTRO_ANIMATION_PROMPT.md` for the current design decisions.
