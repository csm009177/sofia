# 🇰🇷 러시아어권 대상 한국어 실시간 회화·교육 웹 플랫폼 기획 및 기술 명세서

## 1. 사업 개요 및 타겟
* **서비스 형태:** 모바일·태블릿 퍼스트 반응형 웹 (PWA 지원 + 텔레그램 봇 연동)
* **타겟 지역:** 중앙아시아(카자흐스탄, 우즈베키스탄, 키르기스스탄 등) 및 해외 거주 러시아어권 학습자 *(러시아 본토 제외)*
* **성장 단계:**
  * **1단계:** 원어민 러시아인 강사(TOPIK 6급) 단독 직강 및 표준 커리큘럼 구축
  * **2단계:** 외부 강사 입점 오픈 마켓화 (결제액 기준 **강사 90% / 플랫폼 수수료 5% / PG 수수료 5%**)

---

## 2. 기술 스택 (Tech Stack)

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

## 3. 상품 및 가격 정책 (USD 기준)
* **체험 + 레벨테스트 (30분, 1:1):** $5 *(본수업 등록 시 $5 할인 쿠폰 지급)*
* **소규모 실전 회화반 (1:4 정원, 주 2회/월 8회):** $40 / 월 *(런칭 얼리버드 특가 $35)*
* **1:1 맞춤 & TOPIK 집중반 (주 2회/월 8회):** $120 / 월 *(회당 $15)*
* **플랫폼 정산 비율:** 총 결제액의 **90% 강사 지급 / 5% 플랫폼 수수료 / 5% PG 결제 수수료**

---

## 4. 초기 세팅 명령어 (Windows PowerShell)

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
pnpm dlx shadcn@latest add button input card dialog avatar badge tabs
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

## 5. 개발 로드맵 (MVP)
1. **DB 스키마 & 인증:** 유저(강사/학생 권한), 클래스, 수강권, 숙제, 1:1 메신저 테이블 및 RLS 구축
2. **수업 및 숙제 관리:** R2 Presigned URL 기반 교재 업로드 및 모바일 웹 음성 녹음 숙제 제출
3. **실시간 화상 강의실:** LiveKit 연동 (WakeLock 화면 꺼짐 방지, 오디오 전용 모드)
4. **텔레그램 알림 & 결제:** 딥링크 텔레그램 봇 연동 및 포트원 달러($) 결제·정산 로직
