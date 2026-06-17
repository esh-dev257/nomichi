# Nomichi Trip Desk

An internal CRM for Nomichi - a curated group travel company. Handles public trip enquiries and gives the team a full lead pipeline, trip management, and AI-assisted follow-ups.

## What it does

**Public page (`/`)**
- Shows active upcoming trips with destination, dates, price, and seats
- Enquiry form captures name, phone, email, trip interest, party size, and a message
- Validates Indian 10-digit mobile numbers
- Submits directly to the leads table

**Admin suite (`/admin`)**
- Protected by Supabase Auth - unauthenticated users are redirected to login
- Dashboard with live stats: total leads, new leads, confirmed, active trips, and a status breakdown chart
- Leads list with search (name, phone, email) and status filters
- Lead detail page with a pipeline stepper, internal notes, owner assignment, call log, and AI assist buttons
- Trip management: add, activate/deactivate, delete trips

**AI assist (on each lead)**
- Draft a personalised WhatsApp follow-up in one click - uses lead name, trip, party size, and their message
- Summarise all call logs into a 3–5 sentence internal brief - interest level, concerns, next steps
- Powered by Google Gemini, runs server-side only

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript (strict) |
| Database + Auth | Supabase (Postgres + RLS) |
| Styling | Tailwind CSS |
| AI | Google Gemini API |
| Deploy target | Vercel |

## Project structure

```
src/
  app/
    page.tsx                        Public enquiry page
    admin/
      (desk)/layout.tsx             Auth guard + nav shell
      (desk)/dashboard/page.tsx     Stats dashboard
      (desk)/leads/page.tsx         Leads list with filters
      (desk)/leads/[id]/page.tsx    Lead detail + AI
      (desk)/trips/page.tsx         Trip CRUD
      login/page.tsx                Supabase Auth login
    api/
      leads/route.ts                Public lead submission
      ai/whatsapp/route.ts          Gemini WhatsApp draft
      ai/summary/route.ts           Gemini call log summary
  components/                       UI components
  lib/
    supabase/client.ts              Browser Supabase client
    supabase/server.ts              Server Supabase client + service role
    gemini.ts                       Gemini client (lazy init)
  types/database.ts                 TypeScript row types
  middleware.ts                     Auth redirect middleware
supabase/schema.sql                 DB schema + RLS policies + seed data
```

## Running locally

### 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the SQL Editor - creates tables, RLS policies, and three seed trips
3. Create an admin user: Authentication → Users → Add user

### 2. Environment variables

```bash
cp .env.example .env.local
```

Fill in:

```
NEXT_PUBLIC_SUPABASE_URL=         # Project URL from Supabase settings
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # Publishable / anon key
SUPABASE_SERVICE_ROLE_KEY=        # Service role key (server-side only, never exposed to client)
GOOGLE_GENERATIVE_AI_KEY=         # From aistudio.google.com
```

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Routes

### Public
| Route | Description |
|---|---|
| `/` | Trip listings + enquiry form |

### Admin
| Route | Description |
|---|---|
| `/admin/login` | Sign in |
| `/admin/dashboard` | Stats overview |
| `/admin/leads` | All leads with search and status filters |
| `/admin/leads/[id]` | Lead detail - pipeline, notes, call logs, AI assist |
| `/admin/trips` | Add, activate/deactivate, delete trips |

### API
| Route | Method | Description |
|---|---|---|
| `/api/leads` | POST | Public lead submission from the enquiry form |
| `/api/ai/whatsapp` | POST | Generate a WhatsApp follow-up draft for a lead |
| `/api/ai/summary` | POST | Summarise call logs for a lead |

## Test credentials

For reviewers to access the admin suite:

```
Email:    admin@gmail.com
Password: 123456
```

URL: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Lead pipeline

```
new → contacted → qualified → vibe_check_sent → confirmed
                                                         ↘ not_a_fit (any stage)
```

Status is updated from the pipeline stepper on each lead's detail page.

## Security notes

- API keys are server-side only — `SUPABASE_SERVICE_ROLE_KEY` and `GOOGLE_GENERATIVE_AI_KEY` are never sent to the browser
- RLS policies restrict public access: anonymous users can only read active trips and insert leads
- All admin routes are protected by middleware and a server-side auth check in the layout
- AI routes verify the Supabase session before calling Gemini


