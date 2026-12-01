import { Card } from "@/components/ui/card";
import { ar } from "@/i18n/ar";
import type { Challenge } from "../queries";
import { SubmitForm } from "./submit-form";
import { SubmittedPanel } from "./submitted-panel";

const t = ar.challenges;

/** One challenge: the offer, and either the submit form or the submitted state. */
export const ChallengeCard = ({ challenge }: { challenge: Challenge }) => (
  <Card className="grid gap-3">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-semibold">{challenge.title}</h2>
        <p className="text-[13px] text-muted-foreground">
          {challenge.companyName} · {challenge.companySector}
        </p>
      </div>
      <span
        className={
          challenge.isOpen
            ? "shrink-0 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary"
            : "shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
        }
      >
        {challenge.isOpen ? t.deadline(challenge.daysLeft) : t.closed}
      </span>
    </div>

    <p className="text-sm text-muted-foreground">{challenge.brief}</p>

    <p className="flex items-center gap-1.5 text-sm font-medium text-accent">
      <span className="text-muted-foreground">{t.reward}:</span>
      {challenge.rewardLabel}
    </p>

    {challenge.submission ? (
      <SubmittedPanel submission={challenge.submission} />
    ) : challenge.isOpen ? (
      <details>
        <summary className="cursor-pointer text-sm font-medium text-primary">
          {t.form.heading}
        </summary>
        <div className="pt-3">
          <SubmitForm challengeId={challenge.id} />
        </div>
      </details>
    ) : null}
  </Card>
);
