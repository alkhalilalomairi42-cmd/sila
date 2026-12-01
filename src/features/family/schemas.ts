import { z } from "zod";
import { ar } from "@/i18n/ar";

const errors = ar.onboarding.errors;

export const createFamilySchema = z.object({
  name: z.string().trim().min(1, errors.nameRequired).max(60, errors.nameTooLong),
});

export const joinFamilySchema = z.object({
  code: z.string().trim().min(1, errors.codeRequired).max(40, errors.invalidCode),
});

export type CreateFamilyField = keyof z.infer<typeof createFamilySchema>;
export type JoinFamilyField = keyof z.infer<typeof joinFamilySchema>;
