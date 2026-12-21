-- ============================================================
-- Sofia — Supabase PostgreSQL 스키마 (재실행 안전 버전)
-- Supabase 대시보드 > SQL Editor 에서 실행
-- ============================================================

-- ── 0. 기존 객체 완전 초기화 ────────────────────────────────────

-- 트리거 먼저 삭제 (테이블/함수보다 먼저)
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists profiles_updated_at  on public.profiles;

-- 함수 삭제
drop function if exists public.handle_new_user() cascade;
drop function if exists public.set_updated_at()  cascade;

-- 테이블 삭제 (참조 순서 역순)
drop table if exists public.messages    cascade;
drop table if exists public.schedules   cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.classes     cascade;
drop table if exists public.profiles    cascade;

drop type if exists public.enrollment_status cascade;
drop type if exists public.lesson_status     cascade;
drop type if exists public.user_role         cascade;


-- ── 0. ENUM 타입 ─────────────────────────────────────────────
create type public.user_role as enum (
  'STUDENT',   -- 가입자
  'TUTOR',     -- 강사
  'DIRECTOR',  -- 원장
  'DEVELOPER'  -- 개발자
);

create type public.lesson_status as enum (
  'scheduled',  -- 예약됨
  'live',       -- 진행 중
  'done',       -- 완료
  'cancelled'   -- 취소
);

create type public.enrollment_status as enum (
  'active',     -- 수강 중
  'expired',    -- 만료
  'cancelled'   -- 환불/취소
);


-- ── 1. PROFILES (auth.users 1:1) ─────────────────────────────
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  name            text        not null,
  email           text        not null unique,
  role            public.user_role not null default 'STUDENT',
  preferred_lang  text        not null default 'ko' check (preferred_lang in ('ko', 'ru')),
  avatar_url      text,
  telegram_id     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 회원가입 시 자동으로 profiles 행 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- updated_at 자동 갱신
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();


-- ── 2. CLASSES ───────────────────────────────────────────────
create table public.classes (
  id            uuid primary key default gen_random_uuid(),
  title         text        not null,
  description   text,
  tutor_id      uuid        not null references public.profiles(id) on delete cascade,
  max_students  int         not null default 4 check (max_students in (1, 4)),
  price_usd     numeric(8,2) not null default 0,
  is_active     boolean     not null default true,
  created_at    timestamptz not null default now()
);


-- ── 3. ENROLLMENTS ───────────────────────────────────────────
create table public.enrollments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid        not null references public.profiles(id) on delete cascade,
  class_id    uuid        not null references public.classes(id)  on delete cascade,
  status      public.enrollment_status not null default 'active',
  paid_usd    numeric(8,2) not null default 0,
  expires_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (student_id, class_id)
);


-- ── 4. SCHEDULES ─────────────────────────────────────────────
create table public.schedules (
  id              uuid primary key default gen_random_uuid(),
  class_id        uuid        not null references public.classes(id)  on delete cascade,
  tutor_id        uuid        not null references public.profiles(id) on delete cascade,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  status          public.lesson_status not null default 'scheduled',
  livekit_room    text,                         -- LiveKit roomName
  created_at      timestamptz not null default now(),
  check (ends_at > starts_at)
);


-- ── 5. MESSAGES ──────────────────────────────────────────────
create table public.messages (
  id           uuid primary key default gen_random_uuid(),
  schedule_id  uuid        not null references public.schedules(id) on delete cascade,
  sender_id    uuid        not null references public.profiles(id)  on delete cascade,
  body         text        not null,
  created_at   timestamptz not null default now()
);

-- ── 7. REALTIME ──────────────────────────────────────────────
-- publication에 이미 추가된 경우 오류 방지
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'schedules'
  ) then
    alter publication supabase_realtime add table public.schedules;
  end if;
end $$;


-- ── 6. RLS (Row Level Security) ──────────────────────────────
alter table public.profiles    enable row level security;
alter table public.classes     enable row level security;
alter table public.enrollments enable row level security;
alter table public.schedules   enable row level security;
alter table public.messages    enable row level security;

-- profiles: 본인만 수정, 전체 열람 허용
create policy "profiles_select_all"   on public.profiles for select using (true);
create policy "profiles_update_own"   on public.profiles for update using (auth.uid() = id);

-- classes: 전체 열람, 강사/원장/개발자만 CUD
create policy "classes_select_all"    on public.classes  for select using (true);
create policy "classes_insert_tutor"  on public.classes  for insert with check (
  (select role from public.profiles where id = auth.uid()) in ('TUTOR','DIRECTOR','DEVELOPER')
);
create policy "classes_update_tutor"  on public.classes  for update using (
  tutor_id = auth.uid() or
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);
create policy "classes_delete_admin"  on public.classes  for delete using (
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);

-- enrollments: 본인 수강권만 조회, 원장/개발자 전체 조회
create policy "enrollments_select_own" on public.enrollments for select using (
  student_id = auth.uid() or
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);
create policy "enrollments_insert_admin" on public.enrollments for insert with check (
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);
create policy "enrollments_update_admin" on public.enrollments for update using (
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);

-- schedules: 수강 중인 클래스의 일정은 열람 가능
create policy "schedules_select" on public.schedules for select using (
  tutor_id = auth.uid() or
  exists (
    select 1 from public.enrollments e
    where e.class_id = schedules.class_id
      and e.student_id = auth.uid()
      and e.status = 'active'
  ) or
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);
create policy "schedules_insert_tutor" on public.schedules for insert with check (
  tutor_id = auth.uid() or
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);
create policy "schedules_update_tutor" on public.schedules for update using (
  tutor_id = auth.uid() or
  (select role from public.profiles where id = auth.uid()) in ('DIRECTOR','DEVELOPER')
);

-- messages: 같은 수업 참가자만 읽기/쓰기
create policy "messages_select" on public.messages for select using (
  sender_id = auth.uid() or
  exists (
    select 1 from public.schedules s
    join public.enrollments e on e.class_id = s.class_id
    where s.id = messages.schedule_id
      and (e.student_id = auth.uid() or s.tutor_id = auth.uid())
      and e.status = 'active'
  )
);
create policy "messages_insert" on public.messages for insert with check (
  sender_id = auth.uid()
);
