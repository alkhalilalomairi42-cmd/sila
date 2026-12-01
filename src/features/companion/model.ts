import "server-only";

/**
 * The one place that talks to the language model.
 *
 * The API key and model name are read from the environment, so no secret
 * ever reaches the client. When the key is absent the companion stays off
 * and says so, rather than breaking — the rest of the platform, and the
 * whole test and build, run without it.
 */

export type ChatTurn = { author: "user" | "assistant"; content: string };

export type CompanionReply =
  | { status: "ok"; text: string }
  /** No API key configured yet. */
  | { status: "not_configured" }
  /** The model was reached but something went wrong. */
  | { status: "error" };

const ANTHROPIC_ENDPOINT = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL = "claude-sonnet-4-5";
const MAX_TOKENS = 2048;
const TIMEOUT_MS = 45_000;

/**
 * The Messages API needs turns that alternate and start with the member.
 * A turn left without a reply (after an earlier failure) would otherwise
 * put two member turns in a row, so merge consecutive same-author turns
 * and drop any leading companion turn.
 */
const normalize = (history: ChatTurn[]): ChatTurn[] => {
  const merged: ChatTurn[] = [];
  for (const turn of history) {
    const last = merged.at(-1);
    if (last && last.author === turn.author) {
      last.content = `${last.content}\n\n${turn.content}`;
    } else {
      merged.push({ author: turn.author, content: turn.content });
    }
  }
  while (merged[0]?.author === "assistant") merged.shift();
  return merged;
};

/** The shape we rely on from the Messages API response. */
type MessagesResponse = { content?: Array<{ type?: string; text?: string }> };

const firstText = (data: MessagesResponse): string =>
  (data.content ?? [])
    .filter((block) => block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("")
    .trim();

/**
 * Asks the companion for a reply to the conversation so far.
 *
 * `history` ends with the member's latest message; `system` is the persona
 * and safety prompt from {@link ./prompts}.
 */
export const askCompanion = async (
  system: string,
  history: ChatTurn[],
): Promise<CompanionReply> => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return { status: "not_configured" };

  const model = process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL;
  const messages = normalize(history);
  if (messages.length === 0) return { status: "error" };

  try {
    const response = await fetch(ANTHROPIC_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: MAX_TOKENS,
        system,
        messages: messages.map((turn) => ({ role: turn.author, content: turn.content })),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) return { status: "error" };

    const text = firstText((await response.json()) as MessagesResponse);
    return text ? { status: "ok", text } : { status: "error" };
  } catch {
    return { status: "error" };
  }
};

/** Whether an API key is present, so the UI can explain when it is not. */
export const isCompanionConfigured = (): boolean => Boolean(process.env.ANTHROPIC_API_KEY);
