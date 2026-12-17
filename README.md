# SATYANWESHI — The Chiriyakhana Case

**Final playable MVP · v1.0.0**

A browser-based, hand-illustrated Bengali detective visual novel inspired by Sharadindu Bandyopadhyay's *Chiriyakhana*. The player investigates Golap Colony as Byomkesh Bakshi: exploring locations, questioning residents, recording field notes, collecting evidence, connecting deductions and making a final accusation.

This is the consolidated final MVP build for local play and team demonstration. It is not a scene-by-scene adaptation of every chapter in the novella; the investigation and deduction paths are a deliberately scoped game adaptation.

## What is in this release

### Story and presentation
- Illustrated title screen and Byomkesh introduction.
- Suspense-led transition into Nishanath Sen's case briefing.
- One continuous case: *Chiriyakhana* — no multiple-case archive.
- Hand-drawn Bengali storybook art direction with watercolor textures and ink outlines.
- Consistent palette: aged cream, sepia, maroon, terracotta, muted indigo, botanical green and ochre.
- Display type: Cormorant Garamond. Reading and Bengali type: Hind Siliguri, with system fallbacks.

### Exploration
- Illustrated Golap Colony estate map.
- Clickable locations and connected viewpoints.
- Room-to-room navigation, object examination and progressive side-area unlocks.
- Individual portraits for the colony residents.
- Character schedules that change with the in-game day and time.

### Investigation
- Three-day investigation, with each day ending at 6:00 PM.
- Faster investigation pacing for travel, interviews, examination, hints and field notes.
- Ajit's Diary for statements, observations and player-written field notes.
- Evidence Satchel for inspected objects and observations.
- Field-note-gated leads and additional areas.
- A deterministic deduction board and final accusation covering culprit, accomplice and motive.
- Good, neutral, bad-accusation and bad-deadline resolutions.

### Conversations
- Optional Gemini-powered resident conversations through a local Node server.
- Character-specific knowledge, voice, manners and guarded revelations.
- English, Bengali-script and transliterated-Bengali input guidance.
- Recent conversation memory and a built-in authored fallback when AI is not configured or unavailable.
- The game controller—not the language model—owns evidence, unlocks, character schedules, deductions and endings.

## Run locally in VS Code

**Requirements:** Node.js 18 or newer. No package installation is required; the project uses Node built-ins.

1. Extract the ZIP.
2. Open the `Satyanweshi_Chiriyakhana_Game` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

   ```bash
   npm run dev
   ```

5. Open <http://localhost:4173> in a browser.

On Windows, you can double-click `start.bat`. Stop the server with `Ctrl+C`.

## Deploy to Vercel

This project is prepared for Vercel as a static frontend plus two Node.js Functions. The local `server.js` is used only for local development; Vercel serves the browser files from `public/` and runs the dialogue endpoints from `api/`.

### Deploy using the Vercel dashboard

1. Push this project folder to a GitHub repository (do not upload `.env`).
2. In Vercel, select **Add New → Project** and import the repository.
3. Set **Root Directory** to `Satyanweshi_Chiriyakhana_Game` if the project is inside a larger repository; otherwise use `./`.
4. Set **Framework Preset** to **Other**.
5. Use these build settings:

   | Setting | Value |
   |---|---|
   | Build Command | `npm run build` |
   | Output Directory | `public` |
   | Install Command | Leave the default (there are no third-party npm dependencies) |

6. Under **Environment Variables**, add `GEMINI_API_KEY` with your Google AI Studio key. Add `GEMINI_MODEL` only if you want to override the default model. Select Production and Preview as needed.
7. Deploy. After deployment, open `/api/status` on your deployed domain. It should return JSON with `enabled: true` when the key is configured, or `enabled: false` when the offline fallback is active.

### Deploy using the Vercel CLI

Run these commands from the folder containing this `package.json`:

```bash
npm run build
npx vercel
npx vercel --prod
```

When prompted, select the **Other** framework preset if asked. Configure `GEMINI_API_KEY` in the Vercel project settings, or add it with `npx vercel env add GEMINI_API_KEY` and redeploy.

The repository includes `vercel.json`, Vercel Function handlers in `api/`, and a build script that copies only the browser app and assets into `public/`. Vercel's Node.js Functions are discovered from the root `api/` directory; the serverless handlers do not start a persistent HTTP listener. See `VERCEL_DEPLOYMENT.md`, [Vercel Functions](https://vercel.com/docs/functions) and [vercel.json project configuration](https://vercel.com/docs/project-configuration/vercel-json).

## Optional: enable live AI dialogue

The game is fully navigable without an API key and uses its built-in story dialogue in offline mode. To enable live conversations:

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Copy `.env.example` to `.env` in the project root.
3. Add your key:

   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_MODEL=gemini-3.8-flash
   PORT=4173
   ```

4. Save `.env` and restart `npm run dev`.
5. Check Settings or the interview header for the dialogue-service status.

The key is read by the local Node server and is not included in browser JavaScript. Keep `.env` private and do not commit it. API usage may incur cost or be subject to quotas. The configured default model is listed by Google's Interactions API documentation as a supported model. See [Interactions API model reference](https://docs.cloud.google.com/gemini-enterprise-agent-platform/reference/models/interactions-api) and [Gemini 3.8 Flash model page](https://docs.cloud.google.com/gemini/platform/models/gemini/3-8-flash).

## Tests and verification

Run the full local test suite (including Vercel function handler tests):

```bash
npm test
```

Run syntax checks and the test suite together:

```bash
npm run verify
```

Tests cover deduction prerequisites, evidence/lead relationships, final-ending classification, dialogue prompt boundaries, character knowledge restrictions, structured model output, server routes, offline fallback, and protection of server and environment files. Live Gemini responses are not tested unless you configure your own API key.

## Controls and play tips

- Click location markers or the location directory to travel.
- Use the left/right arrows or keyboard arrow keys to move between connected viewpoints.
- Select a person to begin or resume an interview.
- Type questions in English, বাংলা or transliterated Bengali.
- Use **Examine** hotspots to inspect objects.
- Open **Diary** to record what you believe a conversation or observation means. Some sub-areas require a relevant recorded field note.
- Open **Evidence** to review discoveries, then use **Deduction** to test evidence relationships.
- Use **Map**, **Diary**, **Evidence** and **Hints** to manage the investigation.
- The case progress is saved in the browser. Use **Settings → Reset** for a fresh run. This clears local progress in that browser.

## Project structure

```text
Satyanweshi_Chiriyakhana_Game/
├── assets/                    # Backgrounds, map and character portraits
├── server/
│   └── dialogue-engine.js     # Gemini prompt, character knowledge and output parser
├── src/
│   ├── main.js                # Screens, save state, clock, UI and game flow
│   ├── story.js               # Opening story and client briefing
│   ├── world.js               # Locations, residents, leads, clues and fallback dialogue
│   ├── cast.js                # Portraits and character schedules
│   ├── icons.js               # Consistent inline SVG icon set
│   ├── deduction.js           # Deterministic evidence and ending rules
│   └── styles.css             # Shared visual design system
├── test/                      # Dialogue, deduction and server tests
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── server.js
└── start.bat
```

## Known limitations

- The story is a focused MVP adaptation, not a fully playable, chapter-by-chapter version of the complete novella.
- Live AI dialogue needs an internet connection, a valid Gemini API key and available quota. The built-in dialogue fallback remains available.
- AI dialogue is text-only; voice acting and speech synthesis are not bundled.
- Character schedules, knowledge boundaries, clues, progressive room unlocks and endings are authored game rules. They are not generated dynamically by AI.
- The deduction board uses a small set of authored reasoning links. It is not a free-form logic solver.
- Google Fonts load online when available; system fallbacks are used offline.

## Design notes

See `ART_STYLE_GUIDE.md`, `INTRO_ANIMATION_PROMPT.md` and the `PHASE_*` notes for the game's visual rules and implementation history. The consolidated release checklist is in `FINAL_RELEASE_NOTES.md`.
