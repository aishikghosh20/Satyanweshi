# Phase 5 — Evidence Deduction & Case Resolution (v0.5.0)

## Purpose
Complete the detective gameplay loop with a deterministic reasoning system. The player must connect what they personally observed, what residents said, and which leads they recorded. The LLM may help phrase dialogue, but it never validates a deduction or chooses an ending.

## Deduction links

1. **A name and a face** — the old colony envelope and publicity photograph, gated by the recorded Sunayana / hidden-identity lead.
2. **The music is not an alibi** — the sitar and marked music page, gated by the recorded sitar enquiry, Brajadas's witness lead, and the statement that he heard music but did not see the player.
3. **A warning and access to the cabinet** — tracks behind the animal shed and the rewritten medicine labels, gated by Panugopal's warning and Dr. Das's medical-practice lead. This is deliberately framed as a line of inquiry, not proof by itself.
4. **The envelope that was disturbed** — the returned envelope and publicity photograph, gated by the recorded identity lead and completion of the staged photograph test.

## Photograph test

After the identity and sitar lines have been established, the player may prepare the photograph test before the final day. The envelopes are returned after the next morning begins. The disturbed seal becomes a discoverable evidence item in Dr. Das's quarters. This compresses the original novella's final test into the game's three-day structure.

## Final accusation

The player must select:
- Principal culprit
- Accomplice
- Central motive

The evaluator returns one of four internal outcomes:
- `good`: correct Dr. Das / Banalakshmi / concealment of criminal past, with all four deductions established.
- `neutral`: correct principal culprit and at least two deductions, but an incomplete accomplice, motive or proof chain.
- `bad-accusation`: incorrect culprit or insufficient support.
- `bad-deadline`: existing deadline ending when Day 3 ends at 6 PM.

## Persistence and safety

- Deduction links and final accusation are saved in localStorage.
- Phase 4 saves migrate to the Phase 5 save key.
- Evidence-pair evaluation checks known clue IDs, required leads, witness statement flags and required story flags.
- Evaluators are pure deterministic functions and do not mutate save state.
- AI output cannot add evidence, complete a deduction or alter the ending.

## Scope note

This phase is a playable deduction / resolution vertical slice, not a complete scene-by-scene adaptation of the novella. The core culprit, accomplice and hidden-identity reveal follow the original Sharadindu Bandyopadhyay story. The four-link evidence board, three-day deadline and next-morning photograph-test timing are game adaptations.
