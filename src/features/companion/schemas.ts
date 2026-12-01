import { z } from "zod";

export type MessageField = "message";

/** One message a member sends to the companion. */
export const messageSchema = z
  .string()
  .trim()
  .min(1, "اكتب رسالتك أولاً.")
  .max(2000, "الرسالة طويلة جداً.");
