import type { Dictionary } from "@/i18n";

export const MIN_PASSWORD_LENGTH = 8;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(value: string): boolean {
  return value.length <= 255 && EMAIL_RE.test(value.trim());
}

/** Only same-site paths are accepted as post-login destinations. */
export function safeRedirect(value: unknown, fallback = "/compte"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

/** Maps auth error responses to friendly, translated messages (never raw provider text). */
export function authErrorMessage(error: { message?: string | undefined; code?: string | undefined; status?: number | undefined } | null, t: Dictionary): string {
  const e = t.auth.errors;
  if (!error) return e.generic;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  if (code === "invalid_credentials" || msg.includes("invalid login credentials")) return e.invalidCredentials;
  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) return e.emailNotConfirmed;
  if (code === "user_already_exists" || code === "email_exists" || msg.includes("already registered")) return e.emailTaken;
  if (code === "weak_password" || msg.includes("weak") || msg.includes("pwned")) return e.weakPassword;
  if (code.startsWith("over_") || error.status === 429 || msg.includes("rate limit")) return e.rateLimited;
  if (code === "email_address_invalid" || msg.includes("invalid email")) return e.invalidEmail;
  return e.generic;
}
