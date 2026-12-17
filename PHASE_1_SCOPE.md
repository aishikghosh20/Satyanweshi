# Phase 1 Scope — Opening Experience

## Goal
Establish the game's visual identity and opening flow before adding the explorable colony.

## Player path
1. Open the title screen.
2. Choose Start Investigation.
3. View the four-part introduction to Calcutta, Byomkesh, the Satyanweshi philosophy and Ajit.
4. Enter the Chiriyakhana prologue.
5. Meet Nishanath Sen and hear why he has approached Byomkesh.
6. Ask optional questions about the threats, Golap Colony and the suspected identity of Sunayana.
7. Accept the case and reach the Phase 2 hand-off screen.

## Locked design system
- Canvas: 16:9 cinematic presentation on desktop, responsive stacked presentation on mobile.
- Palette: paper `#EAD9B7`, maroon `#74302F`, ochre `#BD9557`, indigo `#2B3E43`, ink `#241D19`, botanical green `#59694D`.
- Fonts: Cormorant Garamond for titles and literary UI; Hind Siliguri for body and Bengali text. System fallbacks remain available offline.
- Illustration: Bengali storybook-inspired watercolor and ink, aged-paper grain, warm interior light, muted indigo shadows.
- UI language: parchment panels, restrained ornaments, thin borders, no glossy gradients or modern neon accents.

## Out of scope for Phase 1
- Interactive Golap Colony map.
- Room-to-room arrow navigation.
- NPC free-text AI conversations.
- Dynamic NPC location and availability.
- Evidence inspection and clue combinations.
- Final accusation and endings.

## Acceptance checklist
- [x] Main menu loads locally.
- [x] Start button opens introduction.
- [x] Introduction supports next, previous and skip.
- [x] Introduction leads to the Chiriyakhana prologue.
- [x] Prologue presents Nishanath's initial case briefing.
- [x] Optional questions display grounded responses.
- [x] Important answers are recorded in Ajit's diary.
- [x] Settings modal works.
- [x] Progress persists in localStorage.
- [x] Phase 2 hand-off screen is present.
