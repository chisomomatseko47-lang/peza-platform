// Merchant edits or removes one of their own products (bot_products).
// PATCH { is_available?, name?, price? } → { product }
// DELETE → { ok }
import { NextRequest, NextResponse, after } from 'next/server'
import { requireMerchant, parsePrice } from '@/lib/dashboard-auth'
import { requestShopSync } from '@/lib/shop-catalog'

export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const m = await requireMerchant(req)
  if (!m.ok) return m.response

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const updates: Record<string, string | number | boolean> = {}
  if ('is_available' in body) updates.is_available = body.is_available === true
  if ('name' in body) {
    const name = String(body.name ?? '').trim().slice(0, 80)
    if (!name) return NextResponse.json({ error: 'Product name is required' }, { status: 400 })
    updates.name = name
  }
  if ('price' in body) {
    const price = parsePrice(body.price)
    if (price === null) return NextResponse.json({ error: 'Enter a price above K0' }, { status: 400 })
    updates.price = price
  }
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })

  const { data, error } = await m.db
    .from('bot_products')
    .update(updates)
    .eq('id', id)
    .eq('business_id', m.business.id)
    .select('id, name, price, is_available, image_url, created_at')
    .maybeSingle()
  if (error) return NextResponse.json({ error: 'Could not update product' }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  // Sold out / back in stock, name or price: update the shop page now, not at the daily sync.
  after(() => requestShopSync(m.business.id))
  return NextResponse.json({ product: data })
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const { id } = await params
  const m = await requireMerchant(req)
  if (!m.ok) return m.response

  const { data, error } = await m.db
    .from('bot_products')
    .delete()
    .eq('id', id)
    .eq('business_id', m.business.id)
    .select('id')
  if (error) return NextResponse.json({ error: 'Could not delete product' }, { status: 500 })
  if (!data?.length) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  after(() => requestShopSync(m.business.id)) // the sync hides the deleted product's shop page
  return NextResponse.json({ ok: true })
}
