# Neon database and live updates

The app stores its data in Neon (Postgres) and pushes every change to open tabs over SSE.

## Required secret

Add these in Project Settings → Secrets (never commit them):

- `DATABASE_URL` — the pooled Neon connection string (`...-pooler...neon.tech/neondb?sslmode=require`)

Auth stays on Supabase (Lovable Cloud); Neon holds the application data.

## Schema

All tables live in the `visapdf` schema, so other databases on the same Neon project are untouched:

| table | purpose |
| --- | --- |
| `applicant_cases` | one row per applicant case, with status and history |
| `case_documents` | documents attached to a case |
| `country_documents` | the country-wise document library (metadata; files stay in Supabase Storage) |
| `chat_threads`, `chat_messages` | assistant conversations |
| `user_roles` | role per user |
| `change_log` | append-only feed that drives real time |

## Real time

1. Every write calls `logChange()` in `src/lib/neon.server.ts`, appending to `visapdf.change_log`.
2. `GET /api/live` streams new rows as server-sent events (2s poll, heartbeat pings).
3. `useLive()` in `src/hooks/use-live.ts` bumps a version counter; components refetch when it changes.

## Country folders

Drop the country-wise files into `public/docs/<country-slug>/` using the slug from `src/lib/visa-data.ts`
(e.g. `public/docs/australia/`). Importing them creates one `country_documents` row per file, so the
country sheet lists them and every open tab updates without a reload.
