const required = (name: string, value: string | undefined): string => {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local.`);
  }
  return value;
};

/**
 * Read lazily, so a missing variable fails the request that needs it with
 * a clear message instead of breaking the build.
 *
 * Each variable is spelled out because Next.js only inlines
 * `process.env.NEXT_PUBLIC_*` when it is written literally.
 */
export const supabaseEnv = () => ({
  url: required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  publishableKey: required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
});
