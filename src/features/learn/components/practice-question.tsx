"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils/cn";
import { answerPractice } from "../actions";
import type { AnswerResult, PracticeQuestion as Question } from "../queries";

const t = ar.learn;

const OPTION_CLASSES = "flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm";

type PracticeQuestionProps = {
  question: Question;
  pointsPerCorrectAnswer: number;
};

type TextDirection = "ltr" | "rtl";

type AnsweredOptionsProps = {
  options: string[];
  answer: AnswerResult;
  dir: TextDirection;
};

/** The options of an answered question, with the outcome marked. */
const AnsweredOptions = ({ options, answer, dir }: AnsweredOptionsProps) => (
  <ul dir={dir} className="grid gap-2">
    {options.map((option, index) => {
      const isCorrect = index === answer.correctChoice;
      const isWrongChoice = index === answer.choice && !answer.isCorrect;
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
            <span dir="rtl" className="shrink-0 text-xs">
              {isCorrect ? t.rightAnswer : t.yourChoice}
            </span>
          ) : null}
        </li>
      );
    })}
  </ul>
);

/** One question of the daily practice: a form until answered, the result after. */
export const PracticeQuestion = ({ question, pointsPerCorrectAnswer }: PracticeQuestionProps) => {
  const [state, formAction] = useActionState<ActionState<"choice">, FormData>(answerPractice, IDLE);
  const error = state.status === "error" ? state : undefined;
  const { answer } = question;
  // English questions read left to right, inside the right-to-left page.
  const dir: TextDirection = question.kind === "reading" ? "ltr" : "rtl";

  return (
    <div className="grid gap-3">
      {question.passage ? (
        <p dir="ltr" lang="en" className="rounded-lg bg-muted p-3 text-[15px] leading-relaxed">
          {question.passage}
        </p>
      ) : null}
      <p dir={dir} className="text-sm font-medium">
        {question.question}
      </p>

      {answer ? (
        <>
          <AnsweredOptions options={question.options} answer={answer} dir={dir} />
          <p role="status" className={cn("text-sm", answer.isCorrect ? "text-success" : "text-danger")}>
            {answer.isCorrect ? t.correct(pointsPerCorrectAnswer) : t.incorrect}
          </p>
          {answer.explanation ? (
            <p className="text-sm text-muted-foreground">{answer.explanation}</p>
          ) : null}
        </>
      ) : (
        <form action={formAction} className="grid gap-3">
          <input type="hidden" name="kind" value={question.kind} />
          <fieldset dir={dir} className="grid gap-2">
            <legend className="sr-only">{question.question}</legend>
            {question.options.map((option, index) => (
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
          <SubmitButton variant="primary">{t.submit}</SubmitButton>
        </form>
      )}
    </div>
  );
};
