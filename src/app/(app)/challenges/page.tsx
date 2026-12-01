import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { getCareerPaths } from "@/features/careers/queries";
import { ChallengeCard } from "@/features/challenges/components/challenge-card";
import { getChallenges } from "@/features/challenges/queries";
import { ar } from "@/i18n/ar";
import { requireTeen } from "@/lib/dal/session";

const t = ar.challenges;
const tcar = ar.careers;

export const metadata: Metadata = { title: t.title };

/**
 * The shared opportunity board. Open challenges first, each showing the
 * teen's own submission state. Closed ones stay visible for reference.
 */
const ChallengesPage = async () => {
  const teen = await requireTeen();
  const [challenges, careers] = await Promise.all([getChallenges(teen.id), getCareerPaths()]);
  const open = challenges.filter((challenge) => challenge.isOpen);
  const closed = challenges.filter((challenge) => !challenge.isOpen);

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <p className="rounded-lg bg-warning-soft px-3 py-2 text-[13px] text-warning">{t.disclaimer}</p>

      {open.length === 0 ? (
        <Card>
          <p className="py-4 text-center text-sm text-muted-foreground">{t.empty}</p>
        </Card>
      ) : (
        open.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} />)
      )}

      {closed.map((challenge) => (
        <ChallengeCard key={challenge.id} challenge={challenge} />
      ))}

      {careers.length > 0 ? (
        <section className="grid gap-3">
          <div className="pt-2">
            <h2 className="text-[17px] font-bold">{tcar.title}</h2>
            <p className="text-sm text-muted-foreground">{tcar.subtitle}</p>
          </div>
          {careers.map((path) => (
            <Card key={path.title} className="grid gap-1">
              <p className="text-xs font-medium text-accent">{path.sector}</p>
              <h3 className="text-[15px] font-semibold">{path.title}</h3>
              <p className="text-sm text-muted-foreground">{path.body}</p>
            </Card>
          ))}
        </section>
      ) : null}
    </>
  );
};

export default ChallengesPage;
