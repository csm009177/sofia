# 🇰🇷 러시아어권 대상 한국어 실시간 회화·교육 웹 플랫폼 기획 및 기술 명세서

## 1. 사업 개요 및 타겟 전략

* **서비스 형태:** 모바일·태블릿 퍼스트 반응형 웹 (PWA 지원 + 텔레그램 봇 연동)
  * *이유:* 강사와 학생 대부분이 모바일/태블릿 환경이므로 네이티브 앱 출시 없이 웹 단독으로 개발·유지보수 비용 절감 및 스토어 수수료(15~30%) 회피
* **타겟 지역:** **러시아 본토 제외**, 중앙아시아(카자흐스탄, 우즈베키스탄, 키르기스스탄 등) 및 해외(한국·유럽·미주) 거주 러시아어권 학습자
  * *이유:* 러시아 본토의 인터넷 검열(Cloudflare 차단, Telegram 제한) 및 해외 카드 결제 차단 리스크를 원천 회피하고, 한국 유학·취업(TOPIK/EPS) 실수요가 높은 시장에 집중
* **성장 로드맵:**
  * **1단계 (초기 런칭):** 원어민 러시아인 강사(TOPIK 6급, 한국 거주) 단독 직강 및 표준 커리큘럼 구축
  * **2단계 (플랫폼 확장):** 외부 강사 입점 오픈 마켓화 (결제액의 **90% 강사 정산 / 5% 플랫폼 수수료 / 5% PG 결제 수수료**)

---

## 2. 확정 기술 스택 (Tech Stack)

| 영역 | 선택 기술 | 선정 이유 |
| :--- | :--- | :--- |
| **프레임워크** | **Next.js (App Router) + TypeScript** | SEO, 다국어 라우팅(`next-intl`), 반응형 웹 최적화 |
| **패키지 매니저** | **pnpm** | 빠른 설치/빌드 속도, 디스크 절약, 유령 의존성 방지 |
| **호스팅 / Cron** | **Vercel** | 글로벌 엣지 CDN 배포 및 정기 알림 스케줄링 |
| **DB / 인증 / 채팅** | **Supabase (PostgreSQL)** | 회원 인증, 클래스·숙제 DB(RLS 보안), 평상시 1:1 메신저(Realtime) |
| **파일 스토리지** | **Cloudflare R2** | 교재 PDF 및 모바일 음성 녹음 숙제 저장 (**다운로드 트래픽 비용 0원**) |
| **실시간 화상 수업** | **LiveKit Cloud** | WebRTC 기반 모바일·태블릿 화상/음성 수업, 화면 공유, 수업 중 채팅 |
| **푸시 알림 보조** | **Telegram Bot API** | 중앙아시아 점유율 90% 이상. 수업 10분 전 및 숙제 피드백 즉시 알림 |
| **해외 카드 결제** | **포트원(PortOne) 해외결제 (달러 USD)** | 한국 사업자 등록 기반 외화 결제 및 부가세 영세율 증빙 용이 |

---

## 3. 가격 및 수익 모델 (USD 기준)

* **① 체험 + 레벨테스트 (30분, 1:1):** **$5** (노쇼 방지용 유료 체험, 본수업 등록 시 $5 할인 쿠폰 지급)
* **② 소규모 실전 회화반 (주력, 1:4 정원, 주 2회/월 8회):** **$40 / 월** *(런칭 얼리버드 특가 $35)*
  * 학생 체감 단가 회당 $5 / 4명 모집 시 강사 시급 $20 달성
* **③ 1:1 맞춤 & TOPIK 집중반 (주 2회/월 8회):** **$120 / 월** *(회당 $15)*
* **플랫폼 확장 시 수수료 정책:**
  * 역마진 방지를 위해 **PG 해외결제 수수료(약 4~5%) 공제 후 정산**, 즉 총 결제액 기준 **강사 90% / 플랫폼 5% / PG 수수료 5%** 구조 적용

---

## 4. 초기 프로젝트 세팅 명령어 (Windows PowerShell 기준)

### 1단계: 프로젝트 생성

```powershell
npm install -g pnpm
pnpm create next-app@latest . --yes
```

### 2단계: 핵심 기능 패키지 설치

```powershell
# Supabase (DB, 인증, 실시간 채팅)
pnpm add @supabase/supabase-js @supabase/ssr

# Cloudflare R2 (교재 PDF, 음성 숙제 업로드)
pnpm add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner

# LiveKit (실시간 화상 수업)
pnpm add livekit-client livekit-server-sdk @livekit/components-react @livekit/components-styles

# 다국어 및 아이콘
pnpm add next-intl lucide-react
```

### 3단계: UI 컴포넌트 세팅 (shadcn/ui)

```powershell
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button input card dialog avatar badge tabs
```

### 4단계: 환경 변수 파일 생성

```powershell
New-Item -Path ".env.local" -ItemType "File" -Force
code .env.local
```

### 5단계: `.env.local` 필수 키 목록

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
NEXT_PUBLIC_R2_PUBLIC_URL=

# LiveKit
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
NEXT_PUBLIC_LIVEKIT_URL=

# Telegram Bot & Cron
TELEGRAM_BOT_TOKEN=
CRON_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 5. 향후 개발 로드맵 (MVP 우선순위)

1. **DB 스키마 & 인증:** 유저(강사/학생 권한 분리), 클래스, 수강권, 숙제, 1:1 메신저 테이블 구축
2. **수업 및 숙제 관리:** R2 Presigned URL을 이용한 교재 업로드 및 모바일 웹 음성 녹음 숙제 제출
3. **실시간 화상 강의실:** LiveKit 연동 (모바일 화면 꺼짐 방지 WakeLock 및 오디오 전용 모드 포함)
4. **텔레그램 알림 & 결제:** 딥링크 기반 텔레그램 봇 연동 + 포트원 달러($) 결제 및 수강권 자동 부여
