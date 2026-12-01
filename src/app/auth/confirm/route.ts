import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";

const EMAIL_OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

const isEmailOtpType = (value: string | null): value is EmailOtpType =>
  EMAIL_OTP_TYPES.some((type) => type === value);

/**
 * Where the link in a confirmation email lands. It turns the one-time
 * token into a session, then hands over to the home page.
 *
 * Both link formats Supabase can send are accepted: `token_hash` with
 * `type`, and the PKCE `code`. The destination is fixed, so the link can
 * never be used to redirect a user to another site.
 */
export const GET = async (request: NextRequest) => {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const code = searchParams.get("code");

  const supabase = await createClient();
  let isConfirmed = false;

  if (tokenHash && isEmailOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    isConfirmed = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    isConfirmed = !error;
  }

  const destination = request.nextUrl.clone();
  destination.search = "";
  destination.pathname = isConfirmed ? ROUTES.home : ROUTES.login;
  if (!isConfirmed) destination.searchParams.set("error", "confirmation");

  return NextResponse.redirect(destination);
};
