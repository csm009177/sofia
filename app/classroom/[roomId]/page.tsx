type ClassroomPageProps = {
  params: Promise<{
    roomId: string;
  }>;
};

export default async function ClassroomPage({ params }: ClassroomPageProps) {
  const { roomId } = await params;

  return (
    <section className="space-y-4 pb-16">
      <h1 className="text-3xl font-semibold">Classroom {roomId}</h1>
      <p className="text-ink-sub">
        실시간 화상/화면 공유/채팅 통합 수업방 레이아웃을 위한 플레이스홀더입니다.
      </p>
      <div className="rounded-2xl border border-subtle bg-surface p-6 text-sm text-ink-sub">
        이 경로는 STUDENT 이상 권한에서만 접근 가능합니다.
      </div>
    </section>
  );
}
