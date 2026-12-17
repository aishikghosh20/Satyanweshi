# Satyanweshi — The Chiriyakhana Case

A browser-based, hand-illustrated Bengali detective visual novel starring Byomkesh Bakshi. The game is being developed in phases around one continuous story: *Chiriyakhana*.

## Phase 2.1: Suspense and Investigation-Led Discovery

Phase 2 continues from the Phase 1 case-acceptance screen and adds the first navigable investigation area.

### What is playable
- Illustrated title menu and Byomkesh/Ajit introduction.
- Nishanath Sen’s opening case briefing and optional questions.
- Arrival interstitial for Golap Colony.
- Interactive illustrated estate map with location markers and a field directory.
- Bungalow, rose nursery, animal shed, Nepal Gupta’s laboratory and Dr. Das’s quarters.
- Directional navigation between connected locations.
- Character presence at different locations.
- Object hotspots labelled “Examine” and inspection records.
- Evidence Satchel entries are clickable; selecting an item opens its full field record.
- Character interview overlay with free-text questions and character-specific local responses.
- Conversation leads require a player-written field note before new areas unlock.
- Six discoverable sub-areas appear inside their parent locations after matching conversations and notes.
- Ajit’s Diary, Evidence Satchel, map-key explanations and contextual hints.
- Suspenseful animated story teaser with rain, camera drift, lantern flicker and reduced-motion support.
- Local save using browser `localStorage`, with migration from the earlier Phase 2 save.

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
│   ├── title-screen.png
│   ├── estate-map.png / estate-map.webp
│   ├── location-*.webp
│   ├── study-background.png
│   ├── prologue-scene.png
│   └── portraits and evidence artwork
├── src/
│   ├── main.js          # screen flow and interactions
│   ├── story.js         # opening story and client briefing
│   ├── world.js         # locations, characters, objects and hints
│   └── styles.css       # shared visual design system
├── PHASE_1_SCOPE.md
├── PHASE_2_SCOPE.md
├── PHASE_2_1_CHANGES.md
├── ART_STYLE_GUIDE.md
├── INTRO_ANIMATION_PROMPT.md
├── index.html
├── package.json
├── server.js
└── start.bat
```

## Current limitations
- NPC responses are local topic-matched scripts, not AI-generated yet. This allows the phase to run without an API key.
- Character presence is location-specific in this phase; story-time movement and timed availability will be added with later progression logic.
- The tailoring room and several side areas unlock only after the player has both heard a relevant lead and written it into the diary.
- Hotspot inspection, notes and collected observations are implemented; the full clue-pairing deduction board and multiple endings remain future phases.
- No voice acting, soundtrack or separately generated intro video is bundled.

See `PHASE_1_SCOPE.md`, `PHASE_2_SCOPE.md`, `PHASE_2_1_CHANGES.md`, `ART_STYLE_GUIDE.md` and `INTRO_ANIMATION_PROMPT.md` for the current design decisions.
