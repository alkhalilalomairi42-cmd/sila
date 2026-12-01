import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { supabaseEnv } from "./env";

type SessionUpdate = {
  /** Carries any refreshed session cookies. Return it, or copy its cookies. */
  response: NextResponse;
  isSignedIn: boolean;
};

/**
 * Refreshes the user's session and reports whether they are signed in.
 * Runs in the proxy, before any page renders.
 */
export const updateSession = async (request: NextRequest): Promise<SessionUpdate> => {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = supabaseEnv();

  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // Cache headers that stop a CDN from storing a response which
        // carries one user's session.
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Verifies the token, refreshing it first if it has expired. Must run
  // before the response is returned so the refreshed cookies are written.
  const { data } = await supabase.auth.getClaims();

  return { response, isSignedIn: Boolean(data?.claims) };
};
