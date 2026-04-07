-- Seasons table
create table if not exists seasons (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null,
  start_date  date,
  end_date    date,
  is_active   boolean default false,
  created_at  timestamptz default now()
);

-- Add season_id to matches
alter table matches add column if not exists season_id uuid references seasons(id) on delete set null;

-- Events (schedule/calendar)
create table if not exists events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  title       text not null,
  event_type  text not null default 'training' check (event_type in ('training', 'match', 'meeting')),
  start_at    timestamptz not null,
  end_at      timestamptz,
  location    text,
  note        text,
  created_at  timestamptz default now()
);

-- Attendance
create table if not exists attendance (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid references events(id) on delete cascade,
  player_id  uuid references players(id) on delete cascade,
  status     text default 'present' check (status in ('present', 'absent', 'late', 'excused')),
  unique(event_id, player_id)
);

-- Match reviews
create table if not exists match_reviews (
  id                uuid primary key default gen_random_uuid(),
  match_id          uuid references matches(id) on delete cascade unique,
  tactical_note     text,
  what_worked       text,
  what_to_improve   text,
  mvp_player_id     uuid references players(id) on delete set null,
  rating            integer check (rating >= 1 and rating <= 5),
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

-- RLS
alter table seasons enable row level security;
alter table events enable row level security;
alter table attendance enable row level security;
alter table match_reviews enable row level security;

create policy "seasons_own" on seasons for all using (auth.uid() = user_id);
create policy "events_own" on events for all using (auth.uid() = user_id);
create policy "attendance_own" on attendance for all
  using (event_id in (select id from events where user_id = auth.uid()));
create policy "match_reviews_own" on match_reviews for all
  using (match_id in (select id from matches where user_id = auth.uid()));
