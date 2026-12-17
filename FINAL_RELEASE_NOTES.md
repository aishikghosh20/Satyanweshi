# Satyanweshi — Final MVP Release Notes

**Release:** v1.0.0  
**Date:** 17 December 2026  
**Status:** Final playable MVP for local testing and team demonstration

## Release scope

This release consolidates the five development phases into one runnable project. It contains the opening sequence, the Chiriyakhana case briefing, Golap Colony exploration, schedules and deadline, progressive location access, diary and evidence systems, optional AI conversations, deduction board and case-resolution endings.

## Final quality checks

- [x] Node.js syntax checks across server and browser modules.
- [x] Dialogue-engine automated tests.
- [x] Deduction and ending automated tests.
- [x] HTTP server smoke test for the game shell and browser modules.
- [x] Offline dialogue status and fallback response.
- [x] Server-side code and environment-file access blocked from static routes.
- [x] Asset references and packaged assets checked.
- [x] `.env` is not distributed; `.env.example` is included.
- [x] Local launch instructions and Windows launcher included.
- [x] Save reset control documented in Settings.

## How to launch

1. Extract the release ZIP.
2. Open the project folder in VS Code.
3. Run `npm run dev` in the integrated terminal.
4. Visit `http://localhost:4173`.

For automated verification, run `npm run verify`.

## Important scope statement

“Final” means the final consolidated **MVP release** for the current project scope. It does not mean the whole literary source has been adapted scene by scene, and it does not mean the optional AI service has been live-tested with the user's account. The game can be played in offline fallback mode without an API key.


## Vercel deployment support

The final MVP now includes Vercel-ready static output generation (`npm run build`), `vercel.json`, and serverless handlers in `api/status.js` and `api/dialogue.js`. Local development continues to use `npm run dev`. Configure `GEMINI_API_KEY` in Vercel Project Settings; do not upload `.env`.
