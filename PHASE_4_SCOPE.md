# Phase 4 — Satyanweshi Conversation Engine (v0.4.0)

Phase 4 replaces the purely local topic-matched NPC reply path with an optional, server-side Gemini conversation service. The game remains playable with the built-in authored dialogue when no API key is configured or when the service fails.

## What is implemented

- A local Node API route at `POST /api/dialogue` for character dialogue.
- A local status route at `GET /api/status` so the interface can show whether AI dialogue is configured.
- Optional Gemini Interactions API integration using `gemini-3.8-flash` by default; the model is configurable with `GEMINI_MODEL`.
- The API key is read only by the Node server from `.env` / environment variables. It is never returned to the browser or written into frontend assets.
- Stateless model requests (`store: false`) with a compact recent conversation transcript supplied by the game. The server does not ask Gemini to retain a long-running conversation state.
- Character-specific voice, manner, knowledge and guarded-revelation profiles for Nishanath, Bijoy, Mukul, Panugopal, Brajadas, Nepal Gupta, Dr. Das and Banalakshmi.
- Natural English, Bengali-script and transliterated-Bengali input support through prompt guidance. The model is asked to mirror the player's dominant language and use understated character-specific Bengali-English speech rather than caricatured phonetic dialect.
- Structured JSON response with spoken reply, optional stage direction and a constrained emotion label.
- Per-character conversation history saved locally and restored when the player returns to that resident.
- A visible AI/offline status in interviews and Settings.
- Built-in authored dialogue remains as the offline fallback when no key is present, the API is unavailable, quota is exceeded or a response cannot be parsed.
- API input size limits, request timeout, server-side error handling and static-file protection for `.env`, server implementation and hidden files.
- Built-in unit tests for knowledge boundaries, response parsing, history limits and the Gemini request contract.

## Story-safety boundaries

- The model is a dialogue performer, not the game controller.
- It may not unlock places, discover clues, set flags, alter character schedules, validate deductions or choose endings.
- The frontend continues to determine `heardLeads` using the existing case-topic matcher; diary field-note validation remains in the game code.
- The backend supplies only the current character's allowed opening-case knowledge plus explicitly recorded conditional details.
- Unverified claims must remain unverified. A suspicion must not become a fact.
- The model is instructed not to invent evidence, alibis, times, witnesses, relationships, motives or future plot revelations.
- AI replies are stored as dialogue text in the local save. The key itself is not stored in localStorage.

## Enable live AI dialogue

1. Create a Gemini API key in Google AI Studio.
2. Copy `.env.example` to `.env` in the project root.
3. Set `GEMINI_API_KEY=your_key_here`.
4. Optionally change `GEMINI_MODEL`; the default is `gemini-3.8-flash`.
5. Stop and restart the server with `npm run dev`.
6. Open Settings or a resident interview. The interface should show `AI dialogue · gemini-3.8-flash`.

Never commit `.env` or share it with the frontend. `.gitignore` excludes it. If the key is missing, the game uses its built-in dialogue and all other gameplay features still work.

## Run and test

Requirements: Node.js 18 or newer. No npm packages are required.

```bash
npm run dev
```

Open <http://localhost:4173>.

Run the dialogue-engine tests in a second terminal:

```bash
npm test
```

## Known limitations

- Live AI dialogue requires the player's own Gemini API key, network access and an API quota. The project does not include or provide an API key.
- This integration uses text dialogue; it does not create recorded voices or spoken dialect audio.
- Bengali dialect is represented through writing style, vocabulary and rhythm, not phonetic caricature or speech synthesis.
- The case knowledge supplied to the model covers the currently implemented opening investigation. Later chapters must add their facts and revelation gates before those facts can be discussed.
- An LLM can still make mistakes despite strict instructions. Keep the game engine authoritative and play-test important conversations. The current build does not accept AI-generated clue IDs or game-state changes.
- The current local fallback remains a finite topic-matched dialogue library.
