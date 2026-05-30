-- ═══════════════════════════════════════════════════
-- KidQuest — Supabase Database Schema
-- Paste this entire file into: Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════════

-- Required extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────
-- 1. PROFILES  (one per parent account)
-- ─────────────────────────────────────────────────────
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  email       text,
  full_name   text,
  created_at  timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "profiles: owner full access"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile row when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────────────
-- 2. KIDS
-- ─────────────────────────────────────────────────────
create table public.kids (
  id          uuid default uuid_generate_v4() primary key,
  parent_id   uuid references public.profiles(id) on delete cascade not null,
  name        text not null,
  age         int  check (age >= 2 and age <= 17),
  avatar      text default '🦁',
  points      int  default 0,
  level       int  default 1,
  streak      int  default 0,
  created_at  timestamptz default now()
);

alter table public.kids enable row level security;

create policy "kids: parent full access"
  on public.kids for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ─────────────────────────────────────────────────────
-- 3. TASKS
-- ─────────────────────────────────────────────────────
create table public.tasks (
  id          uuid default uuid_generate_v4() primary key,
  parent_id   uuid references public.profiles(id) on delete cascade not null,
  kid_id      uuid references public.kids(id)    on delete cascade not null,
  title       text not null,
  category    text not null  default 'chores',   -- chores | school | health | kindness | creativity
  task_type   text not null  default 'regular',  -- regular | special_mission | reward_task
  points      int  not null  default 10,
  frequency   text not null  default 'daily',    -- daily | weekly | monthly
  icon        text           default '⭐',
  is_active   boolean        default true,
  created_at  timestamptz    default now()
);

alter table public.tasks enable row level security;

create policy "tasks: parent full access"
  on public.tasks for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ─────────────────────────────────────────────────────
-- 4. TASK COMPLETIONS
-- ─────────────────────────────────────────────────────
create table public.task_completions (
  id              uuid default uuid_generate_v4() primary key,
  task_id         uuid references public.tasks(id) on delete cascade not null,
  kid_id          uuid references public.kids(id)  on delete cascade not null,
  parent_id       uuid references public.profiles(id) on delete cascade not null,
  completed_date  date        default current_date,
  completed_at    timestamptz default now(),
  status          text        default 'pending',   -- pending | approved | rejected
  note            text
);

alter table public.task_completions enable row level security;

create policy "completions: parent full access"
  on public.task_completions for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ─────────────────────────────────────────────────────
-- 5. REWARDS
-- ─────────────────────────────────────────────────────
create table public.rewards (
  id           uuid default uuid_generate_v4() primary key,
  parent_id    uuid references public.profiles(id) on delete cascade not null,
  title        text not null,
  icon         text default '🎁',
  points_cost  int  not null,
  reward_type  text default 'privilege',   -- privilege | money | cheat_meal | gift
  is_active    boolean default true,
  created_at   timestamptz default now()
);

alter table public.rewards enable row level security;

create policy "rewards: parent full access"
  on public.rewards for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ─────────────────────────────────────────────────────
-- 6. REWARD REQUESTS
-- ─────────────────────────────────────────────────────
create table public.reward_requests (
  id            uuid default uuid_generate_v4() primary key,
  parent_id     uuid references public.profiles(id) on delete cascade not null,
  kid_id        uuid references public.kids(id)     on delete cascade not null,
  reward_id     uuid references public.rewards(id)  on delete cascade not null,
  reward_title  text not null,
  reward_icon   text default '🎁',
  points_cost   int  not null,
  status        text default 'pending',   -- pending | approved | rejected
  requested_at  timestamptz default now(),
  resolved_at   timestamptz
);

alter table public.reward_requests enable row level security;

create policy "reward_requests: parent full access"
  on public.reward_requests for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ─────────────────────────────────────────────────────
-- 7. DEDUCTIONS  (bad behaviour log)
-- ─────────────────────────────────────────────────────
create table public.deductions (
  id          uuid default uuid_generate_v4() primary key,
  parent_id   uuid references public.profiles(id) on delete cascade not null,
  kid_id      uuid references public.kids(id)     on delete cascade not null,
  reason      text not null,
  points      int  not null,
  created_at  timestamptz default now()
);

alter table public.deductions enable row level security;

create policy "deductions: parent full access"
  on public.deductions for all
  using (auth.uid() = parent_id)
  with check (auth.uid() = parent_id);

-- ═══════════════════════════════════════════════════
-- Done! Your schema is ready.
-- ═══════════════════════════════════════════════════
