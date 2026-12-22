# PulseBoard — Mobile-First Community Micro-Help & Update Board

Built for the **Plus Mobile Hackathon** on Devpost.

PulseBoard replaces cluttered group chats and overwhelming mobile feeds with structured, thumb-friendly cards for local communities, campuses, and neighborhoods.

## Key Features
- **Instant Guest Access:** No sign-up wall—anyone (and judges) can jump straight in and test every feature.
- **Uncluttered Structured Cards:** Categorized into `Need Help`, `Offering`, and `Update`, with clear `Open` / `Resolved` status tracking.
- **One-Tap Help & Replies:** Fast responses without digging through noisy chat threads.
- **Inclusive Accessibility:** Built-in **Large Text (`Aa+`)** and **High Contrast (`HC`)** toggles plus **Voice-to-Text** posting via the browser Web Speech API.
- **Realtime Database Ready:** Powered by Supabase (Postgres + Realtime) with automatic local demo fallback when environment variables are not configured.

## Project Structure
```text
├── public/manifest.json       # Mobile-first PWA manifest
├── supabase/schema.sql        # Postgres tables & RLS policies
└── src/
    ├── app/                   # Next.js App Router pages & styles
    ├── components/            # Modular mobile-first UI components
    ├── lib/                   # Supabase client & demo seed data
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
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` (and Vercel project settings).

## License
MIT License — see [LICENSE](./LICENSE).
