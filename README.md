# Nomichi Trip Desk

Internal trip management tool for Nomichi. Public enquiry page + admin CRM.

## Stack

- Next.js 14 App Router (TypeScript strict)
- Supabase (Postgres + Auth)
- Tailwind CSS
- Vercel deploy
- Claude API (AI drafts)

## Setup

### 1. Supabase

1. Create a Supabase project at supabase.com
2. Run `supabase/schema.sql` in the SQL editor
3. Create an admin user: Authentication > Users > Add user

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in:

```
NEXT_PUBLIC_SUPABASE_URL=        # Project URL from Supabase settings
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Anon key from Supabase settings > API
SUPABASE_SERVICE_ROLE_KEY=       # Service role key (never expose to client)
ANTHROPIC_API_KEY=               # From console.anthropic.com
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Structure

```
src/
  app/
    page.tsx                  # Public enquiry page
    admin/
      layout.tsx              # Auth guard
      login/page.tsx          # Supabase Auth login
      dashboard/page.tsx      # Aggregate stats
      leads/page.tsx          # Leads list with filters
      leads/[id]/page.tsx     # Lead detail, pipeline, AI
      trips/page.tsx          # Trip CRUD
    api/
      leads/route.ts          # Public lead submission
      ai/
        whatsapp/route.ts     # Claude WhatsApp draft
        summary/route.ts      # Claude call log summary
  components/                 # Shared UI components
  lib/
    supabase/
      client.ts               # Browser Supabase client
      server.ts               # Server Supabase client + service role
    anthropic.ts              # Anthropic SDK instance
  types/
    database.ts               # TypeScript types
```

## Lead pipeline

`new` -> `contacted` -> `qualified` -> `vibe_check_sent` -> `confirmed`

Dead end: `not_a_fit`

## Deploy

Push to GitHub, connect to Vercel, add all env vars in Vercel dashboard.
