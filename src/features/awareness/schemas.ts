import { z } from "zod";

export const OPTION_COUNT = 3;

/** The shape of what `get_awareness_lessons()` returns (validated JSON). */
const completionSchema = z.object({
  choice: z.number().int(),
  is_correct: z.boolean(),
  correct_choice: z.number().int(),
  explanation: z.string(),
});

const lessonSchema = z.object({
  id: z.string(),
  topic: z.string(),
  title: z.string(),
  body: z.string(),
  question: z.string(),
  options: z.array(z.string()).length(OPTION_COUNT),
  outcome: z.string().nullable().optional(),
  completion: completionSchema.nullable(),
});

export const awarenessSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("needs_age_band") }),
  z.object({
    status: z.literal("ready"),
    points_per_lesson: z.number().int(),
    lessons: z.array(lessonSchema),
  }),
]);

export const completeSchema = z.object({
  lessonId: z.string().uuid(),
  choice: z
    .string()
    .regex(/^\d$/, "اختر إجابة.")
    .transform(Number)
    .refine((choice) => choice < OPTION_COUNT, "اختر إجابة."),
});
