// Rider controls for one delivery. The rider_token in the URL is the only key.
//   GET  → what the rider needs: shop, drop-off, customer contact, status
//   POST { action: 'location', lat, lng, heading?, speed?, accuracy? }
//   POST { action: 'picked_up' }
//   POST { action: 'delivered' }
import { NextRequest, NextResponse } from 'next/server'
import { trackingDb, sendWhatsApp, trackingUrl, STATUS_LABEL } from '@/lib/tracking'

export const dynamic = 'force-dynamic'

const TOKEN_RE = /^[a-f0-9]{16,64}$/
const MIN_INTERVAL_MS = 2500 // ignore fixes arriving faster than this

async function loadOrder(token: string) {
  const { data } = await trackingDb()
    .from('bot_orders')
    .select('id, status, total_amount, items, delivery_address, payment_method, tracking_token, rider_name, dropoff_lat, dropoff_lng, picked_up_at, delivered_at, customers(whatsapp_number, name), businesses(name, location, lat, lng)')
    .eq('rider_token', token)
    .maybeSingle()
  return data
}

const one = <T,>(v: unknown): T | null => ((Array.isArray(v) ? v[0] : v) ?? null) as T | null

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const order = await loadOrder(token)
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const customer = one<{ whatsapp_number: string; name: string | null }>(order.customers)
  const shop = one<{ name: string; location: string | null; lat: number | null; lng: number | null }>(order.businesses)
  return NextResponse.json(
    {
      ref: order.id.slice(0, 8).toUpperCase(),
      status: order.status,
      statusLabel: STATUS_LABEL[order.status] || order.status,
      riderName: order.rider_name,
      total: order.total_amount,
      items: order.items,
      address: order.delivery_address,
      paymentMethod: order.payment_method,
      customer: customer ? { name: customer.name, phone: customer.whatsapp_number } : null,
      shop,
      dropoff: order.dropoff_lat != null ? { lat: order.dropoff_lat, lng: order.dropoff_lng } : null,
      pickedUpAt: order.picked_up_at,
      deliveredAt: order.delivered_at,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const action = body?.action as string | undefined

  const db = trackingDb()
  const order = await loadOrder(token)
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (order.status === 'delivered' || order.status === 'cancelled') {
    return NextResponse.json({ error: 'closed', status: order.status }, { status: 409 })
  }
  const customer = one<{ whatsapp_number: string }>(order.customers)
  const shop = one<{ name: string }>(order.businesses)

  if (action === 'location') {
    const lat = Number(body.lat), lng = Number(body.lng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      return NextResponse.json({ error: 'bad_location' }, { status: 400 })
    }
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

    const { data: last } = await db
      .from('delivery_locations')
      .select('recorded_at')
      .eq('order_id', order.id)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (last && Date.now() - new Date(last.recorded_at).getTime() < MIN_INTERVAL_MS) {
      return NextResponse.json({ ok: true, skipped: true })
    }

    const { error } = await db.from('delivery_locations').insert({
      order_id: order.id,
      lat,
      lng,
      heading: num(body.heading),
      speed: num(body.speed),
      accuracy: num(body.accuracy),
    })
    if (error) return NextResponse.json({ error: 'save_failed' }, { status: 500 })

    // First GPS fix after dispatch means the rider is on the move.
    if (order.status !== 'out_for_delivery') {
      await db.from('bot_orders').update({ status: 'out_for_delivery' }).eq('id', order.id)
    }
    return NextResponse.json({ ok: true })
  }

  if (action === 'picked_up') {
    await db
      .from('bot_orders')
      .update({ status: 'out_for_delivery', picked_up_at: new Date().toISOString() })
      .eq('id', order.id)
    if (customer?.whatsapp_number && !order.picked_up_at) {
      await sendWhatsApp(
        customer.whatsapp_number,
        `🛵 *Your order is on the way!*\n\n${order.rider_name || 'Your rider'} has picked up order #${order.id.slice(0, 8).toUpperCase()} from ${shop?.name || 'the shop'}.\n\n📍 Watch them live on the map:\n${trackingUrl(order.tracking_token)}`,
      )
    }
    return NextResponse.json({ ok: true, status: 'out_for_delivery' })
  }

  if (action === 'delivered') {
    await db
      .from('bot_orders')
      .update({
        status: 'delivered',
        delivered_at: new Date().toISOString(),
        ...(order.payment_method === 'cash_on_delivery' ? { cod_cash_collected: true } : {}),
      })
      .eq('id', order.id)
    if (customer?.whatsapp_number) {
      await sendWhatsApp(
        customer.whatsapp_number,
        `✅ *Delivered!*\n\nOrder #${order.id.slice(0, 8).toUpperCase()} from ${shop?.name || 'Peza'} has been delivered.\n\nZikomo for shopping on Peza! 🇿🇲🙏\nType *menu* to order again.`,
      )
    }
    return NextResponse.json({ ok: true, status: 'delivered' })
  }

  return NextResponse.json({ error: 'unknown_action' }, { status: 400 })
}
