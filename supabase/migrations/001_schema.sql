-- Players table
create table if not exists players (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null,
  position    text not null,
  number      integer,
  photo_url   text,
  status      text default 'active' check (status in ('active', 'injured', 'inactive')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Formations table
create table if not exists formations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  name        text not null,
  scheme      text not null,
  positions   jsonb not null default '[]',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Matches table
create table if not exists matches (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid references auth.users(id) on delete cascade,
  match_date    date not null,
  opponent      text not null,
  our_score     integer not null default 0,
  their_score   integer not null default 0,
  result        text,
  formation_id  uuid references formations(id) on delete set null,
  note          text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Match players junction table
create table if not exists match_players (
  id         uuid primary key default gen_random_uuid(),
  match_id   uuid references matches(id) on delete cascade,
  player_id  uuid references players(id) on delete cascade,
  goals      integer default 0,
  assists    integer default 0,
  unique(match_id, player_id)
);

-- Function to compute result
create or replace function compute_match_result()
returns trigger as $$
begin
  if new.our_score > new.their_score then
    new.result := 'win';
  elsif new.our_score < new.their_score then
    new.result := 'loss';
  else
    new.result := 'draw';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger set_match_result
before insert or update on matches
for each row execute function compute_match_result();

-- RLS
alter table players enable row level security;
alter table formations enable row level security;
alter table matches enable row level security;
alter table match_players enable row level security;

create policy "players_own" on players for all using (auth.uid() = user_id);
create policy "formations_own" on formations for all using (auth.uid() = user_id);
create policy "matches_own" on matches for all using (auth.uid() = user_id);
create policy "match_players_own" on match_players for all
  using (match_id in (select id from matches where user_id = auth.uid()));

-- Storage bucket for player photos
insert into storage.buckets (id, name, public)
values ('player-photos', 'player-photos', true)
on conflict do nothing;

create policy "player_photos_select" on storage.objects for select
  using (bucket_id = 'player-photos');
create policy "player_photos_insert" on storage.objects for insert
  with check (bucket_id = 'player-photos' and auth.uid() is not null);
create policy "player_photos_delete" on storage.objects for delete
  using (bucket_id = 'player-photos' and auth.uid() is not null);
