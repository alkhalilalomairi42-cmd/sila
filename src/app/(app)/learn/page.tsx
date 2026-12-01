import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { LessonCard } from "@/features/awareness/components/lesson-card";
import { getAwarenessLessons, getValuesLessons } from "@/features/awareness/queries";
import { CertificateList } from "@/features/certificates/components/certificate-list";
import { getCertificates } from "@/features/certificates/queries";
import { AgeBandForm } from "@/features/learn/components/age-band-form";
import { PracticeQuestion } from "@/features/learn/components/practice-question";
import { getDailyPractice } from "@/features/learn/queries";
import { getPointsTotals } from "@/features/points/queries";
import { ar } from "@/i18n/ar";
import { requireTeen } from "@/lib/dal/session";

const t = ar.learn;
const ta = ar.awareness;
const tv = ar.values;
const tc = ar.certificates;

export const metadata: Metadata = { title: t.title };

const HEADINGS = { reading: t.reading, math: t.math } as const;

const LearnPage = async () => {
  const teen = await requireTeen();
  const [practice, pointsTotals, awareness, values, certificates] = await Promise.all([
    getDailyPractice(),
    getPointsTotals(),
    getAwarenessLessons(),
    getValuesLessons(),
    getCertificates(teen.id),
  ]);

  if (practice.status === "needs_age_band") {
    return (
      <>
        <PageHeader title={t.title} />
        <Card className="grid gap-4">
          <div>
            <h2 className="text-[15px] font-semibold">{t.ageBand.heading}</h2>
            <p className="text-sm text-muted-foreground">{t.ageBand.body}</p>
          </div>
          <AgeBandForm submitLabel={t.ageBand.submit} />
        </Card>
      </>
    );
  }

  if (practice.status === "no_content") {
    return (
      <>
        <PageHeader title={t.title} />
        <Card>
          <p className="py-4 text-center text-sm text-muted-foreground">{t.noContent}</p>
        </Card>
      </>
    );
  }

  const isDone = practice.questions.every((question) => question.answer !== null);

  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />

      <Card className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{t.points}</p>
          <p className="text-[13px] text-muted-foreground">
            {t.pointsNote(practice.pointsPerCorrectAnswer)}
          </p>
        </div>
        <p className="text-2xl font-bold tabular-nums text-primary">
          {pointsTotals.get(teen.id) ?? 0}
        </p>
      </Card>

      {practice.questions.map((question) => (
        <Card key={question.kind} className="grid gap-3">
          <h2 className="text-[15px] font-semibold">{HEADINGS[question.kind]}</h2>
          <PracticeQuestion
            question={question}
            pointsPerCorrectAnswer={practice.pointsPerCorrectAnswer}
          />
        </Card>
      ))}

      {isDone ? <p className="text-center text-sm text-muted-foreground">{t.doneToday}</p> : null}

      {awareness.status === "ready" && awareness.lessons.length > 0 ? (
        <section className="grid gap-3">
          <div className="pt-2">
            <h2 className="text-[17px] font-bold">{ta.title}</h2>
            <p className="text-sm text-muted-foreground">{ta.subtitle}</p>
          </div>
          {awareness.lessons.every((lesson) => lesson.completion) ? (
            <p className="text-sm text-success">{ta.allDone}</p>
          ) : null}
          {awareness.lessons.map((lesson) => (
            <Card key={lesson.id}>
              <LessonCard lesson={lesson} pointsPerLesson={awareness.pointsPerLesson} />
            </Card>
          ))}
        </section>
      ) : null}

      {values.status === "ready" && values.lessons.length > 0 ? (
        <section className="grid gap-3">
          <div className="pt-2">
            <h2 className="text-[17px] font-bold">{tv.title}</h2>
            <p className="text-sm text-muted-foreground">{tv.subtitle}</p>
          </div>
          {values.lessons.every((lesson) => lesson.completion) ? (
            <p className="text-sm text-success">{tv.allDone}</p>
          ) : null}
          {values.lessons.map((lesson) => (
            <Card key={lesson.id}>
              <LessonCard lesson={lesson} pointsPerLesson={values.pointsPerLesson} />
            </Card>
          ))}
        </section>
      ) : null}

      <section className="grid gap-3">
        <div className="pt-2">
          <h2 className="text-[17px] font-bold">{tc.title}</h2>
          <p className="text-sm text-muted-foreground">{tc.subtitle}</p>
        </div>
        <Card>
          <CertificateList earned={certificates.earned} all={certificates.all} />
        </Card>
      </section>

      <details className="text-sm">
        <summary className="cursor-pointer py-2 text-muted-foreground">
          {t.ageBand.change} · {t.ageBand.current(practice.ageBand)}
        </summary>
        <Card className="mt-2 grid gap-3">
          <p className="text-[13px] text-muted-foreground">{t.ageBand.changeNote}</p>
          <AgeBandForm current={practice.ageBand} submitLabel={t.ageBand.save} />
        </Card>
      </details>
    </>
  );
};

export default LearnPage;
