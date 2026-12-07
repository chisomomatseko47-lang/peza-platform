// Public tracking feed for one order. Polled every few seconds by /track/<token>.
//   GET  → status, rider, live position, recent trail, pickup/drop-off, ETA
//   POST → customer shares their drop-off pin { lat, lng }
import { NextRequest, NextResponse } from 'next/server'
import { trackingDb, haversine, etaMinutes, STATUS_LABEL } from '@/lib/tracking'

export const dynamic = 'force-dynamic'

const TOKEN_RE = /^[a-f0-9]{16,64}$/

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const db = trackingDb()
  const { data: order } = await db
    .from('bot_orders')
    .select('id, status, total_amount, items, delivery_address, payment_method, created_at, rider_name, rider_phone, dropoff_lat, dropoff_lng, dispatched_at, picked_up_at, delivered_at, businesses(name, location, lat, lng)')
    .eq('tracking_token', token)
    .maybeSingle()
  if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const { data: points } = await db
    .from('delivery_locations')
    .select('lat, lng, heading, speed, recorded_at')
    .eq('order_id', order.id)
    .order('recorded_at', { ascending: false })
    .limit(120)

  const trail = (points || []).reverse()
  const latest = trail[trail.length - 1] || null
  const biz = (Array.isArray(order.businesses) ? order.businesses[0] : order.businesses) as
    | { name: string; location: string | null; lat: number | null; lng: number | null }
    | null

  // Average speed over the last few fixes smooths out GPS jitter.
  const recent = trail.slice(-5).map(p => p.speed).filter((s): s is number => typeof s === 'number' && s >= 0)
  const avgSpeed = recent.length ? recent.reduce((a, b) => a + b, 0) / recent.length : null

  let distanceM: number | null = null
  let eta: number | null = null
  if (latest && order.dropoff_lat != null && order.dropoff_lng != null && order.status === 'out_for_delivery') {
    distanceM = Math.round(haversine(latest.lat, latest.lng, order.dropoff_lat, order.dropoff_lng))
    eta = etaMinutes(distanceM, avgSpeed)
  }

  const staleSeconds = latest ? Math.round((Date.now() - new Date(latest.recorded_at).getTime()) / 1000) : null

  return NextResponse.json(
    {
      ref: order.id.slice(0, 8).toUpperCase(),
      status: order.status,
      statusLabel: STATUS_LABEL[order.status] || order.status,
      total: order.total_amount,
      items: order.items,
      address: order.delivery_address,
      paymentMethod: order.payment_method,
      createdAt: order.created_at,
      dispatchedAt: order.dispatched_at,
      pickedUpAt: order.picked_up_at,
      deliveredAt: order.delivered_at,
      shop: biz ? { name: biz.name, location: biz.location, lat: biz.lat, lng: biz.lng } : null,
      rider: order.rider_name ? { name: order.rider_name, phone: order.rider_phone } : null,
      dropoff: order.dropoff_lat != null ? { lat: order.dropoff_lat, lng: order.dropoff_lng } : null,
      position: latest,
      trail: trail.map(p => [p.lat, p.lng]),
      distanceM,
      etaMin: eta,
      staleSeconds,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!TOKEN_RE.test(token)) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const body = await req.json().catch(() => null)
  const lat = Number(body?.lat), lng = Number(body?.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: 'bad_location' }, { status: 400 })
  }
  const { data, error } = await trackingDb()
    .from('bot_orders')
    .update({ dropoff_lat: lat, dropoff_lng: lng })
    .eq('tracking_token', token)
    .not('status', 'in', '(delivered,cancelled)')
    .select('id')
  if (error) return NextResponse.json({ error: 'save_failed' }, { status: 500 })
  if (!data?.length) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  return NextResponse.json({ ok: true })
}
