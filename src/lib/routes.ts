export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  checkEmail: "/check-email",
  authConfirm: "/auth/confirm",
  onboarding: "/onboarding",
  tasks: "/tasks",
  learn: "/learn",
  challenges: "/challenges",
  overview: "/overview",
  family: "/family",
  companion: "/companion",
} as const;

/** Paths a visitor can open without being signed in. */
export const PUBLIC_PATH_PREFIXES = [
  ROUTES.login,
  ROUTES.register,
  ROUTES.checkEmail,
  "/auth/",
] as const;

export const isPublicPath = (pathname: string): boolean =>
  PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
