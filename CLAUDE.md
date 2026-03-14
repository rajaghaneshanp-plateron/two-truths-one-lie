# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A "Two Truths, One Lie" game with two modes:
- **Solo** — AI generates statements via Groq API, player guesses the lie
- **Multiplayer** — Players take turns writing statements, others guess truth/lie. Real-time sync via Supabase.

## Commands

- `npm run dev` — Start dev server on port 3000
- `npm run build` — Production build
- `npm run preview` — Preview production build

## Environment

Set these in `.env` (and in Vercel dashboard for production):
- `VITE_GROQ_API_KEY` — Groq API key (solo mode)
- `VITE_SUPABASE_URL` — Supabase project URL (multiplayer)
- `VITE_SUPABASE_ANON_KEY` — Supabase anon key (multiplayer)

## Database Setup

Run `supabase-setup.sql` in the Supabase SQL Editor to create all tables (`rooms`, `players`, `turns`, `guesses`), RLS policies, the `increment_score` RPC function, and enable Realtime.

## Architecture

Single-page React 19 app with hash-based routing (`#/`, `#/solo`, `#/room/XXXX`). Hosted on Vercel.

### Routing

`src/hooks/useHashRouter.js` — Minimal hash router. Supports `?room=XXXX` query params for shareable invite links (auto-converted to hash route on load).

`src/App.jsx` — Router shell that renders `HomeScreen`, `SoloGame`, or `MultiplayerRoom` based on route.

### Solo Mode

Existing flow, fully self-contained:
- `src/hooks/useGameState.js` — State machine: `input` → `loading` → `game` → `reveal` (or `error`)
- `src/api/claude.js` — Groq API calls (Llama 3.3 70B), JSON parsing, retry logic
- `src/components/SoloGame.jsx` — Orchestrates solo phases

### Multiplayer Mode

- `src/lib/supabase.js` — Supabase client singleton
- `src/lib/roomService.js` — All DB operations: create/join rooms, submit statements/guesses, scoring, turn advancement
- `src/hooks/useMultiplayerState.js` — Realtime subscriptions (rooms, players, turns, guesses) + state/actions exposed to components
- `src/components/MultiplayerRoom.jsx` — Orchestrates multiplayer phases based on `room.phase`

**Multiplayer phases:** `lobby` → `writing` → `guessing` → `reveal` → (next turn or `finished`)

**Scoring:** +1 per correct guess, +1 to writer per player fooled.

**Turn rotation:** Round-robin through all players, repeated for N rounds (set by room creator).

### Shared Components

`TopicInput`, `StatementCard`, `ScoreDisplay`, `RevealScreen` — solo mode only. Multiplayer has its own components: `Lobby`, `WriteTurn`, `GuessTurn`, `MultiplayerReveal`, `FinalScoreboard`, `PlayerList`.
