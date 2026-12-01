import { z } from "zod";

/** The child age bands — the two younger bands only. */
export const CHILD_BANDS = ["7-9", "10-12"] as const;
export type ChildBand = (typeof CHILD_BANDS)[number];

export type AddChildField = "displayName" | "band";
export type EditChildField = "displayName" | "band" | "weekday" | "weekend";

const name = z.string().trim().min(1, "أدخل اسم الطفل.").max(60, "الاسم طويل جداً.");
const band = z.enum(CHILD_BANDS, "اختر الفئة العمرية.");
const minutes = z.coerce
  .number({ message: "أدخل رقماً." })
  .int("أدخل رقماً صحيحاً.")
  .min(0, "لا يقل عن صفر.")
  .max(1440, "لا يزيد عن ١٤٤٠ دقيقة.");

export const addChildSchema = z.object({ displayName: name, band });

export const editChildSchema = z.object({
  childId: z.string().uuid(),
  displayName: name,
  band,
  weekday: minutes,
  weekend: minutes,
});

export const removeChildSchema = z.object({ childId: z.string().uuid() });
