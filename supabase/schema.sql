-- =============================================================================
-- AnkitVerse — Supabase Database Schema (RLS + Validation)
-- =============================================================================
-- How to use:
-- 1. Open Supabase Dashboard -> SQL Editor -> New query
-- 2. Paste this entire file and click "Run"
--
-- Security guarantees:
-- - Row Level Security (RLS) is enabled on BOTH tables.
-- - Reviews: manual moderation is ENABLED by default (is_approved defaults to
--   false and anon INSERT enforces is_approved = false). Public (anon) can
--   read only approved rows (is_approved = true) published by the owner.
-- - Challenges: public (anon) can ONLY insert new rows (status = 'new').
--   Challenge submissions and contact details are NEVER publicly readable.
-- - Project ratings view uses security_invoker = true so RLS still applies.
--
-- Known spam note (Turnstile skipped for now):
-- Direct public INSERTs via the publishable/anon key mean a technical user
-- could bypass frontend honeypot/cooldown checks. To harden further later,
-- move inserts behind a Supabase Edge Function with server-side Turnstile
-- verification and IP rate limiting, then revoke anon INSERT grants.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. REVIEWS TABLE (manual approval default; owner sets is_approved = true)
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('site', 'project')),
  repo_name text,
  reviewer_name text not null check (
    char_length(btrim(reviewer_name)) between 2 and 60
    and reviewer_name !~ E'[\\x00-\\x1F\\x7F]'
  ),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 5 and 600),
  is_approved boolean not null default false,
  created_at timestamptz not null default now(),
  constraint reviews_target_repo_check check (
    (target_type = 'site' and repo_name is null)
    or (
      target_type = 'project'
      and repo_name is not null
      and char_length(btrim(repo_name)) between 1 and 100
      and repo_name ~ '^[A-Za-z0-9][A-Za-z0-9._-]*[A-Za-z0-9]$'
      and repo_name !~ '\.\.'
    )
  )
);

create index if not exists idx_reviews_approved_created
  on public.reviews (is_approved, created_at desc);

create index if not exists idx_reviews_approved_project
  on public.reviews (is_approved, target_type, repo_name);

alter table public.reviews enable row level security;

-- Least-privilege table grants
revoke all on table public.reviews from anon, authenticated;

-- Visitors can read approved reviews (RLS enforces is_approved = true)
grant select (id, target_type, repo_name, reviewer_name, rating, comment, is_approved, created_at)
  on table public.reviews to anon;

-- Visitors can insert only public review fields; is_approved defaults to false (pending moderation)
grant insert (target_type, repo_name, reviewer_name, rating, comment)
  on table public.reviews to anon;

drop policy if exists "Public can read approved reviews" on public.reviews;
create policy "Public can read approved reviews"
  on public.reviews
  for select
  to anon
  using (is_approved = true);

drop policy if exists "Public can submit pending reviews" on public.reviews;
create policy "Public can submit pending reviews"
  on public.reviews
  for insert
  to anon
  with check (is_approved = false);

-- -----------------------------------------------------------------------------
-- 2. PROJECT RATING STATS VIEW (approved project reviews ONLY)
-- -----------------------------------------------------------------------------
create or replace view public.project_rating_stats
with (security_invoker = true) as
select
  repo_name,
  count(*)::integer as rating_count,
  sum(rating)::integer as rating_sum,
  round(avg(rating)::numeric, 1)::double precision as avg_rating
from public.reviews
where is_approved = true
  and target_type = 'project'
  and repo_name is not null
group by repo_name;

revoke all on table public.project_rating_stats from anon, authenticated;
grant select on table public.project_rating_stats to anon;

-- -----------------------------------------------------------------------------
-- 3. CHALLENGES TABLE (strictly private — write-only for public visitors)
-- -----------------------------------------------------------------------------
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  visitor_name text not null check (
    char_length(btrim(visitor_name)) between 2 and 60
    and visitor_name !~ E'[\\x00-\\x1F\\x7F]'
  ),
  contact_info text not null check (
    char_length(btrim(contact_info)) between 4 and 120
    and contact_info !~ E'[\\x00-\\x1F\\x7F]'
    and (
      contact_info ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
      or contact_info ~ '^@[A-Za-z0-9._-]{2,60}$'
    )
  ),
  task_title text not null check (
    char_length(btrim(task_title)) between 4 and 120
    and task_title !~ E'[\\x00-\\x1F\\x7F]'
  ),
  task_details text not null check (char_length(btrim(task_details)) between 10 and 1500),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'done', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists idx_challenges_created
  on public.challenges (created_at desc);

alter table public.challenges enable row level security;

-- Strictly NO SELECT, UPDATE, or DELETE for public/anon/authenticated roles
revoke all on table public.challenges from anon, authenticated;

grant insert (visitor_name, contact_info, task_title, task_details)
  on table public.challenges to anon;

drop policy if exists "Public can submit challenges" on public.challenges;
create policy "Public can submit challenges"
  on public.challenges
  for insert
  to anon
  with check (status = 'new');
