

-- Trips table
create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  destination text not null,
  duration_days int not null default 1,
  price_per_person numeric not null,
  max_seats int not null default 10,
  departure_date date not null,
  image_url text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Lead status enum
do $$ begin
  create type lead_status as enum (
    'new',
    'contacted',
    'qualified',
    'vibe_check_sent',
    'confirmed',
    'not_a_fit'
  );
exception
  when duplicate_object then null;
end $$;

-- Leads table
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid references trips(id) on delete set null,
  name text not null,
  phone text not null,
  email text,
  party_size int not null default 1,
  message text,
  status lead_status not null default 'new',
  assigned_to text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Call logs table
create table if not exists call_logs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  summary text,
  duration_minutes int,
  called_at timestamptz not null default now(),
  created_by text
);

-- Auto-update updated_at on leads
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists leads_updated_at on leads;
create trigger leads_updated_at
  before update on leads
  for each row execute function update_updated_at();

-- Row Level Security
alter table trips enable row level security;
alter table leads enable row level security;
alter table call_logs enable row level security;

-- Public can read active trips
create policy "Public read active trips"
  on trips for select
  using (is_active = true);

-- Authenticated users can manage trips
create policy "Auth manage trips"
  on trips for all
  to authenticated
  using (true)
  with check (true);

-- Public can insert leads (enquiry form)
create policy "Public insert leads"
  on leads for insert
  with check (true);

-- Authenticated users can read and update leads
create policy "Auth read leads"
  on leads for select
  to authenticated
  using (true);

create policy "Auth update leads"
  on leads for update
  to authenticated
  using (true)
  with check (true);

-- Authenticated users can manage call logs
create policy "Auth manage call logs"
  on call_logs for all
  to authenticated
  using (true)
  with check (true);

-- Seed data (optional — remove if you don't want sample trips)
insert into trips (title, destination, duration_days, price_per_person, max_seats, departure_date, description, image_url, is_active)
values
  (
    'Spiti Valley Winter Drive',
    'Spiti Valley, Himachal Pradesh',
    7,
    28000,
    8,
    '2026-12-20',
    'A road trip through one of India''s most remote valleys. Snow-covered landscapes, ancient monasteries, and star-filled nights.',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    true
  ),
  (
    'Coorg Coffee Trail',
    'Coorg, Karnataka',
    4,
    14500,
    10,
    '2026-09-12',
    'Walk through misty coffee estates, visit waterfalls, and experience the quiet rhythm of Kodagu.',
    'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=800&q=80',
    true
  ),
  (
    'Rann of Kutch Salt Desert',
    'Kutch, Gujarat',
    5,
    18000,
    12,
    '2026-11-08',
    'White salt flats stretching to the horizon, folk music, and flamingo sightings at sunrise.',
    'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=800&q=80',
    true
  )
on conflict do nothing;
