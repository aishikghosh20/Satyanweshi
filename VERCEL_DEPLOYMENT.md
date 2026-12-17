# Deploy Satyanweshi to Vercel

This project uses a static frontend plus two Vercel Node.js Functions. Do not deploy the local `server.js` as a persistent server. Vercel uses the handlers in `api/` instead.

## Before importing into Vercel

1. Extract this project folder.
2. Push the contents of `Satyanweshi_Chiriyakhana_Game` to the root of a GitHub repository, or deploy from this folder with the Vercel CLI.
3. Do not upload `.env`; it is private and ignored.

## Dashboard settings

In Vercel, import the GitHub repository and configure:

| Setting | Value |
|---|---|
| Framework Preset | Other |
| Root Directory | `./` when this folder is the repository root |
| Build Command | `npm run build` |
| Output Directory | `public` |
| Install Command | Default / `npm install` |
| Node.js Version | 22.x |

The build script copies `index.html`, `src/` and `assets/` to `public/`. Vercel serves that folder as the static site. The two root-level functions are deployed separately:

- `GET /api/status`
- `POST /api/dialogue`

## Enable Gemini dialogue

In Vercel Project → Settings → Environment Variables, add:

- `GEMINI_API_KEY` = your Google AI Studio API key
- `GEMINI_MODEL` = `gemini-3.8-flash` (optional; this is the default in the project)

Choose the environments (Production, Preview, Development) where the variables should apply, save, and redeploy. Do not place the key in frontend code or in a committed `.env` file.

After deployment, open `https://YOUR-DOMAIN/api/status`. With a valid configured key, the JSON response should contain `"enabled": true`. Without a key, it reports the offline story fallback; the game itself still loads.

## CLI deployment

From this directory:

```bash
npx vercel
npx vercel --prod
```

Follow the prompts and select **Other** as the framework preset if asked. Add the environment variable in the Vercel dashboard, then redeploy.

## If Vercel still fails

- **404 on `/`**: confirm the Build Command is `npm run build` and Output Directory is exactly `public`.
- **404 on `/api/status`**: confirm the repository root contains the `api/` directory and Root Directory points to this project.
- **Build cannot find `public`**: check the build log for `Vercel static output created in ./public`; do not manually set the output folder to `assets` or `src`.
- **AI says offline**: set `GEMINI_API_KEY` in Vercel Environment Variables and redeploy. The local `.env` file is not uploaded to Vercel.
- **AI function times out**: inspect Function Logs and check Gemini API quota/key validity. Offline dialogue is still available if the provider is unavailable.

## Local development is unchanged

```bash
npm run dev
```

The local Node server still handles `/api/status` and `/api/dialogue`. To run syntax and unit checks:

```bash
npm run verify
```
