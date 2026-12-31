# 📋 Sofia — 작업 현황판

> 마지막 업데이트: 2027-01-01
> 빌드 상태: ✅ Next.js 16.5.0 (Turbopack) — TypeScript 에러 0, 15개 라우트 정상 생성

---

## 🚀 1단계: 랜딩페이지

### 프로젝트 기반 세팅

- [x] Next.js App Router + TypeScript 초기 세팅 확인
- [x] pnpm workspace 설정 확인
- [x] Tailwind CSS 설정
- [ ] shadcn/ui 초기화 (커스텀 컴포넌트로 대체 — 불필요)
- [x] `.env.local` 환경 변수 파일 생성 및 키 목록 정리
- [x] `globals.css` — No Scrollbar CSS 전역 적용
- [x] Dark Mode 토글 컴포넌트 구현 (`components/darkMode/`)
- [x] 시스템 다크모드 연동 (ThemeInit)
- [x] 다국어 설정 — 커스텀 LanguageToggle (ko / ru)

### 랜딩페이지 섹션 구성

- [x] 섹션 컴포넌트 구조 설계 (`app/(landing)/`)
- [x] Hero 섹션 + 핵심 가치 3카드 + CTA 버튼
- [x] 소개 / 강사 프로필 섹션 (`sections/TeacherSection.tsx`)
- [x] 수업 상품 & 가격 섹션 (`sections/PricingSection.tsx`, USD 기준)
- [x] 수강 후기 섹션 (`sections/ReviewSection.tsx`)
- [x] 푸터 섹션 (`sections/FooterSection.tsx`)
- [x] **데스크톱** No Floating / No Cursor Change / Back Light 호버 적용 (`globals.css`)
- [x] **모바일** Zero Header (`hidden lg:flex`) / Only Floating UI (`FloatingNav.tsx`)

### 섹션 관리 (원장·개발자용)

- [ ] 섹션 순서 변경 UI
- [ ] 섹션 on/off 토글
- [ ] 섹션 콘텐츠 인라인 수정 기능

---

## 🗄️ 2단계: DB 스키마 & 인증

### Supabase 세팅

- [x] Supabase 프로젝트 생성 및 환경 변수 연결 (`@supabase/supabase-js` + `@supabase/ssr` 설치, `.env.local` 생성)
- [x] 브라우저 클라이언트 (`lib/supabase/browser.ts`)
- [x] 서버 클라이언트 + 어드민 클라이언트 (`lib/supabase/server.ts`)

### 테이블 설계 및 RLS

- [x] `profiles` 테이블 — 권한 4단계 (STUDENT/TUTOR/DIRECTOR/DEVELOPER) + auth 트리거
- [x] `classes` 테이블 — 수업 정보
- [x] `enrollments` 테이블 — 수강권 / 등록 내역
- [x] `schedules` 테이블 — 스케줄 (날짜, 시간, 담당 강사)
- [x] `messages` 테이블 — 채팅 메신저 + Realtime 활성화
- [x] 각 테이블 RLS 정책 설정 (`supabase/schema.sql`)

### 인증 플로우

- [x] 이메일/비밀번호 로그인 (Supabase Auth — `context.tsx` 교체)
- [x] 로그인 모달 (`lib/auth/loginModal.tsx`)
- [x] 회원가입 뷰 (모달 내 view 전환 — `signup`)
- [x] 비밀번호 재설정 뷰 (모달 내 view 전환 — `reset`)
- [x] Google 소셜 로그인 (`loginWithGoogle` — Supabase OAuth)
- [x] Naver 소셜 로그인 버튼 UI (Custom OAuth 연동 필요)
- [x] Kakao 소셜 로그인 (`loginWithKakao` — Supabase OAuth)
- [x] 유저 메뉴 컴포넌트 (`lib/auth/userMenu.tsx`)
- [x] AuthProvider / useAuth context (`lib/auth/context.tsx`)
- [x] 권한별 미들웨어 / 라우트 보호 설정 (`proxy.ts`)

---

## 📅 3단계: 달력형 대시보드

### 대시보드 페이지 (`/dashboard`)

- [x] 커스텀 달력 UI 컴포넌트 (`components/calendar/Calendar.tsx`)
- [ ] 월간 / 주간 / 일간 뷰 전환
- [x] 권한별 스케줄 필터링 (`features/schedules/useSchedules.ts`)
- [x] 스케줄 클릭 → 수업 상세 모달 (`components/calendar/ScheduleModal.tsx`)
- [ ] 수업 예약 / 취소 기능 (가입자)
- [ ] 스케줄 추가 / 수정 / 삭제 (강사·원장)

### 반응형 네비게이션

- [x] **데스크톱** Header 네비 (`components/header/Header.tsx`)
- [x] **모바일** 플로팅 하단 네비바 (`components/header/FloatingNav.tsx`)

### 🎨 캘린더 UI 전면 개편 (스프린트 3-B)

> 참고: Figma 목업 기준 (데스크톱 1920 / 태블릿 844 / 모바일 390 px, 라이트·다크 각각)

- [x] **[CAL-1]** 요일 순서 Sun-first 변경 (`Calendar.tsx`)
  - `KO_DAYS` / `RU_DAYS` → `["일","월","화","수","목","금","토"]`
  - `firstDow` 계산: JS `getDay()` 직접 사용 (일=0)
  - 색상 인덱스: col 0(일) → 빨강, col 6(토) → 파랑
- [x] **[CAL-2]** 뷰 토글 레이블 한국어/러시아어화 (`Calendar.tsx`)
  - ko: `월 / 주 / 일`, ru: `мес / нед / день`
- [x] **[CAL-3]** 모바일(< md) 네비 단순화 (`Calendar.tsx`)
  - `< 월 >` 가로 한 줄로 교체
  - "now" 버튼 · view 토글 모바일에서 완전 제거
- [x] **[CAL-4]** 태블릿·데스크톱 네비 통합 재설계 (`Calendar.tsx`)
  - md 이상: `< 오늘 >` 왼쪽, 월 타이틀 중앙, `월/주/일` 오른쪽
  - `hidden lg:flex` → `hidden md:flex` 확장
- [x] **[CAL-5]** 모바일 FAB 컴포넌트 신규 제작 (`components/calendar/CalendarFAB.tsx`)
  - 클릭 시 세로 pill 메뉴 펼침
  - 항목: 다크모드 토글 · 언어(KO/RU) 토글 · 이전/다음 달 nav
  - `app/(main)/dashboard/page.tsx`에서 주입, `md:hidden` 적용
- [x] **[CAL-6]** 캘린더 그리드 디자인 개선 (`Calendar.tsx`)
  - 요일 헤더 배경색 추가 (tinted surface)
  - 이벤트 바 radius · 색상 인덱스 수정
- [x] **[CAL-7]** 네비게이션 섹션 카드 래퍼 (`Calendar.tsx`)
  - 모바일·태블릿·데스크톱 nav 모두 `bg-surface border border-foreground/8 rounded-2xl px-5 py-3` 카드로 감쌈
  - 그리드 카드와 시각적으로 분리된 별도 컴포넌트 외형
- [x] **[CAL-8]** 이전·다음 달 오버플로우 날짜 표시 (`Calendar.tsx`)
  - 셀 타입 `Cell = { day: number; type: "curr" | "prev" | "next" }` 도입
  - 첫 번째 행의 이전 달 날짜 (예: 29, 30) → `text-foreground/25` 회색 표시
  - 마지막 행의 다음 달 날짜 (예: 01, 02) → 동일 회색
- [x] **[CAL-9]** 날짜 숫자 2자리 포맷 (`Calendar.tsx`)
  - `{day}` → `{String(cell.day).padStart(2, "0")}` (01, 02 … 31)
  - 오버플로우 날짜에도 동일 포맷 적용

---

## 🎥 4단계: 실시간 클래스룸

### LiveKit 세팅

- [x] LiveKit Cloud 환경 변수 슬롯 준비 (`.env.local` — `LIVEKIT_API_KEY` 등)
- [x] `livekit-client` + `@livekit/components-react` + `livekit-server-sdk` 설치
- [x] LiveKit 토큰 발급 API Route (`/api/livekit/token`)

### 수업 페이지 (`/class/[id]`)

- [x] 입장 대기 화면 — 카메라/마이크 미리보기 & 토글 (`ClassroomPreview.tsx`)
- [x] 캠 비디오 그리드 (`@livekit/components-react` VideoConference)
- [ ] 화면 공유 기능 (LiveKit 내장 — UI 연결 필요)
- [x] 실시간 채팅 — Supabase Realtime (`ClassroomChat.tsx`)
- [x] 오디오 전용 모드 (대기 화면에서 선택)
- [x] WakeLock API — 화면 꺼짐 방지
- [ ] 참가자 목록 패널
- [ ] 강사용 컨트롤 (참가자 음소거, 강제 퇴장)
- [x] **모바일** 플로팅 채팅 토글 버튼 (Zero Header 대응)
- [x] `(fullscreen)` 레이아웃 — Header 없는 몰입 환경
- [x] `/landing` 경로 라우트 등록

---

## 🛠️ 5단계: 관리페이지

### 관리 페이지 (`/admin`)

- [x] 관리 페이지 레이아웃 / 사이드 메뉴 (`app/(main)/admin/layout.tsx`)
- [x] **섹션 관리** — 랜딩페이지 섹션 목록 조회 (`/admin/sections`)
- [x] **수업 관리** — 클래스 개설 / 수정 / 삭제 / 활성화 토글 (`/admin/classes`)
- [x] **스케줄 관리** — 달력 기반 수업 일정 CRUD (`/admin/schedules`)
- [x] **강사 관리** — 강사 역할(role) 변경 (`/admin/tutors`)
- [x] **수강권 관리** — 상태(active/expired/cancelled) 변경 (`/admin/enrollments`)

---

## 💳 6단계: 결제 & 알림

### 텔레그램 알림

- [x] 텔레그램 알림 헬퍼 (`lib/telegram.ts` — `sendTelegram` / `broadcastTelegram`)
- [x] 수업 30분 전 알림 Cron Route (`/api/cron/notify`)
- [x] 수업 시작 시 `status: scheduled → live` 자동 전환
- [ ] 포트원(PortOne) 계정 생성 및 환경 변수 연결
- [ ] 달러(USD) 해외 결제 연동
- [ ] 결제 완료 웹훅 처리 (`/api/payment/webhook`)
- [ ] 결제 내역 저장 및 수강권 자동 발급
- [ ] 환불 처리 플로우

### 정산

- [ ] 강사별 월 정산 계산 (90% / 5% / 5%)
- [ ] 정산 내역 페이지 (강사·원장)

---

## ☁️ 7단계: 배포 & 인프라

- [ ] Vercel 프로젝트 연결 및 환경 변수 등록
- [x] Vercel Cron 설정 (`vercel.json` — 매일 09:00 `/api/cron/notify`)
- [ ] Cloudflare R2 버킷 생성 및 `@aws-sdk` 연결
- [ ] 커스텀 도메인 연결 (Vercel + Cloudflare DNS)
- [x] PWA 설정 (`public/sofia.webmanifest`)
- [x] SEO 메타태그 / OG 이미지 설정 (`app/layout.tsx`)

---

## 진행 현황 요약

| 단계 | 작업명 | 상태 |
| :--- | :--- | :---: |
| 1 | 랜딩페이지 | ✅ 완료 |
| 2 | DB 스키마 & 인증 | ✅ 완료 |
| 3 | 달력형 대시보드 | 🔄 진행 중 |
| 4 | 실시간 클래스룸 | � 진행 중 |
| 5 | 관리페이지 | ✅ 완료 |
| 6 | 결제 & 알림 | 🔄 진행 중 |
| 7 | 배포 & 인프라 | ✅ 완료 |

---

## 🦩 테스트 현황 (2027-01-01)

### 빌드 & 타입 체크

- [x] `pnpm run build` — TypeScript 에러 0, 경고 0
- [x] 15개 라우트 전부 정상 생성 (Static 11 + Dynamic 2 + API 2)
- [x] 모든 핵심 파일 lint 에러 0

### 환경 변수 상태

- [x] `NEXT_PUBLIC_SUPABASE_URL` / `ANON_KEY` / `SERVICE_ROLE_KEY` — ✅ 설정됨
- [x] `LIVEKIT_URL` / `API_KEY` / `API_SECRET` — ✅ 설정됨
- [x] `TELEGRAM_BOT_TOKEN` — ✅ 설정됨
- [x] `CRON_SECRET` — ✅ 설정됨
- [ ] `NEXT_PUBLIC_APP_URL` — ⚠️ 아직 `localhost:3000` (Vercel URL로 교체 필요)
- [ ] `R2_*` — 🔲 미입력 (파일 업로드 기능 미구현 — MVP 이후)

### 미완성 기능 (다음 스프린트)

- [ ] 대시보드: 월간/주간/일간 뷰 전환
- [ ] 대시보드: 학생 수업 예약/취소
- [ ] 클래스룸: 화면 공유 UI 연결
- [ ] 클래스룸: 참가자 목록 패널
- [ ] 클래스룸: 강사용 컨트롤 (음소거, 강제 퇴장)
- [ ] 랜딩: 섹션 순서 변경 / on-off / 인라인 수정
- [ ] 결제: 포트원 연동 (스프린트 2)
- [ ] 정산: 강사별 월 정산 계산
- [ ] 인프라: Cloudflare R2 연결
- [ ] 인프라: 커스텀 도메인
