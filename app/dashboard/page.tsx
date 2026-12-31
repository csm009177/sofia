import { LandingContent } from "@/components/landing-content";

export default function DashboardPage() {
  return (
    <section className="space-y-4 pb-16">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <p className="text-ink-sub">
        월/주/일 달력 UI는 다음 단계에서 연결됩니다. 현재는 권한 및 공통 셸 동작을 먼저 검증합니다.
      </p>
      <div className="rounded-2xl border border-subtle bg-surface p-6">
        <LandingContent />
      </div>
    </section>
  );
}
