import { internalServerError } from "../http";

const ACCESS_TTL_SECONDS_FALLBACK = 15 * 60;
const REFRESH_TTL_SECONDS_FALLBACK = 30 * 24 * 60 * 60;
const COOKIE_SAME_SITE_VALUES = new Set(["lax", "strict", "none"] as const);

export function parseDurationToSeconds(
  value: string | undefined,
  fallback: number,
): number {
  if (!value) {
    return fallback;
  }

  const trimmed = value.trim();

  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }

  const match = trimmed.match(/^(\d+)\s*([smhd])$/i);
  if (!match) {
    throw internalServerError(
      "AUTH_CONFIG_ERROR",
      `فرمت زمان JWT نامعتبر است: ${value}`,
    );
  }

  const amountText = match[1];
  const unitText = match[2];
  if (!amountText || !unitText) {
    throw internalServerError(
      "AUTH_CONFIG_ERROR",
      `فرمت زمان JWT نامعتبر است: ${value}`,
    );
  }

  const amount = Number(amountText);
  const unit = unitText.toLowerCase();

  switch (unit) {
    case "s":
      return amount;
    case "m":
      return amount * 60;
    case "h":
      return amount * 60 * 60;
    case "d":
      return amount * 24 * 60 * 60;
    default:
      return fallback;
  }
}

function parseCookieSameSite(
  value: string | undefined,
): "lax" | "strict" | "none" {
  if (!value) {
    return "lax";
  }

  const normalized = value.trim().toLowerCase();
  if (!COOKIE_SAME_SITE_VALUES.has(normalized as "lax" | "strict" | "none")) {
    return "lax";
  }

  return normalized as "lax" | "strict" | "none";
}

function parseCookieSecure(value: string | undefined): boolean {
  if (value === undefined) {
    return process.env.NODE_ENV === "production";
  }

  return value.trim().toLowerCase() === "true";
}

function getRequiredEnv(
  name: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET",
): string {
  const value = process.env[name];
  if (!value) {
    throw internalServerError(
      "AUTH_CONFIG_ERROR",
      `Environment variable named ${name} hasn't set yet.`,
    );
  }

  return value;
}

export function getAccessJwtSecret(): string {
  return getRequiredEnv("JWT_ACCESS_SECRET");
}

export const authConfig = {
  accessTokenTtlSeconds: parseDurationToSeconds(
    process.env.JWT_ACCESS_EXPIRES_IN,
    ACCESS_TTL_SECONDS_FALLBACK,
  ),
  refreshTokenTtlSeconds: parseDurationToSeconds(
    process.env.JWT_REFRESH_EXPIRES_IN,
    REFRESH_TTL_SECONDS_FALLBACK,
  ),
  cookieSecure: parseCookieSecure(process.env.COOKIE_SECURE),
  cookieSameSite: parseCookieSameSite(process.env.COOKIE_SAME_SITE),
  otpCodeLength: 6,
  otpExpiresInSeconds: 2 * 60,
  otpMaxAttempts: 5,
  sendOtpRateLimit: {
    perPhone: { max: 3, windowMs: 10 * 60 * 1000 },
    perIp: { max: 20, windowMs: 10 * 60 * 1000 },
    perPhoneIp: { max: 3, windowMs: 10 * 60 * 1000 },
  },
} as const;
