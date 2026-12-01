"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils/cn";
import { completeLesson } from "../actions";
import type { AwarenessLesson } from "../queries";

const t = ar.awareness;

const OPTION_CLASSES = "flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm";

type Props = { lesson: AwarenessLesson; pointsPerLesson: number };

/** One awareness lesson: its text, then a quick check — a form until answered. */
export const LessonCard = ({ lesson, pointsPerLesson }: Props) => {
  const [state, formAction] = useActionState<ActionState<"choice">, FormData>(completeLesson, IDLE);
  const error = state.status === "error" ? state : undefined;
  const { completion } = lesson;

  return (
    <div className="grid gap-3">
      <div>
        <p className="text-xs font-medium text-accent">{lesson.topic}</p>
        <h3 className="text-[15px] font-semibold">{lesson.title}</h3>
        {lesson.outcome ? (
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            {t.outcome}: {lesson.outcome}
          </p>
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{lesson.body}</p>
      <p className="text-sm font-medium">{lesson.question}</p>

      {completion ? (
        <>
          <ul className="grid gap-2">
            {lesson.options.map((option, index) => {
              const isCorrect = index === completion.correctChoice;
              const isWrongChoice = index === completion.choice && !completion.isCorrect;
              return (
                <li
                  key={option}
                  className={cn(
                    OPTION_CLASSES,
                    "justify-between",
                    isCorrect && "border-transparent bg-success-soft font-medium text-success",
                    isWrongChoice && "border-transparent bg-danger-soft text-danger",
                    !isCorrect && !isWrongChoice && "border-border text-muted-foreground",
                  )}
                >
                  <span>{option}</span>
                  {isCorrect || isWrongChoice ? (
                    <span className="shrink-0 text-xs">
                      {isCorrect ? t.rightAnswer : t.yourChoice}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p
            role="status"
            className={cn("text-sm", completion.isCorrect ? "text-success" : "text-muted-foreground")}
          >
            {completion.isCorrect ? t.correct(pointsPerLesson) : t.incorrect}
          </p>
          <p className="text-sm text-muted-foreground">{completion.explanation}</p>
        </>
      ) : (
        <form action={formAction} className="grid gap-3">
          <input type="hidden" name="lessonId" value={lesson.id} />
          <fieldset className="grid gap-2">
            <legend className="sr-only">{lesson.question}</legend>
            {lesson.options.map((option, index) => (
              <label
                key={option}
                className={cn(
                  OPTION_CLASSES,
                  "cursor-pointer border-border-strong bg-card",
                  "has-checked:border-primary has-checked:bg-primary-soft",
                )}
              >
                <input type="radio" name="choice" value={index} required className="accent-primary" />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
          <FormMessage message={error?.message ?? error?.fieldErrors?.choice} />
          <SubmitButton variant="primary">{t.answer}</SubmitButton>
        </form>
      )}
    </div>
  );
};
