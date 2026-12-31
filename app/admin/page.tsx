export default function AdminPage() {
  return (
    <section className="space-y-4 pb-16">
      <h1 className="text-3xl font-semibold">Admin</h1>
      <p className="text-ink-sub">
        랜딩 섹션/수업/스케줄 CRUD UI를 위한 관리자 시작 화면입니다.
      </p>
      <div className="rounded-2xl border border-subtle bg-surface p-6 text-sm text-ink-sub">
        이 경로는 DIRECTOR 이상 권한에서만 접근 가능합니다.
      </div>
    </section>
  );
}
