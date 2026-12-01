import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isCompanionConfigured } from "./model";

export type CompanionMessage = {
  id: string;
  author: "user" | "assistant";
  content: string;
};

export type CompanionView = {
  messages: CompanionMessage[];
  /** False when no API key is set, so the page can explain the companion is off. */
  configured: boolean;
};

/** The signed-in member's conversation with the companion, oldest first. */
export const getCompanionView = async (): Promise<CompanionView> => {
  const supabase = await createClient();

  const { data: conversationId, error: conversationError } =
    await supabase.rpc("companion_conversation");
  if (conversationError || !conversationId) {
    throw new Error(
      `Could not open the companion conversation: ${conversationError?.message ?? "no id"}`,
    );
  }

  const { data, error } = await supabase
    .from("agent_messages")
    .select("id, author, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load the conversation: ${error.message}`);

  return {
    messages: data.map((row) => ({ id: row.id, author: row.author, content: row.content })),
    configured: isCompanionConfigured(),
  };
};
