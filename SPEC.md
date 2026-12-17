# LK Debate Suite — Master Spec (SPEC.md)

## Goal
Build a zero-cost, mobile-first (360px+) Progressive Web App suite for Sri Lankan school and university debaters across English, Sinhala, and Tamil.

## Tech Stack (Locked)
- Framework: Next.js (App Router, TypeScript, Tailwind CSS)
- Hosting: Vercel Hobby ($0)
- Database & Auth: Supabase Free Tier (Postgres + Email Auth)
- Offline Storage: IndexedDB (for timers, local case files, queued ballots)
- Package Policy: Keep dependencies minimal. Do not add paid SDKs or external UI kits unless explicitly requested.

## Three Apps in One Monorepo
1. `/tab` — OpenTab LK (multi-tenant tournament engine: formats, draws, mobile ballots, standings, written feedback)
2. `/hub` — Daily Companion (offline debate timer, bullet-point case builder, tournament calendar, club progress tracker)
3. `/vault` — Lanka Matter Vault (trilingual motion archive, flashcard briefs, offline coach voice notes, local policy primers)

## Shared Core Database Rules
- Multi-tenant by design: all tournaments live in one `tournaments` table isolated by `id` and Row Level Security (RLS), never separate databases.
- Every user gets one persistent profile in `profiles` (`id`, `display_name`, `institution`, `primary_language` in `en | si | ta`, `role` in `debater | adjudicator | organizer`).
- Language fields always support Unicode Sinhala and Tamil strings cleanly.
- Never hardcode secrets. Use `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` (always gitignored).

## Anti-Collapse Engineering Rules
- Build exactly one screen or feature per prompt.
- Never modify existing working database tables without explicit permission.
- Mobile viewport (360px width) is the primary design target; desktop adapts upward.
- Keep UI crisp, high-contrast, and thumb-friendly for Android phones on weak mobile data.