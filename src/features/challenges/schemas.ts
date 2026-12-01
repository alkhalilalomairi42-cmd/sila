import { z } from "zod";
import { ar } from "@/i18n/ar";

const errors = ar.challenges.errors;

/** Only http(s) links are accepted, so a submission URL is safe to open. */
const workUrl = z
  .string()
  .trim()
  .min(1, errors.urlRequired)
  .max(500, errors.urlTooLong)
  .refine((value) => /^https?:\/\/\S+$/i.test(value), errors.urlInvalid);

export const submitSchema = z.object({
  challengeId: z.uuid(),
  workUrl,
  note: z
    .string()
    .trim()
    .max(500, errors.noteTooLong)
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export const editSubmissionSchema = z.object({
  submissionId: z.uuid(),
  workUrl,
});

export const submissionIdSchema = z.uuid();

export type SubmitField = "workUrl" | "note";
export type EditField = "workUrl";
