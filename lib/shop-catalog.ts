// Links from the WhatsApp bot to real product pages on shop.peza.africa.
//
// The shop runs a one-way sync (peza-africa: server/lib/botCatalogSync.ts) that
// copies bot sellers and bot_products into its catalog and writes the shop's
// product id back into bot_products.shop_product_id. That column is set only
// while the page is publicly visible (seller approved, product available), so
// "has a shop_product_id" means "safe to link". Server-only.

export const SHOP_BASE = (process.env.SHOP_BASE_URL || 'https://shop.peza.africa').replace(/\/$/, '')

/** Shop product id for a bot_products row, or null when there is no live page. */
export function shopProductId(row: { shop_product_id?: unknown } | null | undefined): number | null {
  const id = Number(row?.shop_product_id)
  return Number.isInteger(id) && id > 0 ? id : null
}

/** https://shop.peza.africa/product/<id>, tagged so web analytics can tell which bot message sent the visitor. */
export function shopProductUrl(id: number, campaign: string): string {
  const params = new URLSearchParams({ utm_source: 'whatsapp', utm_medium: 'bot', utm_campaign: campaign })
  return `${SHOP_BASE}/product/${id}?${params.toString()}`
}

/** The product page link for a bot_products row, or null when it has none yet. */
export function shopProductLink(row: { shop_product_id?: unknown } | null | undefined, campaign: string): string | null {
  const id = shopProductId(row)
  return id ? shopProductUrl(id, campaign) : null
}

/**
 * Ask the shop to sync one seller now, instead of waiting for its daily run.
 * Returns bot_products.id → shop product id (null = no live page yet), or null
 * if the shop could not be reached. Never throws. Call it inside next/server
 * `after()` so the customer's reply is not held up.
 */
export async function requestShopSync(businessId: string): Promise<Record<string, number | null> | null> {
  const secret = process.env.CATALOG_SYNC_SECRET
  if (!secret || !businessId) return null
  try {
    const res = await fetch(`${SHOP_BASE}/api/cron/bot-catalog?business=${encodeURIComponent(businessId)}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      console.error('shop sync failed:', res.status)
      return null
    }
    const body = (await res.json()) as { links?: Record<string, number | null> }
    return body.links ?? {}
  } catch (e) {
    console.error('shop sync error:', e instanceof Error ? e.message : e)
    return null
  }
}
