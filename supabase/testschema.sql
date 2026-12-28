-- ============================================================
-- Sofia — 테스트 데이터 삽입 쿼리
-- ⚠️  주의: schema.sql 실행 후, Supabase Auth에서 아래 계정을
--          먼저 생성한 뒤 실행하세요.
--
-- [사전 작업] Supabase > Authentication > Users > Add user
--   1) student@test.com  / Test1234!
--   2) tutor@test.com    / Test1234!
--   3) director@test.com / Test1234!
-- ============================================================


-- ── 1. 역할(role) 지정 ───────────────────────────────────────
-- (handle_new_user 트리거가 profiles 행을 자동 생성했을 것)

update public.profiles set role = 'TUTOR',    name = '박튜터'  where email = 'tutor@test.com';
update public.profiles set role = 'DIRECTOR', name = '이원장'  where email = 'director@test.com';
update public.profiles set role = 'STUDENT',  name = '김학생'  where email = 'student@test.com';


-- ── 2. 테스트 클래스 생성 ────────────────────────────────────

insert into public.classes (id, title, description, tutor_id, max_students, price_usd, is_active)
select
  '00000000-0000-0000-0000-000000000001'::uuid,
  '한국어 기초 1:1',
  '완전 초보자를 위한 한국어 기초 1:1 수업입니다.',
  p.id,
  1,
  30.00,
  true
from public.profiles p
where p.email = 'tutor@test.com'
on conflict (id) do nothing;

insert into public.classes (id, title, description, tutor_id, max_students, price_usd, is_active)
select
  '00000000-0000-0000-0000-000000000002'::uuid,
  '한국어 그룹 수업 (1:4)',
  '소그룹으로 진행하는 한국어 회화 수업입니다.',
  p.id,
  4,
  20.00,
  true
from public.profiles p
where p.email = 'tutor@test.com'
on conflict (id) do nothing;


-- ── 3. 수강 등록 (학생 → 클래스) ────────────────────────────

insert into public.enrollments (student_id, class_id, status, paid_usd, expires_at)
select
  s.id,
  '00000000-0000-0000-0000-000000000001'::uuid,
  'active',
  30.00,
  now() + interval '30 days'
from public.profiles s
where s.email = 'student@test.com'
on conflict (student_id, class_id) do nothing;

insert into public.enrollments (student_id, class_id, status, paid_usd, expires_at)
select
  s.id,
  '00000000-0000-0000-0000-000000000002'::uuid,
  'active',
  20.00,
  now() + interval '30 days'
from public.profiles s
where s.email = 'student@test.com'
on conflict (student_id, class_id) do nothing;


-- ── 4. 스케줄 등록 ───────────────────────────────────────────

-- 오늘 + 1시간 뒤 수업 (live 테스트용)
insert into public.schedules (id, class_id, tutor_id, starts_at, ends_at, status, livekit_room)
select
  '00000000-0000-0000-0001-000000000001'::uuid,
  '00000000-0000-0000-0000-000000000001'::uuid,
  p.id,
  now() + interval '1 hour',
  now() + interval '2 hours',
  'scheduled',
  'room-test-1on1'
from public.profiles p
where p.email = 'tutor@test.com'
on conflict (id) do nothing;

-- 내일 수업
insert into public.schedules (id, class_id, tutor_id, starts_at, ends_at, status, livekit_room)
select
  '00000000-0000-0000-0001-000000000002'::uuid,
  '00000000-0000-0000-0000-000000000002'::uuid,
  p.id,
  now() + interval '1 day',
  now() + interval '1 day' + interval '1 hour',
  'scheduled',
  'room-test-group'
from public.profiles p
where p.email = 'tutor@test.com'
on conflict (id) do nothing;

-- 지난 수업 (done 상태 — 달력 히스토리 확인용)
insert into public.schedules (id, class_id, tutor_id, starts_at, ends_at, status, livekit_room)
select
  '00000000-0000-0000-0001-000000000003'::uuid,
  '00000000-0000-0000-0000-000000000001'::uuid,
  p.id,
  now() - interval '2 days',
  now() - interval '2 days' + interval '1 hour',
  'done',
  'room-test-past'
from public.profiles p
where p.email = 'tutor@test.com'
on conflict (id) do nothing;


-- ── 5. 결과 확인 ─────────────────────────────────────────────

select 'profiles' as 테이블, count(*)::text as 행수 from public.profiles
union all
select 'classes',    count(*)::text from public.classes
union all
select 'enrollments', count(*)::text from public.enrollments
union all
select 'schedules',  count(*)::text from public.schedules;
