# PulseBoard — Mobile-First Community Micro-Help & Update Board

Built for the **Plus Mobile Hackathon** on Devpost.

**Live Demo:** https://pulseboard-drml.netlify.app

PulseBoard replaces cluttered group chats and overwhelming mobile feeds with structured, thumb-friendly cards for local communities, campuses, and neighborhoods.

## Key Features
- **Instant Guest Access:** No sign-up wall—anyone (and judges) can jump straight in, customize their display name, and persist preferences locally.
- **Uncluttered Structured Cards:** Categorized into `Need Help`, `Offering`, and `Update`, with clear `Open` / `Resolved` status tracking.
- **Community Circles & Invite Links:** Switch between `#Campus`, `#Neighborhood`, `#Tech Event`, create custom rooms (`+ Room`), and copy 1-tap circle invite links.
- **Search, Open-Only Filter & Reactions:** Fast keyword/area search, `Open Only` toggle, `Helpful` reactions, and shareable card deep links (`?circle=...&post=...`).
- **1-Tap Quick Post & Voice Input:** Use 1-tap templates or browser **Voice-to-Text** (`en-US` / `bn-BD`) to publish cards in seconds.
- **Bilingual & Inclusive Accessibility:** Switch seamlessly between **English (`EN`)** and **Bengali (`বাং`)**, plus **Large Text (`Aa+`)** and **High Contrast (`HC`)** modes.
- **Realtime Database Ready:** Powered by Supabase (Postgres + Realtime) with automatic local demo fallback when environment variables are not configured.

## Project Structure
```text
├── public/manifest.json       # Mobile-first PWA manifest
├── supabase/schema.sql        # Postgres tables, grants, RLS policies & seed data
└── src/
    ├── app/                   # Next.js App Router pages & styles
    ├── components/            # Modular mobile-first UI components
    ├── lib/                   # Supabase client, i18n dictionary & demo seed data
    └── types/                 # Shared TypeScript interfaces
```

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables (optional for local demo mode, required for Supabase):
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser (best experienced in mobile view or on a phone).

## Supabase Setup
1. Create a free project at [supabase.com](https://supabase.com).
2. Run the SQL in `supabase/schema.sql` inside the Supabase SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) to `.env.local` and your hosting environment variables (Netlify / Vercel).

## License
MIT License — see [LICENSE](./LICENSE).
