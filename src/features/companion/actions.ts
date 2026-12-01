"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireMember } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue } from "@/lib/validation";
import { askCompanion, type ChatTurn } from "./model";
import { parentSystemPrompt, teenSystemPrompt } from "./prompts";
import { messageSchema, type MessageField } from "./schemas";

const errors = ar.companion.errors;

/**
 * Sends the member's message to the companion and records the reply.
 *
 * The member's message is saved first and always, so it is never lost even
 * if the model is unreachable; the page shows a notice when the companion
 * is not configured or cannot be reached.
 */
export const sendMessage = async (
  _previous: ActionState<MessageField>,
  formData: FormData,
): Promise<ActionState<MessageField>> => {
  const member = await requireMember();

  const raw = textValue(formData, "message");
  const parsed = messageSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: { message: parsed.error.issues[0]?.message ?? errors.empty },
      values: { message: raw },
    };
  }

  const supabase = await createClient();

  const { data: conversationId, error: conversationError } =
    await supabase.rpc("companion_conversation");
  if (conversationError || !conversationId) {
    return { status: "error", message: ar.common.genericError, values: { message: raw } };
  }

  const { error: insertError } = await supabase
    .from("agent_messages")
    .insert({ conversation_id: conversationId, author: "user", content: parsed.data });
  if (insertError) {
    return { status: "error", message: ar.common.genericError, values: { message: raw } };
  }

  const system = await buildSystemPrompt(member.id, member.role, member.displayName);
  const history = await loadHistory(supabase, conversationId);

  const reply = await askCompanion(system, history);

  if (reply.status === "ok") {
    await supabase
      .from("agent_messages")
      .insert({ conversation_id: conversationId, author: "assistant", content: reply.text });
    revalidatePath(ROUTES.companion);
    return { status: "success" };
  }

  // The member's message is saved; surface why no reply came. "not_configured"
  // is handled by a page banner, so it is not an error for the form.
  revalidatePath(ROUTES.companion);
  if (reply.status === "not_configured") return { status: "success" };
  return { status: "error", message: errors.unreachable };
};

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

const loadHistory = async (
  supabase: SupabaseClient,
  conversationId: string,
): Promise<ChatTurn[]> => {
  const { data, error } = await supabase
    .from("agent_messages")
    .select("author, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load the conversation: ${error.message}`);
  return data.map((row) => ({ author: row.author, content: row.content }));
};

const buildSystemPrompt = async (
  memberId: string,
  role: "teen" | "parent",
  displayName: string,
): Promise<string> => {
  if (role === "parent") return parentSystemPrompt({ displayName, ageBand: null });

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("age_band")
    .eq("id", memberId)
    .maybeSingle();

  return teenSystemPrompt({ displayName, ageBand: data?.age_band ?? null });
};
