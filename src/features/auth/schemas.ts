import { z } from "zod";
import { ar } from "@/i18n/ar";

const errors = ar.auth.errors;

const email = z.email(errors.emailInvalid);

export const signInSchema = z.object({
  email,
  // Only presence is checked on sign-in: the rules below may be stricter
  // than the ones an existing password was created under.
  password: z.string().min(1, errors.invalidCredentials),
});

export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, errors.displayNameRequired)
    .max(40, errors.displayNameTooLong),
  email,
  // 72 bytes is the most that bcrypt, which stores the password, will read.
  password: z.string().min(8, errors.passwordTooShort).max(72, errors.passwordTooLong),
  role: z.enum(["teen", "parent"], errors.roleRequired),
});

export type SignInField = keyof z.infer<typeof signInSchema>;
export type SignUpField = keyof z.infer<typeof signUpSchema>;
