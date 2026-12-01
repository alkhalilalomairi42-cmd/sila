import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { signOut } from "@/features/auth/actions";
import { CreateFamilyForm } from "@/features/family/components/create-family-form";
import { JoinFamilyForm } from "@/features/family/components/join-family-form";
import { ar } from "@/i18n/ar";
import { homePathFor, requireProfile } from "@/lib/dal/session";

const t = ar.onboarding;

export const metadata: Metadata = { title: t.create.heading };

/**
 * The step between signing up and using the app: a parent creates the
 * family (or joins the other parent's), a teen joins with the family code.
 */
const OnboardingPage = async () => {
  const profile = await requireProfile();
  if (profile.familyId) redirect(homePathFor(profile));

  const isParent = profile.role === "parent";

  return (
    <main className="mx-auto grid max-w-md gap-4 p-5">
      <div className="flex items-center justify-between">
        <Logo />
        <form action={signOut}>
          <SubmitButton variant="ghost" size="sm">
            {ar.common.signOut}
          </SubmitButton>
        </form>
      </div>
      <PageHeader title={t.title(profile.displayName)} />

      {isParent ? (
        <Card className="grid gap-4">
          <div>
            <h2 className="text-[15px] font-semibold">{t.create.heading}</h2>
            <p className="text-sm text-muted-foreground">{t.create.body}</p>
          </div>
          <CreateFamilyForm />
        </Card>
      ) : null}

      <Card className="grid gap-4">
        <div>
          <h2 className="text-[15px] font-semibold">
            {isParent ? t.join.headingParent : t.join.headingTeen}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isParent ? t.join.bodyParent : t.join.bodyTeen}
          </p>
        </div>
        <JoinFamilyForm variant={isParent ? "secondary" : "primary"} />
      </Card>
    </main>
  );
};

export default OnboardingPage;
