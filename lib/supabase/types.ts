/**
 * Sofia 프로젝트 Supabase Database 타입 정의
 * 실제 스키마 배포 후: `pnpm supabase gen types typescript --linked > lib/supabase/types.ts` 로 자동 갱신
 */

export type UserRole = "STUDENT" | "TUTOR" | "DIRECTOR" | "DEVELOPER";
export type LessonStatus = "scheduled" | "live" | "done" | "cancelled";
export type EnrollmentStatus = "active" | "expired" | "cancelled";

export interface Database {
  public: {
    Tables: {
      /** 유저 프로필 (auth.users 와 1:1 연결) */
      profiles: {
        Row: {
          id: string;              // auth.users.id (UUID)
          name: string;
          email: string;
          role: UserRole;
          preferred_lang: "ko" | "ru";
          avatar_url: string | null;
          telegram_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["profiles"]["Row"], "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };

      /** 수업 클래스 */
      classes: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          tutor_id: string;        // profiles.id
          max_students: number;    // 1(1:1) or 4(소그룹)
          price_usd: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["classes"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["classes"]["Insert"]>;
      };

      /** 수강권 — 학생 ↔ 클래스 */
      enrollments: {
        Row: {
          id: string;
          student_id: string;      // profiles.id
          class_id: string;        // classes.id
          status: EnrollmentStatus;
          paid_usd: number;
          expires_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["enrollments"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["enrollments"]["Insert"]>;
      };

      /** 수업 스케줄 (예약된 수업 1건) */
      schedules: {
        Row: {
          id: string;
          class_id: string;        // classes.id
          tutor_id: string;        // profiles.id
          starts_at: string;       // ISO 8601
          ends_at: string;
          status: LessonStatus;
          livekit_room: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["schedules"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["schedules"]["Insert"]>;
      };

      /** 채팅 메시지 (Supabase Realtime) */
      messages: {
        Row: {
          id: string;
          schedule_id: string;     // schedules.id
          sender_id: string;       // profiles.id
          body: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["messages"]["Row"], "id" | "created_at">;
        Update: never;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: UserRole;
      lesson_status: LessonStatus;
      enrollment_status: EnrollmentStatus;
    };
  };
}

/** 편의 타입 — Row 직접 참조용 */
export type Profile     = Database["public"]["Tables"]["profiles"]["Row"];
export type Class       = Database["public"]["Tables"]["classes"]["Row"];
export type Enrollment  = Database["public"]["Tables"]["enrollments"]["Row"];
export type Schedule    = Database["public"]["Tables"]["schedules"]["Row"];
export type Message     = Database["public"]["Tables"]["messages"]["Row"];
