-- ════════════════════════════════════════════════════════════════════════
--  JKT48 STREAM — Skema Supabase
--  Jalankan di Supabase SQL Editor (atau `supabase db push`).
-- ════════════════════════════════════════════════════════════════════════

-- ── profiles ────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique,
  avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

-- Buat profil otomatis saat user mendaftar.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── shows ───────────────────────────────────────────────────────────────
create table if not exists public.shows (
  id text primary key,              -- id dari JKT48Connect atau manual
  title text not null,
  team text,
  start_date timestamptz not null,
  end_date timestamptz,
  setlist text,
  source text not null default 'manual' check (source in ('jkt48connect','manual')),
  created_at timestamptz not null default now()
);
create index if not exists idx_shows_start on public.shows (start_date desc);

-- ── theater_schedules ───────────────────────────────────────────────────
create table if not exists public.theater_schedules (
  id uuid primary key default gen_random_uuid(),
  show_id text references public.shows on delete cascade,
  title text not null,
  team text,
  start_at timestamptz not null,
  end_at timestamptz,
  venue text default 'JKT48 Theater',
  status text not null default 'scheduled'
    check (status in ('scheduled','live','ended','cancelled')),
  members jsonb not null default '[]'::jsonb,
  synced_at timestamptz not null default now(),
  unique (show_id)
);
create index if not exists idx_sched_start on public.theater_schedules (start_at desc);

-- ── streams ─────────────────────────────────────────────────────────────
create table if not exists public.streams (
  id uuid primary key default gen_random_uuid(),
  show_id text references public.shows on delete cascade,
  title text,
  status text not null default 'UPCOMING' check (status in ('UPCOMING','LIVE','ENDED')),
  playback_url text,                -- HLS .m3u8
  is_live boolean not null default false,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_streams_show on public.streams (show_id);
create index if not exists idx_streams_live on public.streams (is_live) where is_live;

-- ── chat_messages ───────────────────────────────────────────────────────
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  show_id text not null,
  user_id uuid references public.profiles on delete cascade,
  username text not null,
  avatar_url text,
  body text not null check (char_length(body) between 1 and 400),
  deleted boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_chat_show_time on public.chat_messages (show_id, created_at desc);

-- ── chat_moderation ─────────────────────────────────────────────────────
create table if not exists public.chat_moderation (
  id uuid primary key default gen_random_uuid(),
  show_id text,                     -- null = global
  user_id uuid references public.profiles on delete cascade,
  action text not null check (action in ('mute','ban')),
  reason text,
  until timestamptz,                -- null = permanen (ban) / sampai dibuka
  created_by uuid references public.profiles,
  created_at timestamptz not null default now(),
  unique (show_id, user_id, action)
);

-- ── recordings (katalog replay) ─────────────────────────────────────────
create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  show_id text,
  title text not null,
  date timestamptz,
  thumbnail text,
  video_url text,
  youtube_url text,
  duration integer,
  created_at timestamptz not null default now()
);
create index if not exists idx_recordings_date on public.recordings (date desc);

-- ── reminders ───────────────────────────────────────────────────────────
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  show_id text not null,
  remind_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, show_id)
);

-- ════════════════════════════════════════════════════════════════════════
--  Row Level Security
-- ════════════════════════════════════════════════════════════════════════
alter table public.profiles enable row level security;
alter table public.shows enable row level security;
alter table public.theater_schedules enable row level security;
alter table public.streams enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_moderation enable row level security;
alter table public.reminders enable row level security;
alter table public.recordings enable row level security;

-- Helper: apakah pemanggil admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- profiles: semua boleh lihat, hanya pemilik (atau admin) boleh ubah.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (true);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- Konten publik: siapa pun boleh baca.
drop policy if exists shows_read on public.shows;
create policy shows_read on public.shows for select using (true);
drop policy if exists sched_read on public.theater_schedules;
create policy sched_read on public.theater_schedules for select using (true);
drop policy if exists streams_read on public.streams;
create policy streams_read on public.streams for select using (true);

-- Hanya admin yang boleh menulis konten.
drop policy if exists shows_admin_write on public.shows;
create policy shows_admin_write on public.shows for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists sched_admin_write on public.theater_schedules;
create policy sched_admin_write on public.theater_schedules for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists streams_admin_write on public.streams;
create policy streams_admin_write on public.streams for all using (public.is_admin()) with check (public.is_admin());

-- recordings: baca publik, tulis admin.
drop policy if exists recordings_read on public.recordings;
create policy recordings_read on public.recordings for select using (true);
drop policy if exists recordings_admin_write on public.recordings;
create policy recordings_admin_write on public.recordings for all using (public.is_admin()) with check (public.is_admin());

-- chat_messages: baca publik (kecuali deleted), tulis sebagai diri sendiri,
-- dan hanya pengirim/admin yang boleh menandai deleted.
drop policy if exists chat_read on public.chat_messages;
create policy chat_read on public.chat_messages for select
  using (deleted = false or auth.uid() = user_id or public.is_admin());

drop policy if exists chat_insert on public.chat_messages;
create policy chat_insert on public.chat_messages for insert
  with check (auth.uid() = user_id);

drop policy if exists chat_modify on public.chat_messages;
create policy chat_modify on public.chat_messages for update
  using (auth.uid() = user_id or public.is_admin());

-- moderasi: hanya admin.
drop policy if exists mod_admin on public.chat_moderation;
create policy mod_admin on public.chat_moderation for all
  using (public.is_admin()) with check (public.is_admin());
-- pengguna boleh melihat status moderasi dirinya.
drop policy if exists mod_self_read on public.chat_moderation;
create policy mod_self_read on public.chat_moderation for select
  using (auth.uid() = user_id or public.is_admin());

-- reminders: hanya milik sendiri.
drop policy if exists reminders_own on public.reminders;
create policy reminders_own on public.reminders for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════════
--  Realtime untuk live chat
-- ════════════════════════════════════════════════════════════════════════
alter publication supabase_realtime add table public.chat_messages;
