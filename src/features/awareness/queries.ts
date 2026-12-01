import "server-only";

import { createClient } from "@/lib/supabase/server";
import { awarenessSchema } from "./schemas";

export type LessonCompletion = {
  choice: number;
  isCorrect: boolean;
  correctChoice: number;
  explanation: string;
};

export type AwarenessLesson = {
  id: string;
  topic: string;
  title: string;
  body: string;
  question: string;
  options: string[];
  outcome: string | null;
  completion: LessonCompletion | null;
};

export type AwarenessView =
  | { status: "needs_age_band" }
  | { status: "ready"; pointsPerLesson: number; lessons: AwarenessLesson[] };

const toView = (data: unknown): AwarenessView => {
  const parsed = awarenessSchema.parse(data);
  if (parsed.status !== "ready") return parsed;

  return {
    status: "ready",
    pointsPerLesson: parsed.points_per_lesson,
    lessons: parsed.lessons.map((lesson) => ({
      id: lesson.id,
      topic: lesson.topic,
      title: lesson.title,
      body: lesson.body,
      question: lesson.question,
      options: lesson.options,
      outcome: lesson.outcome ?? null,
      completion: lesson.completion && {
        choice: lesson.completion.choice,
        isCorrect: lesson.completion.is_correct,
        correctChoice: lesson.completion.correct_choice,
        explanation: lesson.completion.explanation,
      },
    })),
  };
};

/** The digital-awareness lessons for the signed-in teen's age band. */
export const getAwarenessLessons = async (): Promise<AwarenessView> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_awareness_lessons");
  if (error) throw new Error(`Could not load the awareness lessons: ${error.message}`);
  return toView(data);
};

/** The values / identity lessons for the signed-in teen's age band. */
export const getValuesLessons = async (): Promise<AwarenessView> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_values_lessons");
  if (error) throw new Error(`Could not load the values lessons: ${error.message}`);
  return toView(data);
};
