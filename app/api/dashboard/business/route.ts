// Merchant updates their store settings (called from /dashboard → Settings).
// PATCH { name?, category?, location? } → { business }
// The WhatsApp number is not editable here: it is the merchant's login and the
// bot's routing key, so changing it would hand the shop to another phone.
import { NextRequest, NextResponse, after } from 'next/server'
import { requireMerchant } from '@/lib/dashboard-auth'
import { requestShopSync } from '@/lib/shop-catalog'

export const dynamic = 'force-dynamic'

const CATEGORIES = ['food', 'fashion', 'agriculture', 'hardware', 'beauty', 'retail', 'general']

export async function PATCH(req: NextRequest) {
  const m = await requireMerchant(req)
  if (!m.ok) return m.response
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const updates: Record<string, string | null> = {}
  if ('name' in body) {
    const name = String(body.name ?? '').trim().slice(0, 80)
    if (!name) return NextResponse.json({ error: 'Business name is required' }, { status: 400 })
    updates.name = name
  }
  if ('category' in body) {
    const category = String(body.category ?? '').trim().toLowerCase()
    if (!CATEGORIES.includes(category)) return NextResponse.json({ error: 'Pick a category from the list' }, { status: 400 })
    updates.category = category
  }
  if ('location' in body) {
    updates.location = String(body.location ?? '').trim().slice(0, 120) || null
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })

  const { data, error } = await m.db
    .from('businesses')
    .update(updates)
    .eq('id', m.business.id)
    .select('id, name, category, whatsapp_number, location, status')
    .single()
  if (error) return NextResponse.json({ error: 'Could not save settings' }, { status: 500 })
  // The shop shows the business name as the vendor and maps its category: refresh it now.
  after(() => requestShopSync(m.business.id))
  return NextResponse.json({ business: data })
}
