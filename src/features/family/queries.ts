import "server-only";

import type { MemberProfile, UserRole } from "@/lib/dal/session";
import { createClient } from "@/lib/supabase/server";

export type Family = { id: string; name: string };

export type FamilyMember = { id: string; displayName: string; role: UserRole };

export const getFamily = async (member: MemberProfile): Promise<Family> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("families")
    .select("id, name")
    .eq("id", member.familyId)
    .single();

  if (error) throw new Error(`Could not load the family: ${error.message}`);
  return data;
};

/** Everyone in the member's family: parents first, then by joining order. */
export const getFamilyMembers = async (member: MemberProfile): Promise<FamilyMember[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, role, created_at")
    .eq("family_id", member.familyId)
    .order("role", { ascending: false })
    .order("created_at");

  if (error) throw new Error(`Could not load the family members: ${error.message}`);
  return data.map((row) => ({ id: row.id, displayName: row.display_name, role: row.role }));
};

/** The family's invite code. Only parents may call this. */
export const getInviteCode = async (): Promise<string> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_family_invite_code");

  if (error) throw new Error(`Could not load the invite code: ${error.message}`);
  return data;
};
