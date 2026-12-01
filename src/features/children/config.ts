import "server-only";

/**
 * GATE for parent-managed child profiles (ages 7-12).
 *
 * This is OFF by default and must stay off until the feature has cleared
 * Omani legal and educator review: it concerns minors' data, parental
 * consent, and content safety the platform cannot guarantee alone. The
 * structure is built and tested so it is ready, not so it is live.
 *
 * To enable after that review, set the environment variable
 * CHILD_ACCOUNTS_ENABLED=true. There is no in-app switch on purpose.
 */
export const childAccountsEnabled = (): boolean =>
  process.env.CHILD_ACCOUNTS_ENABLED === "true";
