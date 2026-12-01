"use client";

import { useActionState, useEffect, useRef } from "react";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils/cn";
import { sendMessage } from "../actions";
import type { CompanionMessage } from "../queries";
import type { MessageField } from "../schemas";

const t = ar.companion;

type Props = {
  intro: string;
  messages: CompanionMessage[];
  configured: boolean;
  suggestions: readonly string[];
};

export const CompanionChat = ({ intro, messages, configured, suggestions }: Props) => {
  const [state, formAction] = useActionState<ActionState<MessageField>, FormData>(
    sendMessage,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Clear and refocus the box once a message has gone through.
  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      inputRef.current?.focus();
    }
  }, [state]);

  const fillSuggestion = (text: string) => {
    if (inputRef.current) {
      inputRef.current.value = text;
      inputRef.current.focus();
    }
  };

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">{intro}</p>

      {!configured && (
        <div role="status" className="rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">
          <p className="font-semibold">{t.notConfigured.heading}</p>
          <p className="mt-0.5">{t.notConfigured.body}</p>
        </div>
      )}

      <ul className="flex flex-col gap-2.5">
        {messages.length === 0 ? (
          <li className="grid gap-3 py-4">
            <p className="text-center text-sm text-muted-foreground">{t.emptyState}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => fillSuggestion(text)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-[13px] text-muted-foreground hover:border-border-strong hover:text-foreground"
                >
                  {text}
                </button>
              ))}
            </div>
          </li>
        ) : (
          messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                message.author === "user"
                  ? "self-start bg-primary text-primary-foreground"
                  : "self-end border border-border bg-card",
              )}
            >
              {message.content}
            </li>
          ))
        )}
      </ul>

      <form ref={formRef} action={formAction} className="grid gap-2">
        <FormMessage message={error?.message} />
        <textarea
          ref={inputRef}
          name="message"
          rows={2}
          maxLength={2000}
          required
          aria-label={t.title}
          placeholder={t.placeholder}
          defaultValue={error?.values?.message}
          className={cn(
            "w-full resize-none rounded-xl border bg-card px-3 py-2.5 text-base",
            "placeholder:text-muted-foreground",
            error?.fieldErrors?.message ? "border-danger" : "border-border-strong",
          )}
        />
        <SubmitButton variant="primary">{t.send}</SubmitButton>
      </form>

      <p className="text-xs leading-relaxed text-muted-foreground">{t.privacyNote}</p>
    </div>
  );
};
