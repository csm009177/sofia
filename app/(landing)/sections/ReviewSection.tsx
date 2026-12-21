"use client";

import { useLocale } from "@/components/language/LanguageToggle";

const reviews = [
  {
    id: 1,
    avatar: "🇰🇿",
    nameKo: "아이가림 · 카자흐스탄",
    nameRu: "Айгерим · Казахстан",
    textKo:
      "소그룹 수업인데도 Sofia 선생님이 개인 발음까지 세심하게 잡아줘서 놀랐어요. 3개월 만에 친구들이 제 한국어가 달라졌다고 해요!",
    textRu:
      "Несмотря на групповой формат, преподаватель отслеживала мои ошибки в произношении. За 3 месяца друзья заметили огромный прогресс!",
  },
  {
    id: 2,
    avatar: "🇺🇿",
    nameKo: "자스민 · 우즈베키스탄",
    nameRu: "Жасмин · Узбекистан",
    textKo:
      "TOPIK 대비반으로 시작했는데 실생활 표현까지 자연스럽게 가르쳐 줘서 시험도 붙고 여행에서도 많이 썼어요.",
    textRu:
      "Начала с подготовки к TOPIK, а в итоге освоила и живую разговорную речь — экзамен сдала и в поездке всё применила!",
  },
  {
    id: 3,
    avatar: "🇰🇬",
    nameKo: "아이자 · 키르기스스탄",
    nameRu: "Айза · Кыргызстан",
    textKo:
      "수업 전 달력에서 일정 확인하고, 버튼 하나로 화상수업 입장하니 편해요. 기술 걱정 없이 말하기에만 집중할 수 있었어요.",
    textRu:
      "Расписание в календаре, вход в класс одной кнопкой — никаких технических проблем, только сосредоточилась на языке.",
  },
];

export default function ReviewSection() {
  const locale = useLocale();

  const sectionLabel = locale === "ko" ? "수강생 후기" : "Отзывы студентов";

  return (
    <section className="w-full max-w-4xl mx-auto px-6 py-16">
      {/* 섹션 레이블 */}
      <div className="flex justify-center mb-10">
        <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide">
          {sectionLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="flex flex-col gap-3 p-6 rounded-2xl bg-surface shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
          >
            {/* 별점 */}
            <div className="flex gap-0.5 text-primary text-sm">
              {"★★★★★".split("").map((star, i) => (
                <span key={i}>{star}</span>
              ))}
            </div>

            <p className="text-sm text-foreground/70 leading-relaxed flex-1">
              &ldquo;{locale === "ko" ? r.textKo : r.textRu}&rdquo;
            </p>

            <div className="flex items-center gap-2 mt-2 pt-3 border-t border-border">
              <span className="text-2xl">{r.avatar}</span>
              <span className="text-xs font-medium text-foreground/60">
                {locale === "ko" ? r.nameKo : r.nameRu}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
