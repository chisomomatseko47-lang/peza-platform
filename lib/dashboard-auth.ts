// Server-only: resolves the signed-in merchant for /api/dashboard/* routes.
// Auth matches /api/orders/[id]/dispatch: the browser sends its Supabase
// access token (phone OTP session) as a Bearer token; the signed-in phone's
// digits must equal a business's whatsapp_number digits.
import { NextRequest, NextResponse } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import { serverDb } from './supabase-server'

export const digits = (s: string | null | undefined) => (s || '').replace(/\D/g, '')

/** Kwacha price from user input: positive, under K1m, rounded to ngwee. */
export function parsePrice(v: unknown): number | null {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 && n < 1_000_000 ? Math.round(n * 100) / 100 : null
}

export interface MerchantBusiness {
  id: string
  name: string
  category: string | null
  whatsapp_number: string
  location: string | null
  status: string
}

export type MerchantResult =
  | { ok: true; db: SupabaseClient; business: MerchantBusiness }
  | { ok: false; response: NextResponse }

const fail = (status: number, error: string): MerchantResult =>
  ({ ok: false, response: NextResponse.json({ error }, { status }) })

export async function requireMerchant(req: NextRequest): Promise<MerchantResult> {
  const jwt = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!jwt) return fail(401, 'unauthorized')

  const db = serverDb()
  const { data: userRes, error: authErr } = await db.auth.getUser(jwt)
  const phone = digits(userRes?.user?.phone)
  if (authErr || !phone) return fail(401, 'unauthorized')

  // Numbers are stored as digits (e.g. 260971234567); accept a leading + too.
  const { data: rows, error } = await db
    .from('businesses')
    .select('id, name, category, whatsapp_number, location, status')
    .in('whatsapp_number', [phone, `+${phone}`])
    .limit(2)
  if (error) return fail(500, 'Could not load your business')
  const business = (rows || []).find(b => digits(b.whatsapp_number) === phone)
  if (!business) return fail(404, 'not_registered')

  return { ok: true, db, business: business as MerchantBusiness }
}
