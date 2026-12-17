# v0.3.2 — Faster pacing, more natural voices, progressive locations

## Pacing update
- Travel between main locations: 10 minutes (was 20).
- Each question: 5 minutes (was 15).
- First-time object examination: 3 minutes (was 10).
- Field note: 2 minutes (was 10).
- Entering a side place: 4 minutes (was 15).
- Ajit hint: 1 minute (was 5).
- Opening an interview no longer consumes investigation time.

The 8 AM–6 PM daily window and three-day maximum remain unchanged, but the player can now make more meaningful stops before the day ends.

## Dialogue update
- Rewrote resident dialogue with distinct rhythms and Bengali-English code-switching.
- Voice profiles distinguish Nishanath's educated, measured Calcutta speech; Bijoy's younger colloquial voice; Mukul's soft and observant delivery; Brajadas's respectful rural inflection; Nepal's formal register; Dr. Das's polished cultivated phrasing; Banalakshmi's guarded short replies; and Panugopal's gesture-led communication.
- NPC responses now pause briefly before appearing. The pause is character-specific and shows a restrained in-character thinking line with animated dots.
- Question parsing and field-note matching now support Bengali Unicode text as well as English/transliterated wording.

The current dialogue is still curated, locally authored content—not a live LLM connection. The pause and voice differences are authored presentation and script behaviour.

## Progressive same-location exploration
New hidden rooms/corners open only when the player has both heard a related lead and recorded a field note that matches it:
- Main Bungalow → Back Veranda (`nishanath-routine`).
- Rose Nursery → Potting Shed (`nursery-supplies`).
- Animal Shed → Feed Room (`animal-warning`).
- Nepal Gupta's Laboratory → Working Desk (`lab-notation`).
- Dr. Das's Quarters → Medicine Cupboard (`medical-practice`).

Previously available gated spaces are retained. These are game-adaptation exploration spaces, not claims about exact rooms in the original story.

## Compatibility
- Existing `satyanweshi-phase3-save-v4` saves remain compatible; the new leads are added to the existing arrays when earned.
- No dependencies or API keys are required.
