# 🇰🇷 Sofia — 한국어·러시아어 회화 교육 웹 플랫폼 기획 및 기술 명세서

> **프로젝트명:** Sofia
> **목적:** 러시아어권 학습자 대상 한국어 실시간 회화 교육 플랫폼
> **타겟 지역:** 중앙아시아(카자흐스탄, 우즈베키스탄, 키르기스스탄 등) 및 해외 거주 러시아어권 학습자 *(러시아 본토 제외)*

---

## 1. 사업 개요

* **서비스 형태:** 모바일·태블릿 퍼스트 반응형 웹 (PWA 지원 + 텔레그램 봇 연동)
* **성장 단계:**
  * **1단계:** 원어민 러시아인 강사(TOPIK 6급) 단독 직강 및 표준 커리큘럼 구축
  * **2단계:** 외부 강사 입점 오픈 마켓화 (결제액 기준 **강사 90% / 플랫폼 수수료 5% / PG 수수료 5%**)

---

## 2. MVP 핵심 기능 3가지

| # | 기능 | 설명 |
| :- | :--- | :--- |
| 1 | **달력형 통합 대시보드** | 권한별 개인 스케줄을 달력 UI로 시각화 |
| 2 | **실시간 클래스 공유** | 캠·화면공유·채팅을 클래스 멤버 전원에게 실시간 제공 |
| 3 | **빠른 교체 가능 랜딩 섹션** | 관리자가 섹션 단위로 즉시 수정·교체 가능한 랜딩페이지 |

---

## 3. 페이지 구성 및 권한

### 권한 레벨

| 레벨 | 역할 | 비고 |
| :--- | :--- | :--- |
| 0 | **방문자** | 랜딩페이지 열람만 가능 |
| 1 | **가입자** | 대시보드, 수업 참여 |
| 2 | **강사** | 수업 생성·관리, 숙제 출제 |
| 3 | **원장** | 전체 스케줄·수업·섹션 관리 |
| 4 | **개발자** | 모든 관리페이지 + 시스템 설정 |

### 페이지 목록

| 페이지 | 경로 | 접근 권한 | 설명 |
| :--- | :--- | :--- | :--- |
| **랜딩페이지** | `/` | 방문자 이상 | 광고·홍보, 빠른 섹션 교체 가능 |
| **메인(대시보드)** | `/dashboard` | 가입자 이상 | 달력형 개인 스케줄 통합 뷰 |
| **수업페이지** | `/class/[id]` | 가입자 이상 | 실시간 캠·화면공유·채팅 클래스룸 |
| **관리페이지** | `/admin` | 원장 이상 | 섹션 관리 / 수업 관리 / 스케줄 관리 |

---

## 4. 디자인 컨벤션

### 공통 (전체 디바이스)

* **No Scrollbar** — 스크롤바 UI 완전 숨김
* **Dark Mode 제공** — 시스템 설정 연동 + 수동 토글

### 데스크톱 (1024px 이상)

* **No Floating Things** — FAB, 플로팅 버튼 등 사용 금지
* **No Cursor Change** — `cursor: pointer` 등 커서 변경 금지
* **호버 효과 → Back Light** — 호버 시 배경 발광(glow) 효과로 대체

### 모바일 / 태블릿 (1023px 이하)

* **Zero Header Component** — 상단 헤더 컴포넌트 완전 제거
* **Only Floating UI** — 모든 네비게이션·액션은 플로팅 UI로만 제공

---

## 5. 기술 스택

| 영역 | 기술 |
| :--- | :--- |
| **프레임워크** | Next.js (App Router) + TypeScript |
| **패키지 매니저** | pnpm |
| **호스팅 / 스케줄러** | Vercel / Vercel Cron |
| **DB / 인증 / 채팅** | Supabase (PostgreSQL, Auth, Realtime) |
| **파일 스토리지** | Cloudflare R2 |
| **실시간 화상 수업** | LiveKit Cloud |
| **푸시 알림 보조** | Telegram Bot API |
| **결제 시스템** | 포트원(PortOne) 해외결제 (달러 USD) |
| **다국어 / UI** | next-intl, Tailwind CSS, shadcn/ui, Lucide React |

---

## 6. 상품 및 가격 정책 (USD 기준)

* **체험 + 레벨테스트 (30분, 1:1):** $5 *(본수업 등록 시 $5 할인 쿠폰 지급)*
* **소규모 실전 회화반 (1:4 정원, 주 2회/월 8회):** $40 / 월 *(런칭 얼리버드 특가 $35)*
* **1:1 맞춤 & TOPIK 집중반 (주 2회/월 8회):** $120 / 월 *(회당 $15)*
* **정산 비율:** 총 결제액의 **90% 강사 지급 / 5% 플랫폼 수수료 / 5% PG 결제 수수료**

---

## 7. 초기 세팅 명령어 (Windows PowerShell)

### 1단계: 프로젝트 생성

```powershell
npm install -g pnpm
pnpm create next-app@latest . --yes
```

### 2단계: 패키지 설치

```powershell
pnpm add @supabase/supabase-js @supabase/ssr
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
pnpm add livekit-client livekit-server-sdk @livekit/components-react @livekit/components-styles
pnpm add next-intl lucide-react
```

### 3단계: UI 컴포넌트 세팅

```powershell
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card dialog avatar badge tabs calendar
```

### 4단계: 환경 변수 파일 생성

```powershell
New-Item -Path ".env.local" -ItemType "File" -Force
code .env.local
```

### 5단계: `.env.local` 키 목록

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
NEXT_PUBLIC_R2_PUBLIC_URL=

LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
NEXT_PUBLIC_LIVEKIT_URL=

TELEGRAM_BOT_TOKEN=
CRON_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 8. 개발 로드맵 (MVP)

| 순서 | 작업 | 세부 내용 |
| :--- | :--- | :--- |
| 1 | **랜딩페이지** | 섹션 컴포넌트 분리, 원장/개발자 섹션 교체 UI |
| 2 | **DB 스키마 & 인증** | 유저(권한 5단계), 클래스, 수강권, 스케줄, 메신저 테이블 + RLS |
| 3 | **달력형 대시보드** | 권한별 개인 스케줄 달력 뷰, 모바일 플로팅 네비 |
| 4 | **실시간 클래스룸** | LiveKit 캠·화면공유·채팅, WakeLock, 오디오 전용 모드 |
| 5 | **관리페이지** | 섹션 관리 / 수업·스케줄 CRUD / 강사 정산 내역 |
| 6 | **결제 & 알림** | 포트원 달러 결제·정산 + 텔레그램 딥링크 알림 |
