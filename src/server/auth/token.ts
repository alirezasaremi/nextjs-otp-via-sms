import { createHmac, randomInt } from "node:crypto"
import { authConfig, getAccessJwtSecret } from "./config"


export function createOtpCode(): string {
  const max = 10 ** authConfig.otpCodeLength
  const codeNumber = randomInt(0, max)
  return codeNumber.toString().padStart(authConfig.otpCodeLength, '0')
}

function hashWithSecret(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('hex')
}

export function getOtpExpiresAt(): Date {
  return new Date(Date.now() + authConfig.otpExpiresInSeconds * 1000)
}

export function hashOtpCode(phone: string, code: string): string {
  return hashWithSecret(`${phone}:${code}`, getAccessJwtSecret())
}