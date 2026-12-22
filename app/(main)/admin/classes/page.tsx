"use client";

import { useState, useEffect } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { useAuth } from "@/lib/auth";
import AdminHeader from "@/components/settings/AdminHeader";
import { useLocale } from "@/components/language/LanguageToggle";
import type { Class } from "@/lib/supabase/types";

type FormMode = "closed" | "create" | "edit";

export default function AdminClassesPage() {
  const locale   = useLocale();
  const supabase = getSupabaseBrowser();
  const { user } = useAuth();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const [classes,  setClasses]  = useState<Class[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [mode,     setMode]     = useState<FormMode>("closed");
  const [editing,  setEditing]  = useState<Class | null>(null);
  const [saving,   setSaving]   = useState(false);
  const [formErr,  setFormErr]  = useState<string | null>(null);

  const [form, setForm] = useState({
    title:        "",
    description:  "",
    max_students: "4",
    price_usd:    "40",
    is_active:    true,
  });

  const [tick, setTick] = useState(0);
  const fetchClasses = () => setTick((n) => n + 1);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const { data } = await sb.from("classes").select("*").order("created_at", { ascending: false });
      if (!cancelled) { setClasses((data ?? []) as Class[]); setLoading(false); }
    };
    run();
    return () => { cancelled = true; };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const labels = {
    title:    locale === "ko" ? "수업 관리"      : "Управление занятиями",
    subtitle: locale === "ko" ? "클래스 개설·수정·삭제" : "Создание и редактирование классов",
    add:      locale === "ko" ? "+ 수업 추가"    : "+ Добавить",
    save:     locale === "ko" ? "저장"           : "Сохранить",
    saving:   locale === "ko" ? "저장 중…"       : "Сохранение…",
    cancel:   locale === "ko" ? "취소"           : "Отмена",
    students: locale === "ko" ? "정원"           : "Мест",
    price:    locale === "ko" ? "가격 (USD)"     : "Цена (USD)",
    active:   locale === "ko" ? "활성"           : "Активно",
    inactive: locale === "ko" ? "비활성"         : "Неактивно",
    loading:  locale === "ko" ? "불러오는 중…"   : "Загрузка…",
  };

  const openCreate = () => {
    setForm({ title: "", description: "", max_students: "4", price_usd: "40", is_active: true });
    setEditing(null);
    setFormErr(null);
    setMode("create");
  };

  const openEdit = (c: Class) => {
    setForm({
      title:        c.title,
      description:  c.description ?? "",
      max_students: String(c.max_students),
      price_usd:    String(c.price_usd),
      is_active:    c.is_active,
    });
    setEditing(c);
    setFormErr(null);
    setMode("edit");
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setFormErr(locale === "ko" ? "수업 이름을 입력하세요." : "Введите название.");
      return;
    }
    setSaving(true);
    setFormErr(null);
    try {
      const payload = {
        title:        form.title.trim(),
        description:  form.description.trim() || null,
        tutor_id:     user!.id,
        max_students: Number(form.max_students),
        price_usd:    Number(form.price_usd),
        is_active:    form.is_active,
      };
      if (mode === "create") {
        const { error: e } = await sb.from("classes").insert(payload);
        if (e) throw e;
      } else if (editing) {
        const { error: e } = await sb.from("classes").update(payload).eq("id", editing.id);
        if (e) throw e;
      }
      setMode("closed");
      fetchClasses();
    } catch (e: unknown) {
      setFormErr((e as Error)?.message ?? "저장 실패");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(locale === "ko" ? "수업을 삭제하시겠습니까?" : "Удалить класс?")) return;
    await sb.from("classes").delete().eq("id", id);
    fetchClasses();
  };

  const toggleActive = async (c: Class) => {
    await sb.from("classes").update({ is_active: !c.is_active }).eq("id", c.id);
    fetchClasses();
  };

  return (
    <div className="flex flex-col flex-1">
      <AdminHeader
        title={labels.title}
        subtitle={labels.subtitle}
        action={
          <button type="button" onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold">
            {labels.add}
          </button>
        }
      />

      <div className="p-6 flex flex-col gap-3">
        {loading && <p className="text-sm text-foreground/35">{labels.loading}</p>}

        {classes.map((c) => (
          <div key={c.id}
            className="p-4 rounded-2xl bg-surface shadow-[0_2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.4)] flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground truncate">{c.title}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  c.is_active ? "bg-primary/10 text-primary" : "bg-foreground/8 text-foreground/40"
                }`}>
                  {c.is_active ? labels.active : labels.inactive}
                </span>
              </div>
              <span className="text-xs text-foreground/50">
                {labels.students}: {c.max_students} · ${c.price_usd}/월
              </span>
              {c.description && (
                <span className="text-xs text-foreground/40 truncate">{c.description}</span>
              )}
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => toggleActive(c)}
                className="px-3 py-1.5 rounded-lg bg-foreground/6 text-foreground/60 text-xs">
                {c.is_active ? "⏸" : "▶"}
              </button>
              <button type="button" onClick={() => openEdit(c)}
                className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs">
                ✏️
              </button>
              <button type="button" onClick={() => handleDelete(c.id)}
                className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-xs">
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 폼 모달 */}
      {mode !== "closed" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setMode("closed")}>
          <div className="w-full max-w-sm bg-surface rounded-2xl p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-foreground">
              {mode === "create" ? (locale === "ko" ? "수업 추가" : "Новый класс")
                : (locale === "ko" ? "수업 수정" : "Редактировать класс")}
            </h3>

            {[
              { key: "title",       label: locale === "ko" ? "수업 이름" : "Название",    type: "text" },
              { key: "description", label: locale === "ko" ? "설명 (선택)" : "Описание",  type: "text" },
              { key: "price_usd",   label: labels.price,                                   type: "number" },
            ].map(({ key, label, type }) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs text-foreground/50">{label}</label>
                <input type={type} value={form[key as keyof typeof form] as string}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground outline-none" />
              </div>
            ))}

            <div className="flex flex-col gap-1">
              <label className="text-xs text-foreground/50">{labels.students}</label>
              <select value={form.max_students}
                onChange={(e) => setForm((f) => ({ ...f, max_students: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-background border border-border text-sm text-foreground outline-none">
                <option value="1">1:1</option>
                <option value="4">1:4</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={form.is_active}
                onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} />
              {labels.active}
            </label>

            {formErr && <p className="text-xs text-red-400">{formErr}</p>}

            <div className="flex gap-2">
              <button type="button" onClick={handleSave} disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50">
                {saving ? labels.saving : labels.save}
              </button>
              <button type="button" onClick={() => setMode("closed")}
                className="flex-1 py-2.5 rounded-xl bg-primary/10 text-primary text-sm">
                {labels.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
