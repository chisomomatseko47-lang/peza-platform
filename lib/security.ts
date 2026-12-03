import { timingSafeEqual } from 'node:crypto'

/** Constant-time string comparison. */
export function safeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

/** True only for `Authorization: Bearer <CRON_SECRET>`. Fails closed if no secret is set. */
export function cronAuthorized(authHeader: string | null | undefined, secret: string | undefined): boolean {
  if (!secret || !authHeader || !authHeader.startsWith('Bearer ')) return false
  return safeEqual(authHeader.slice('Bearer '.length), secret)
}

/** Mask a phone number for logs: keep the first 4 and last 3 characters. */
export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return '(none)'
  const p = String(phone)
  return p.length <= 6 ? '***' : `${p.slice(0, 4)}***${p.slice(-3)}`
}
