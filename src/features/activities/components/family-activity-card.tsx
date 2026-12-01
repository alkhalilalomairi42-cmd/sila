import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ar } from "@/i18n/ar";
import type { FamilyActivity } from "../queries";

const t = ar.activities;

/** The day's shared, off-screen family activity suggestion. */
export const FamilyActivityCard = ({ activity }: { activity: FamilyActivity }) => (
  <Card className="grid gap-1.5 bg-accent-soft">
    <p className="flex items-center gap-1.5 text-xs font-semibold text-accent">
      <Sparkles className="size-4" aria-hidden="true" />
      {t.title}
    </p>
    <h3 className="text-[15px] font-semibold">{activity.title}</h3>
    <p className="text-sm text-muted-foreground">{activity.body}</p>
  </Card>
);
