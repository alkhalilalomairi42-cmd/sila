/**
 * Types of the `public` schema, in the format produced by
 * `supabase gen types typescript`.
 *
 * Written by hand from supabase/migrations until a Supabase project is
 * linked; from then on regenerate it with `npm run db:types` after every
 * migration instead of editing it.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      families: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          display_name: string;
          family_id: string | null;
          age_band: Database["public"]["Enums"]["age_band"] | null;
          created_at: string;
        };
        Insert: never;
        Update: {
          display_name?: string;
          age_band?: Database["public"]["Enums"]["age_band"] | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_family_id_fkey";
            columns: ["family_id"];
            isOneToOne: false;
            referencedRelation: "families";
            referencedColumns: ["id"];
          },
        ];
      };
      tasks: {
        Row: {
          id: string;
          teen_id: string;
          title: string;
          category: Database["public"]["Enums"]["task_category"];
          task_date: string;
          scheduled_time: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          title: string;
          category: Database["public"]["Enums"]["task_category"];
          task_date: string;
          scheduled_time: string;
        };
        Update: {
          title?: string;
          category?: Database["public"]["Enums"]["task_category"];
          task_date?: string;
          scheduled_time?: string;
          completed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tasks_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      practice_answers: {
        Row: {
          teen_id: string;
          practice_date: string;
          kind: Database["public"]["Enums"]["practice_kind"];
          set_id: string;
          choice: number;
          is_correct: boolean;
          answered_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "practice_answers_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      challenges: {
        Row: {
          id: string;
          company_name: string;
          company_sector: string;
          title: string;
          brief: string;
          reward_label: string;
          reward_points: number;
          deadline: string;
          status: Database["public"]["Enums"]["challenge_status"];
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      challenge_submissions: {
        Row: {
          id: string;
          challenge_id: string;
          teen_id: string;
          work_url: string;
          note: string | null;
          status: Database["public"]["Enums"]["submission_status"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          challenge_id: string;
          work_url: string;
          note?: string | null;
        };
        Update: {
          work_url?: string;
          note?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "challenge_submissions_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "challenge_submissions_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      point_events: {
        Row: {
          id: string;
          teen_id: string;
          source: Database["public"]["Enums"]["point_source"];
          amount: number;
          reason: string;
          earned_on: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "point_events_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      agent_conversations: {
        Row: {
          id: string;
          owner_id: string;
          created_at: string;
          last_message_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "agent_conversations_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      agent_messages: {
        Row: {
          id: string;
          conversation_id: string;
          author: Database["public"]["Enums"]["message_author"];
          content: string;
          created_at: string;
        };
        Insert: {
          conversation_id: string;
          author: Database["public"]["Enums"]["message_author"];
          content: string;
        };
        Update: never;
        Relationships: [
          {
            foreignKeyName: "agent_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "agent_conversations";
            referencedColumns: ["id"];
          },
        ];
      };
      screen_limits: {
        Row: {
          teen_id: string;
          weekday_minutes: number;
          weekend_minutes: number;
          updated_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "screen_limits_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      digital_lessons: {
        Row: {
          id: string;
          age_band: Database["public"]["Enums"]["age_band"];
          track: string;
          position: number;
          topic: string;
          title: string;
          body: string;
          question: string;
          options: string[];
          answer: number;
          explanation: string;
          outcome: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      digital_lesson_completions: {
        Row: {
          teen_id: string;
          lesson_id: string;
          choice: number;
          is_correct: boolean;
          completed_on: string;
          answered_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "digital_lesson_completions_teen_id_fkey";
            columns: ["teen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      family_activities: {
        Row: {
          id: string;
          position: number;
          title: string;
          body: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      children: {
        Row: {
          id: string;
          family_id: string;
          display_name: string;
          age_band: Database["public"]["Enums"]["age_band"];
          weekday_minutes: number;
          weekend_minutes: number;
          created_by: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "children_family_id_fkey";
            columns: ["family_id"];
            isOneToOne: false;
            referencedRelation: "families";
            referencedColumns: ["id"];
          },
        ];
      };
      career_paths: {
        Row: {
          id: string;
          position: number;
          sector: string;
          title: string;
          body: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      create_family: {
        Args: { family_name: string };
        Returns: string;
      };
      join_family: {
        Args: { invite_code: string };
        Returns: string;
      };
      get_family_invite_code: {
        Args: Record<never, never>;
        Returns: string;
      };
      rotate_family_invite_code: {
        Args: Record<never, never>;
        Returns: string;
      };
      get_daily_practice: {
        Args: Record<never, never>;
        Returns: Json;
      };
      answer_daily_practice: {
        Args: {
          question_kind: Database["public"]["Enums"]["practice_kind"];
          chosen_option: number;
        };
        Returns: boolean;
      };
      points_totals: {
        Args: Record<never, never>;
        Returns: { teen_id: string; total: number }[];
      };
      companion_conversation: {
        Args: Record<never, never>;
        Returns: string;
      };
      set_screen_limit: {
        Args: { teen: string; weekday: number; weekend: number };
        Returns: undefined;
      };
      weekly_report: {
        Args: Record<never, never>;
        Returns: {
          teen_id: string;
          display_name: string;
          this_points: number;
          last_points: number;
          this_practice: number;
          last_practice: number;
          this_correct: number;
          last_correct: number;
          this_tasks: number;
          last_tasks: number;
          this_challenges: number;
          last_challenges: number;
        }[];
      };
      get_awareness_lessons: {
        Args: Record<never, never>;
        Returns: Json;
      };
      get_values_lessons: {
        Args: Record<never, never>;
        Returns: Json;
      };
      complete_awareness_lesson: {
        Args: { lesson: string; chosen: number };
        Returns: boolean;
      };
      add_child: {
        Args: { child_name: string; band: Database["public"]["Enums"]["age_band"] };
        Returns: string;
      };
      update_child: {
        Args: {
          child: string;
          child_name: string;
          band: Database["public"]["Enums"]["age_band"];
          weekday: number;
          weekend: number;
        };
        Returns: undefined;
      };
      remove_child: {
        Args: { child: string };
        Returns: undefined;
      };
      impact_summary: {
        Args: Record<never, never>;
        Returns: {
          teen_id: string;
          display_name: string;
          total_points: number;
          total_lessons: number;
          total_tasks: number;
          total_challenges: number;
        }[];
      };
    };
    Enums: {
      user_role: "teen" | "parent";
      task_category: "study" | "home" | "sport" | "play" | "prayer";
      age_band: "7-9" | "10-12" | "13-14" | "15-16" | "17-19";
      practice_kind: "reading" | "math";
      point_source: "learning" | "achievement" | "innovation";
      challenge_status: "open" | "closed";
      submission_status: "submitted" | "shortlisted" | "winner" | "not_selected";
      message_author: "user" | "assistant";
    };
    CompositeTypes: Record<never, never>;
  };
};

export type Tables<Name extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][Name]["Row"];

export type Enums<Name extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][Name];
