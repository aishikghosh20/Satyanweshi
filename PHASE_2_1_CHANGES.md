# Phase 2.1 — Suspense, Evidence Interaction and Investigation-Led Discovery

This update keeps the same Phase 1/2 project structure and design system while improving the opening and exploration loop.

## 1. Story suspense sequence
- Added a four-beat cinematic story teaser between the Byomkesh introduction and Nishanath's briefing.
- Uses a hand-painted rainy-estate illustration, slow camera drift, animated rain, lantern flicker, drifting paper silhouette, fading text and a stamped chapter title.
- Includes progress, continue and skip controls, keyboard navigation, and reduced-motion support.

## 2. Evidence interaction and icon clarity
- Evidence Satchel entries are now real buttons. Selecting any part of an entry, including its round icon, opens the full field record.
- The detail view can return to the satchel instead of closing the whole panel.
- Scene hotspots now use the plain-language label "Examine" and change to "Recorded" after inspection; they do not reveal the clue title before the player opens them.
- Added an on-screen scene key for Examine / Recorded / Newly opened area.
- Added map-key text explaining visited, available and inaccessible pins.
- Toolbar icons retain visible text labels and accessible descriptions.

## 3. Conversation + field-note unlock system
A conversation may create a lead, but the lead does not unlock anything on its own. The player must:
1. Ask a question that matches a character's knowledge topic.
2. Open Ajit's Diary, either from the location toolbar or directly from the interview.
3. Write an individual field note in their own words.
4. Include at least two relevant details from that conversation.

The game checks the field note against the lead that was heard. A matching note records the insight, reveals additional examination hotspots in the current location, and unlocks the connected side area. The check is performed per note, not by combining unrelated notes.

## 4. Newly revealed objects and sub-areas
- Added six gated examination targets across the bungalow, nursery, animal shed, laboratory and Dr. Das’s quarters. They do not appear until the related conversation lead has been written into the diary.


- Main Bungalow → Veranda Store Room (repeated motor-part incidents)
- Main Bungalow → Record Cupboard (Sunayana identity suspicion)
- Rose Nursery → Propagation House (colony routine)
- Animal Shed → Rear Enclosure (Panugopal's attempted warning)
- Nepal Gupta's Laboratory → Specimen Cabinet (laboratory records)
- Dr. Das's Quarters → Music Alcove (sitar enquiry)
- Tailoring Room unlocks after the player has heard and recorded the Sunayana lead.

Sub-areas are not added to the main map as obvious markers. They appear inside their parent location only after the relevant conversation and field note are complete.

## 5. Save compatibility
- Added `heardLeads`, `recordedLeads`, and `playerNotes` to local save data.
- Includes a migration fallback for existing Phase 2 saves.
- Reset Progress now clears both the current save key and the legacy save key.

## Run
No new dependencies. Use `npm run dev` as before.
