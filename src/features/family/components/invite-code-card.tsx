import { Card } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { rotateInviteCode } from "../actions";
import { formatInviteCode } from "../invite-code";

const t = ar.family.invite;

export const InviteCodeCard = ({ code }: { code: string }) => (
  <Card className="grid gap-3">
    <div>
      <h2 className="text-[15px] font-semibold">{t.heading}</h2>
      <p className="text-sm text-muted-foreground">{t.body}</p>
    </div>
    <p
      dir="ltr"
      className="rounded-xl bg-primary-soft py-3 text-center font-mono text-2xl font-semibold tracking-[0.2em] text-primary select-all"
    >
      {formatInviteCode(code)}
    </p>
    <form action={rotateInviteCode} className="grid gap-1.5">
      <SubmitButton size="sm" className="justify-self-start">
        {t.rotate}
      </SubmitButton>
      <p className="text-[13px] text-muted-foreground">{t.rotateHint}</p>
    </form>
  </Card>
);
