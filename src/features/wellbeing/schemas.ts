import { z } from "zod";

export type LimitField = "weekday" | "weekend";

const minutes = z.coerce
  .number({ message: "أدخل رقماً." })
  .int("أدخل رقماً صحيحاً.")
  .min(0, "لا يقل عن صفر.")
  .max(1440, "لا يزيد عن ١٤٤٠ دقيقة (٢٤ ساعة).");

/** A parent's agreed daily screen-time limit for one teen. */
export const limitSchema = z.object({
  teenId: z.string().uuid(),
  weekday: minutes,
  weekend: minutes,
});
