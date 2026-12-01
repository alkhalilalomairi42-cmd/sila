import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { AgeBand, PracticeKind } from "./age-bands";
import { dailyPracticeSchema } from "./schemas";

export type AnswerResult = {
  choice: number;
  isCorrect: boolean;
  correctChoice: number;
  explanation?: string;
};

export type PracticeQuestion = {
  kind: PracticeKind;
  /** The text to read before the question. Reading questions only. */
  passage?: string;
  question: string;
  options: string[];
  /** Null until the teen has answered. */
  answer: AnswerResult | null;
};

export type DailyPractice =
  | { status: "needs_age_band" }
  | { status: "no_content" }
  | {
      status: "ready";
      ageBand: AgeBand;
      pointsPerCorrectAnswer: number;
      questions: PracticeQuestion[];
    };

/** Today's practice for the signed-in teen. */
export const getDailyPractice = async (): Promise<DailyPractice> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_daily_practice");
  if (error) throw new Error(`Could not load today's practice: ${error.message}`);

  const practice = dailyPracticeSchema.parse(data);
  if (practice.status !== "ready") return practice;

  const toQuestion = (kind: PracticeKind): PracticeQuestion => {
    const { answer, ...question } = practice[kind];
    return {
      kind,
      ...question,
      answer: answer && {
        choice: answer.choice,
        isCorrect: answer.is_correct,
        correctChoice: answer.correct_choice,
        explanation: answer.explanation,
      },
    };
  };

  return {
    status: "ready",
    ageBand: practice.age_band,
    pointsPerCorrectAnswer: practice.points_per_correct_answer,
    questions: [toQuestion("reading"), toQuestion("math")],
  };
};

export type PracticeResult = { answered: number; correct: number };

/**
 * How each teen did in the practice of one day, keyed by teen id. Teens
 * who have not answered anything are absent. Row-level security decides
 * whose results come back.
 */
export const getPracticeResultsForDay = async (
  date: string,
): Promise<Map<string, PracticeResult>> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("practice_answers")
    .select("teen_id, is_correct")
    .eq("practice_date", date);

  if (error) throw new Error(`Could not load the practice results: ${error.message}`);

  const results = new Map<string, PracticeResult>();
  for (const row of data) {
    const result = results.get(row.teen_id) ?? { answered: 0, correct: 0 };
    result.answered += 1;
    if (row.is_correct) result.correct += 1;
    results.set(row.teen_id, result);
  }
  return results;
};
