// Merchant dispatches a rider for an order (called from /dashboard).
// Auth: the merchant's Supabase session (phone OTP). The signed-in phone must
// match the WhatsApp number of the business that owns the order.
//
// POST { riderName, riderPhone }  →  { trackingUrl, riderUrl }
// Sends the rider their private GPS link and the customer their live map link.
import { NextRequest, NextResponse } from 'next/server'
import {
  trackingDb, newToken, normalisePhone, sendWhatsApp, trackingUrl, riderUrl,
} from '@/lib/tracking'

export const dynamic = 'force-dynamic'

const digits = (s: string | null | undefined) => (s || '').replace(/\D/g, '')
const one = <T,>(v: unknown): T | null => ((Array.isArray(v) ? v[0] : v) ?? null) as T | null

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const jwt = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!jwt) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const db = trackingDb()
  const { data: userRes, error: authErr } = await db.auth.getUser(jwt)
  if (authErr || !userRes.user?.phone) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const riderName = String(body?.riderName || '').trim().slice(0, 60)
  const riderPhone = normalisePhone(String(body?.riderPhone || ''))
  if (!riderName || !riderPhone) {
    return NextResponse.json({ error: 'Enter the rider name and a valid WhatsApp number' }, { status: 400 })
  }

  const { data: order } = await db
    .from('bot_orders')
    .select('id, status, delivery_address, payment_method, total_amount, items, tracking_token, rider_token, businesses(name, whatsapp_number), customers(whatsapp_number)')
    .eq('id', id)
    .maybeSingle()
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  const biz = one<{ name: string; whatsapp_number: string }>(order.businesses)
  if (!biz || digits(biz.whatsapp_number) !== digits(userRes.user.phone)) {
    return NextResponse.json({ error: 'This order belongs to another shop' }, { status: 403 })
  }
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return NextResponse.json({ error: `Order is already ${order.status}` }, { status: 409 })
  }

  // Re-dispatching (e.g. changing rider) issues a fresh rider link so the old
  // rider's link stops working.
  const riderToken = newToken()
  const trackToken = order.tracking_token || newToken(12)
  const { error } = await db
    .from('bot_orders')
    .update({
      rider_name: riderName,
      rider_phone: riderPhone,
      rider_token: riderToken,
      tracking_token: trackToken,
      dispatched_at: new Date().toISOString(),
      status: order.status === 'out_for_delivery' ? order.status : 'ready',
    })
    .eq('id', order.id)
  if (error) return NextResponse.json({ error: 'Could not save rider' }, { status: 500 })

  const ref = order.id.slice(0, 8).toUpperCase()
  const items = ((order.items as { name: string; qty: number }[]) || []).map(i => `• ${i.name} ×${i.qty}`).join('\n')
  const cod = order.payment_method === 'cash_on_delivery' ? `\n💵 Collect *K${order.total_amount}* cash on delivery.` : ''
  const customer = one<{ whatsapp_number: string }>(order.customers)

  const [riderSent, customerSent] = await Promise.all([
    sendWhatsApp(
      riderPhone,
      `🛵 *New Peza delivery* #${ref}\n\nPickup: ${biz.name}\nDrop-off: ${order.delivery_address || '—'}\n${items}${cod}\n\n👉 Open this link and tap *Start delivery* so the customer can see you on the map:\n${riderUrl(riderToken)}\n\nKeep the page open while you ride.`,
    ),
    customer?.whatsapp_number
      ? sendWhatsApp(
          customer.whatsapp_number,
          `📦 *Your order #${ref} has a rider!*\n\n${riderName} will deliver your order from ${biz.name}.\n\n📍 Follow your delivery live:\n${trackingUrl(trackToken)}\n\nTip: open the link and tap *Share my location* so the rider finds you faster.`,
        )
      : Promise.resolve(false),
  ])

  return NextResponse.json({
    ok: true,
    trackingUrl: trackingUrl(trackToken),
    riderUrl: riderUrl(riderToken),
    riderNotified: riderSent,
    customerNotified: customerSent,
  })
}
