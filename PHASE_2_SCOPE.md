# Phase 2 — Golap Colony Exploration

## Goal
Continue directly from the Phase 1 hand-off and make Golap Colony a navigable game world. The existing title screen, introduction, Nishanath briefing, style system and local diary remain in place.

## Included
- Arrival interstitial after the player accepts Nishanath Sen’s request.
- Illustrated estate map with selectable location markers and a field directory.
- Location scenes with left/right navigation between connected places.
- Separate illustrated backgrounds for the bungalow, rose nursery, animal shed and laboratory; existing study artwork is reused for Dr. Das’s quarters.
- Character presence by location: Nishanath at the bungalow; Bijoy and Mukul at the nursery; Panugopal and Brajadas at the animal shed; Nepal Gupta at the laboratory; Dr. Das in his quarters.
- A locked tailoring room placeholder to be opened by later story progression.
- Clickable object hotspots, inspection panels and local observation recording.
- Basic character interviews with typed questions, topic-aware local scripted responses and suggested prompts.
- Evidence Satchel, hints, and keyboard arrow navigation.
- Visited locations, discovered observations, interviews and notes saved using the existing browser save.

## Interaction flow
1. Phase 1 ends after accepting the case.
2. Select “Travel to Golap Colony”.
3. Read the arrival interstitial and open the estate map.
4. Select a location using the map marker or field directory.
5. Inspect objects, talk to the characters present, or move to connected locations with the side arrows.
6. Open the map, diary, evidence satchel or contextual hint at any time.

## Dialogue implementation status
The interview interface accepts free-text questions. Phase 2 uses a local topic-matching response table so it is playable offline and does not require an API key. It is **not** an LLM integration. The response table is character-specific and bounded by the facts currently established in the case data. A later phase should replace the response function with an LLM-backed dialogue service while keeping clue discovery and story progression deterministic in the game controller.

## Deliberate limits
- The current map and resident placements are an initial-visit layout, not a complete timeline simulation.
- The tailoring room is visible but locked until a later story milestone.
- Some residents use typographic avatar seals until dedicated character sprite assets are produced.
- Object inspections record observations; full deduction rules and branching endings are not implemented yet.
- The estate map is a stylised gameplay map, not a surveyed floor plan.

## Run
Node.js 18+; no npm packages are required. Run `npm run dev` and open `http://localhost:4173`.
