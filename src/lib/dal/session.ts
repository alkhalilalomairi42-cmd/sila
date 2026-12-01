import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { ROUTES } from "@/lib/routes";
import type { Enums } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type UserRole = Enums<"user_role">;

export type SessionProfile = {
  id: string;
  role: UserRole;
  displayName: string;
  familyId: string | null;
};

/** A signed-in user who belongs to a family. */
export type MemberProfile = SessionProfile & { familyId: string };

/**
 * The signed-in user's profile, or null for a visitor.
 *
 * Every page and Server Action that touches user data starts from one of
 * the functions in this file. `cache` makes repeated calls within a single
 * request cost one lookup.
 */
export const getSessionProfile = cache(async (): Promise<SessionProfile | null> => {
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, display_name, family_id")
    .eq("id", auth.claims.sub)
    .maybeSingle();

  if (error) throw new Error(`Could not load the profile: ${error.message}`);
  if (!profile) return null;

  return {
    id: profile.id,
    role: profile.role,
    displayName: profile.display_name,
    familyId: profile.family_id,
  };
});

/** Where a signed-in user belongs, given how far their setup has got. */
export const homePathFor = (profile: SessionProfile): string => {
  if (!profile.familyId) return ROUTES.onboarding;
  return profile.role === "teen" ? ROUTES.tasks : ROUTES.overview;
};

const isMember = (profile: SessionProfile): profile is MemberProfile =>
  profile.familyId !== null;

/** Requires a signed-in user; visitors are sent to the login page. */
export const requireProfile = async (): Promise<SessionProfile> => {
  const profile = await getSessionProfile();
  if (!profile) redirect(ROUTES.login);
  return profile;
};

/** Requires a user who has joined a family; others go to onboarding. */
export const requireMember = async (): Promise<MemberProfile> => {
  const profile = await requireProfile();
  if (!isMember(profile)) redirect(ROUTES.onboarding);
  return profile;
};

const requireRole = async (role: UserRole): Promise<MemberProfile> => {
  const profile = await requireMember();
  if (profile.role !== role) redirect(homePathFor(profile));
  return profile;
};

export const requireTeen = (): Promise<MemberProfile> => requireRole("teen");

export const requireParent = (): Promise<MemberProfile> => requireRole("parent");
