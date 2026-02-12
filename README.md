# Abacus Kids

A colorful abacus learning app for kids. Phase 1: interactive abacus, themes, customization, optional login, and progress (local or cloud).

## Run locally (web)

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build for production

```bash
npm run build
```

Output is in `dist/`. Deploy `dist/` to Vercel, Netlify, or any static host (see `vercel.json` for SPA routing).

## Run as desktop app (Electron)

```bash
npm run electron:dev
```

Runs the app in an Electron window (loads from the dev server). For a packaged Mac app:

```bash
npm run electron:build
```

## Auth and progress

- **Guest**: Choose “Continue as guest” on the login page. Theme, abacus settings, and sound are saved in `localStorage` on this device only.
- **Signed in**: Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` (see `.env.example`). Sign up / sign in to save progress to the cloud (requires a Supabase project and optional `user_progress` table).

## Phase 1 features

- Interactive abacus (soroban style: upper bead = 5, lower = 1)
- Themes: Ocean, Forest, Sunset
- Customize: number of rods (5/7/9), beads (1+5 or 2+5), sound on/off
- Login / sign up / guest mode
- Progress persisted (localStorage; cloud when signed in if Supabase is configured)
- Same code runs as website or Electron Mac app
