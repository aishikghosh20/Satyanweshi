# v0.3.3 — Faster pacing, Bengali colloquial dialogue and progressive exploration

## Faster investigation pacing
The daily investigation window remains 8:00 AM to 6:00 PM across a maximum of three days, but the cost of individual actions is reduced:
- Travel between main locations: 5 minutes.
- Each NPC question: 3 minutes.
- First-time object examination: 2 minutes.
- Writing a field note: 1 minute.
- Entering a newly unlocked side area: 2 minutes.
- Asking Ajit for a hint: 1 minute.
- Opening an interview and reviewing the diary/evidence: free.

A field note is only committed after the time cost is accepted, preventing a note from unlocking a room when the action cannot be afforded.

## More natural character voices
- Resident speech has more conversational phrasing, hesitation, self-correction and occasional Bengali-English code-switching.
- Character registers remain distinct: Nishanath is measured and educated; Bijoy is young and informal; Mukul is quiet and observant; Brajadas is respectful and plain-spoken; Nepal is formal and exacting; Dr. Das is cultivated; Banalakshmi is guarded; Panugopal primarily communicates through gesture.
- NPC topic matching recognises Bengali-script words with vowel signs and combining marks, transliterated Bengali and English. It also recognises common suffix forms, e.g. সকালের, রুটিনে and অতিথিদের.
- Character-specific pause cues and response delays remain in place.

The dialogue is still locally authored and topic-matched. There is no live LLM connection or recorded accent/voice acting in this build; the Bengali dialect flavour is conveyed through written phrasing and character-specific diction.

## Progressive same-location exploration
- The existing eleven side areas remain gated by both a heard conversation lead and a player-written field note.
- Diary lead matching now keeps Bengali combining marks attached and recognises common word suffixes, so natural Bengali notes can unlock relevant sub-areas.
- Newly opened areas remain inside their parent location rather than creating extra top-level map locations.
- Topic matching for interviews also recognises Bengali-script topic phrases with common suffix forms.

## Compatibility
- Existing local saves remain compatible; this build changes time costs and improves input matching without resetting the investigation.
- No dependencies or API keys are required.
