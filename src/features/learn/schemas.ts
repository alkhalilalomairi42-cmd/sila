import { z } from "zod";
import { ar } from "@/i18n/ar";
import { AGE_BANDS, OPTION_COUNT, PRACTICE_KINDS } from "./age-bands";

const errors = ar.learn.errors;

export const ageBandSchema = z.enum(AGE_BANDS, errors.ageBandInvalid);

export const answerSchema = z.object({
  kind: z.enum(PRACTICE_KINDS),
  // Radio inputs submit text; a missing choice arrives as "".
  choice: z
    .string()
    .regex(/^\d$/, errors.choiceRequired)
    .transform(Number)
    .refine((choice) => choice < OPTION_COUNT, errors.choiceRequired),
});

/*
 * The shape of what `get_daily_practice()` returns. The database sends
 * JSON, which TypeScript cannot check, so it is validated here before
 * the rest of the app relies on it.
 */
const answerResultSchema = z.object({
  choice: z.number().int(),
  is_correct: z.boolean(),
  correct_choice: z.number().int(),
  explanation: z.string().optional(),
});

const questionSchema = z.object({
  passage: z.string().optional(),
  question: z.string(),
  options: z.array(z.string()).length(OPTION_COUNT),
  answer: answerResultSchema.nullable(),
});

export const dailyPracticeSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("needs_age_band") }),
  z.object({ status: z.literal("no_content") }),
  z.object({
    status: z.literal("ready"),
    age_band: z.enum(AGE_BANDS),
    points_per_correct_answer: z.number().int(),
    reading: questionSchema,
    math: questionSchema,
  }),
]);
