// Merchant dashboard data (called from /dashboard).
// GET → { business, orders, products, stats } for the signed-in merchant only.
import { NextRequest, NextResponse } from 'next/server'
import { requireMerchant } from '@/lib/dashboard-auth'

export const dynamic = 'force-dynamic'

const ORDER_FIELDS =
  'id, created_at, status, total_amount, delivery_address, payment_method, items, tracking_token, rider_name, rider_phone, customers(whatsapp_number, name)'

/** Midnight today in Lusaka (UTC+2, no daylight saving) as an ISO timestamp. */
function startOfLusakaDay(): string {
  const offsetMs = 2 * 60 * 60 * 1000
  const local = new Date(Date.now() + offsetMs)
  local.setUTCHours(0, 0, 0, 0)
  return new Date(local.getTime() - offsetMs).toISOString()
}

export async function GET(req: NextRequest) {
  const m = await requireMerchant(req)
  if (!m.ok) return m.response
  const { db, business } = m

  const [ordersRes, productsRes, todayRes, customersRes] = await Promise.all([
    db.from('bot_orders').select(ORDER_FIELDS)
      .eq('business_id', business.id).order('created_at', { ascending: false }).limit(50),
    db.from('bot_products').select('id, name, price, is_available, image_url, created_at')
      .eq('business_id', business.id).order('created_at', { ascending: false }),
    db.from('bot_orders').select('total_amount, status')
      .eq('business_id', business.id).gte('created_at', startOfLusakaDay()),
    db.from('bot_orders').select('customer_id').eq('business_id', business.id).limit(10000),
  ])
  if (ordersRes.error || productsRes.error || todayRes.error || customersRes.error) {
    return NextResponse.json({ error: 'Could not load dashboard data' }, { status: 500 })
  }

  const products = productsRes.data || []
  const today = (todayRes.data || []).filter(o => o.status !== 'cancelled')
  const stats = {
    orders_today: today.length,
    revenue_today: today.reduce((s, o) => s + Number(o.total_amount || 0), 0),
    total_customers: new Set((customersRes.data || []).map(o => o.customer_id)).size,
    active_products: products.filter(p => p.is_available).length,
  }

  return NextResponse.json({ business, orders: ordersRes.data || [], products, stats })
}
