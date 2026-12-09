// Merchant adds a product to their WhatsApp catalogue (bot_products).
// POST { name, price } → { product }
import { NextRequest, NextResponse, after } from 'next/server'
import { requireMerchant, parsePrice } from '@/lib/dashboard-auth'
import { requestShopSync } from '@/lib/shop-catalog'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const m = await requireMerchant(req)
  if (!m.ok) return m.response

  const body = await req.json().catch(() => null)
  const name = String(body?.name ?? '').trim().slice(0, 80)
  const price = parsePrice(body?.price)
  if (!name || price === null) {
    return NextResponse.json({ error: 'Enter a product name and a price above K0' }, { status: 400 })
  }

  const { data, error } = await m.db
    .from('bot_products')
    .insert({ business_id: m.business.id, name, price, is_available: true })
    .select('id, name, price, is_available, image_url, created_at')
    .single()
  if (error) return NextResponse.json({ error: 'Could not save product' }, { status: 500 })
  after(() => requestShopSync(m.business.id)) // list it on shop.peza.africa now, not at the daily sync
  return NextResponse.json({ product: data })
}
