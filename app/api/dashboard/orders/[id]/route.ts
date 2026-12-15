// Merchant changes an order's status (called from /dashboard → Orders).
// PATCH { status } → { order }. Only orders of the signed-in merchant's shop.
// Rider dispatch has its own route (/api/orders/[id]/dispatch).
import { NextRequest, NextResponse } from 'next/server'
import { requireMerchant } from '@/lib/dashboard-auth'

export const dynamic = 'force-dynamic'

const STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const m = await requireMerchant(req)
  if (!m.ok) return m.response

  const body = await req.json().catch(() => null)
  const status = String(body?.status || '')
  if (!STATUSES.includes(status)) return NextResponse.json({ error: 'Unknown status' }, { status: 400 })

  const { data: order } = await m.db
    .from('bot_orders')
    .select('id, status')
    .eq('id', id)
    .eq('business_id', m.business.id)
    .maybeSingle()
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return NextResponse.json({ error: `Order is already ${order.status}` }, { status: 409 })
  }

  const updates: Record<string, string> = { status }
  if (status === 'delivered') updates.delivered_at = new Date().toISOString()

  const { data, error } = await m.db
    .from('bot_orders')
    .update(updates)
    .eq('id', order.id)
    .eq('business_id', m.business.id)
    .select('id, status')
    .single()
  if (error) return NextResponse.json({ error: 'Could not update order' }, { status: 500 })
  return NextResponse.json({ order: data })
}
