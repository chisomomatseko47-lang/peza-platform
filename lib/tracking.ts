// Server-side helpers for live delivery tracking.
// Only import from route handlers / server code — uses the service-role key.
import { createClient, SupabaseClient } from '@supabase/supabase-js'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.peza.africa').replace(/\/$/, '')

let cached: SupabaseClient | null = null
export function trackingDb(): SupabaseClient {
  if (cached) return cached
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('Live tracking needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY set on the server')
  }
  cached = createClient(url, key, { auth: { persistSession: false } })
  return cached
}

export function newToken(bytes = 16): string {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('')
}

export function trackingUrl(token: string) { return `${SITE_URL}/track/${token}` }
export function riderUrl(token: string) { return `${SITE_URL}/rider/${token}` }

/** Great-circle distance in metres. */
export function haversine(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/**
 * Rough ETA in minutes. Roads aren't straight, so straight-line distance is
 * scaled by 1.35; speed is the rider's recent speed, clamped to a sane
 * city range (default ~20 km/h for a motorbike in Lusaka traffic).
 */
export function etaMinutes(distanceM: number, speedMs?: number | null): number {
  const v = speedMs && speedMs > 1.5 ? Math.min(speedMs, 14) : 5.5
  return Math.max(1, Math.round((distanceM * 1.35) / v / 60))
}

export const ACTIVE_STATUSES = ['confirmed', 'preparing', 'ready', 'out_for_delivery']

export const STATUS_LABEL: Record<string, string> = {
  pending: 'Order placed',
  confirmed: 'Confirmed by shop',
  preparing: 'Being prepared',
  ready: 'Ready for pickup',
  out_for_delivery: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

/** Normalise a Zambian number to 260XXXXXXXXX (what Infobip expects). */
export function normalisePhone(raw: string): string | null {
  let d = (raw || '').replace(/\D/g, '')
  if (d.startsWith('00')) d = d.slice(2)
  if (d.startsWith('0') && d.length === 10) d = '260' + d.slice(1)
  if (d.length === 9 && /^[79]/.test(d)) d = '260' + d
  return d.length >= 11 && d.length <= 13 ? d : null
}

/** Fire-and-forget WhatsApp text via Infobip (same channel the bot uses). */
export async function sendWhatsApp(to: string, text: string): Promise<boolean> {
  const base = process.env.INFOBIP_BASE_URL
  const key = process.env.INFOBIP_API_KEY
  const from = process.env.INFOBIP_WHATSAPP_NUMBER
  if (!base || !key || !from) {
    console.warn('sendWhatsApp skipped: Infobip env not set')
    return false
  }
  try {
    const r = await fetch(`https://${base}/whatsapp/1/message/text`, {
      method: 'POST',
      headers: { Authorization: `App ${key}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ from, to, content: { text } }),
    })
    if (!r.ok) console.error('sendWhatsApp failed', r.status, await r.text())
    return r.ok
  } catch (e) {
    console.error('sendWhatsApp error', e)
    return false
  }
}
