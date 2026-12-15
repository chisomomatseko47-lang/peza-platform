// Interactive WhatsApp menu for Peza: tappable buttons and list menus instead of numbered text.
// Pure helpers (payload builders, shop reads, formatters). The glue that decides what to do on each
// tap lives in app/api/whatsapp/route.ts. Server-only.
//
// Everything customer-facing here comes from the live shop (shop.peza.africa public tRPC reads),
// never from invented data. Infobip payload shapes follow its WhatsApp interactive-message API;
// inbound reply shapes are parsed defensively and logged so they can be confirmed against a real
// payload (same caveat as the rest of the webhook).

import { SHOP_URL, SITE_URL, COD_EXPLAINER } from './site'

// ── Limits WhatsApp enforces on interactive messages ──────────────────────────
export const LIMITS = { buttonTitle: 20, rowTitle: 24, rowDesc: 72, sectionTitle: 24, listButton: 20, body: 1024, footer: 60 }

export function clip(s: string, max: number): string {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim()
  return t.length <= max ? t : t.slice(0, Math.max(0, max - 1)).trimEnd() + '…'
}

export function isMenuEnabled(): boolean {
  return process.env.WA_INTERACTIVE === '1'
}

// ── Money and dates ───────────────────────────────────────────────────────────
export function kwacha(n: number | string | null | undefined): string {
  const v = Number(n)
  if (!Number.isFinite(v)) return ''
  return 'K' + v.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

function shortDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Lusaka' })
}

// ── Shop reads (public tRPC) ──────────────────────────────────────────────────
export interface ShopProduct {
  id: number
  name: string
  price: string | number
  image: string | null
  categoryId: number | null
  categorySlug: string | null
  vendor: string | null
}
export interface ShopCategory { id: number; name: string; slug: string; parentId: number | null; isActive: boolean }
export interface MarketRow { id: number; category: string; item: string; price: string; change: string | null; isUp: boolean | null; updatedAt: string; market?: string | null; unit?: string | null }

async function trpc<T>(proc: string, input?: unknown): Promise<T | null> {
  const qs = input === undefined ? '' : `?input=${encodeURIComponent(JSON.stringify({ json: input }))}`
  try {
    const res = await fetch(`${SHOP_URL}/api/trpc/${proc}${qs}`, {
      signal: AbortSignal.timeout(6000),
      headers: { accept: 'application/json' },
    })
    if (!res.ok) return null
    const body = (await res.json()) as { result?: { data?: { json?: T } } }
    return body.result?.data?.json ?? null
  } catch {
    return null
  }
}

/** Real product with a real photo and a real price. The shop still holds a few demo seeds; skip them. */
export function isRealListing(p: ShopProduct): boolean {
  return Boolean(p.image) && !String(p.image).includes('images.unsplash.com') && Number(p.price) > 0
}

export async function getCategories(): Promise<ShopCategory[]> {
  return ((await trpc<ShopCategory[]>('category.list')) ?? []).filter(c => c.isActive)
}

export async function getProducts(opts: { categoryId?: number; search?: string; limit?: number; offset?: number }): Promise<ShopProduct[]> {
  const input: Record<string, unknown> = { limit: opts.limit ?? 3 }
  if (opts.categoryId) input.categoryId = opts.categoryId
  if (opts.search) input.search = opts.search
  if (opts.offset) input.offset = opts.offset
  return ((await trpc<ShopProduct[]>('product.list', input)) ?? []).filter(isRealListing)
}

export async function getMarketRows(): Promise<MarketRow[]> {
  return (await trpc<MarketRow[]>('market.list')) ?? []
}

export function productUrl(id: number, campaign: string): string {
  const p = new URLSearchParams({ utm_source: 'whatsapp', utm_medium: 'bot', utm_campaign: campaign })
  return `${SHOP_URL}/product/${id}?${p.toString()}`
}


// ── Jobs (the shop's public opps.search route) ────────────────────────────────
export interface ShopJob {
  id: number; slug: string; title: string; category: string | null; organisationName: string | null
  summary: string | null; province: string | null; town: string | null; nationwide: boolean
  employmentType: string | null; salaryMin: number | null; salaryMax: number | null
  salaryPeriod: string | null; salaryCurrency: string | null; deadline: string | null
}

export async function getJobs(opts: { q?: string; limit?: number } = {}): Promise<ShopJob[]> {
  const input: Record<string, unknown> = { department: 'jobs', limit: opts.limit ?? 10 }
  if (opts.q) input.q = opts.q
  const r = await trpc<{ items?: ShopJob[] }>('opps.search', input)
  return r?.items ?? []
}

export function jobUrl(slug: string): string {
  const p = new URLSearchParams({ utm_source: 'whatsapp', utm_medium: 'bot', utm_campaign: 'jobs' })
  return `${SHOP_URL}/opportunities/o/${slug}?${p.toString()}`
}

const JOB_TYPE: Record<string, string> = { full_time: 'Full time', part_time: 'Part time', contract: 'Contract', internship: 'Internship', temporary: 'Temporary' }

function jobPlace(j: ShopJob): string {
  if (j.nationwide) return 'Nationwide'
  return [j.town, j.province].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', ') || 'Zambia'
}

export function jobRows(jobs: ShopJob[]): RowSpec[] {
  return jobs.slice(0, 10).map(j => ({
    id: `job:${j.id}`,
    title: j.title,
    description: [j.organisationName, jobPlace(j)].filter(Boolean).join(' · '),
  }))
}

export function jobDetail(j: ShopJob): string {
  const lines = [`*${clip(j.title, 100)}*`]
  if (j.organisationName) lines.push(j.organisationName)
  lines.push(`📍 ${jobPlace(j)}`)
  if (j.employmentType) lines.push(`🕒 ${JOB_TYPE[j.employmentType] || j.employmentType.replace(/_/g, ' ')}`)
  if (j.salaryMin || j.salaryMax) {
    const cur = !j.salaryCurrency || j.salaryCurrency === 'ZMW' ? 'K' : `${j.salaryCurrency} `
    const range = j.salaryMin && j.salaryMax ? `${cur}${j.salaryMin.toLocaleString('en-US')} - ${cur}${j.salaryMax.toLocaleString('en-US')}` : `${cur}${(j.salaryMin || j.salaryMax)!.toLocaleString('en-US')}`
    lines.push(`💰 ${range}${j.salaryPeriod ? ` per ${j.salaryPeriod}` : ''}`)
  }
  if (j.deadline) lines.push(`⏳ Apply by ${shortDate(j.deadline)}`)
  if (j.summary) lines.push('', clip(j.summary, 300))
  lines.push('', `Full details and how to apply:\n${jobUrl(j.slug)}`, '', '⚠️ Never pay money to get a job. Peza jobs are free to apply for.')
  return clip(lines.join('\n'), LIMITS.body)
}

/** "jobs" or "jobs driver" typed as text. Returns the search term ('' for plain "jobs"), or null. */
export function jobsQuery(text: string): string | null {
  const m = text.trim().toLowerCase().match(/^(?:jobs?|vacancies|vacancy|work)(?:\s+(?:in|for|as)?\s*(.{2,40}))?$/)
  return m ? (m[1] || '').trim() : null
}

// ── Customer-facing text ──────────────────────────────────────────────────────
const GROUP_LABEL: Record<string, string> = {
  fuel: '⛽ Fuel (per litre)',
  currency: '💱 Exchange rates',
  commodities: '🌽 Crops and commodities',
  inputs: '🐔 Farm inputs and feed',
}
const GROUP_ORDER = ['fuel', 'currency', 'commodities', 'inputs']

/** Market prices straight from the shop. Each price shows its own date when it is more than 14 days old. */
export function marketPricesText(rows: MarketRow[], now = new Date()): string {
  if (!rows.length) return 'Market prices are not available right now. Please try again in a little while.'
  const groups = new Map<string, MarketRow[]>()
  for (const r of rows) {
    const k = GROUP_ORDER.includes(r.category) ? r.category : 'commodities'
    groups.set(k, [...(groups.get(k) ?? []), r])
  }
  const parts: string[] = ['📈 *Market prices*', 'From the Peza shop. Older prices show the date they were last updated.']
  for (const k of GROUP_ORDER) {
    const g = groups.get(k)
    if (!g?.length) continue
    parts.push('', `*${GROUP_LABEL[k]}*`)
    for (const r of g) {
      const ageDays = (now.getTime() - new Date(r.updatedAt).getTime()) / 86400000
      const stale = ageDays > 14 ? ` (as of ${shortDate(r.updatedAt)})` : ''
      const price = String(r.price).startsWith('K') ? r.price : kwacha(r.price)
      parts.push(`• ${r.item}: ${price}${stale}`)
    }
  }
  return parts.join('\n')
}

export function productBody(p: ShopProduct): string {
  const lines = [`*${clip(p.name, 90)}*`, kwacha(p.price)]
  if (p.vendor) lines.push(`Sold by ${clip(p.vendor, 40)}`)
  lines.push('', 'See it before you pay.')
  return clip(lines.join('\n'), LIMITS.body).replace(/\s*\n\s*/g, '\n')
}

export function buyMessage(p: { id: number; name: string }): string {
  return `🛒 *${clip(p.name, 90)}*\n\nOrder it here:\n${productUrl(p.id, 'order_button')}\n\n${COD_EXPLAINER}`
}

// ── Infobip interactive payloads ──────────────────────────────────────────────
export interface ButtonSpec { id: string; title: string }
export interface RowSpec { id: string; title: string; description?: string }

export function buttonsPayload(from: string, to: string, body: string, buttons: ButtonSpec[], imageUrl?: string, footer?: string) {
  return {
    from,
    to,
    content: {
      ...(imageUrl ? { header: { type: 'IMAGE', mediaUrl: imageUrl } } : {}),
      body: { text: clip(body, LIMITS.body) },
      ...(footer ? { footer: { text: clip(footer, LIMITS.footer) } } : {}),
      action: {
        buttons: buttons.slice(0, 3).map(b => ({ type: 'REPLY', id: b.id, title: clip(b.title, LIMITS.buttonTitle) })),
      },
    },
  }
}

export function listPayload(from: string, to: string, body: string, buttonLabel: string, sectionTitle: string, rows: RowSpec[], footer?: string) {
  return {
    from,
    to,
    content: {
      body: { text: clip(body, LIMITS.body) },
      ...(footer ? { footer: { text: clip(footer, LIMITS.footer) } } : {}),
      action: {
        title: clip(buttonLabel, LIMITS.listButton),
        sections: [{
          title: clip(sectionTitle, LIMITS.sectionTitle),
          rows: rows.slice(0, 10).map(r => ({
            id: r.id,
            title: clip(r.title, LIMITS.rowTitle),
            ...(r.description ? { description: clip(r.description, LIMITS.rowDesc) } : {}),
          })),
        }],
      },
    },
  }
}

export const GREETING_IMAGE = `${SITE_URL}/wa/greeting.jpg`
export const GREETING_TEXT = 'Muli bwanji? Welcome to Peza.'

export const GREETING_BUTTONS: ButtonSpec[] = [
  { id: 'shop', title: '🛍️ Shop' },
  { id: 'prices', title: '📈 Market prices' },
  { id: 'menu', title: '☰ Menu' },
]

export const MENU_ROWS: RowSpec[] = [
  { id: 'shop', title: '🛍️ Shop', description: 'Phones, groceries, home, beauty and more' },
  { id: 'agri', title: '🌽 AgriMarket', description: 'Sell or buy farm produce' },
  { id: 'prices', title: '📈 Market prices', description: 'Fuel, exchange rates, maize and feed' },
  { id: 'jobs', title: '💼 Jobs', description: 'Latest jobs across Zambia' },
  { id: 'search', title: '🔍 Search products', description: 'Type what you are looking for' },
  { id: 'track', title: '📦 Track my order', description: 'Where is my order?' },
  { id: 'sell', title: '🏪 Sell on Peza', description: 'Open your shop on Peza' },
  { id: 'help', title: '❓ Help', description: 'Orders, delivery and payment' },
  { id: 'human', title: '💬 Talk to a person', description: 'Chat with the Peza team' },
]

/** Shop categories worth showing first, in this order. Matched by slug so renames in the shop do not break it. */
export const SHOP_CATEGORY_ORDER = ['groceries', 'phones-tablets', 'laptops', 'electronics', 'beauty', 'home', 'baby-kids', 'fashion', 'books', 'agro']

export function categoryRows(cats: ShopCategory[]): RowSpec[] {
  const bySlug = new Map(cats.map(c => [c.slug, c]))
  return SHOP_CATEGORY_ORDER.map(s => bySlug.get(s)).filter((c): c is ShopCategory => Boolean(c))
    .map(c => ({ id: `cat:${c.id}:0`, title: c.name }))
}

// ── Inbound parsing ───────────────────────────────────────────────────────────
const GREETINGS = ['hi', 'hello', 'hey', 'hie', 'hallo', 'start', 'menu', 'home', 'mwabonwa', 'bwanji', 'muli bwanji', 'mwapoka']
export function isGreeting(text: string): boolean {
  return GREETINGS.includes(text.trim().toLowerCase().replace(/[!.?]+$/g, ''))
}

/**
 * The id of the button or list row a customer tapped. Infobip's field names for this are not
 * confirmed against a real payload yet, so look in every documented place; the caller logs the raw
 * shape when this returns null for an interactive message.
 */
export function parseReply(result: any): { id: string; title?: string } | null {
  const m = result?.message ?? result?.content?.[0] ?? {}
  const type = String(m?.type || '').toUpperCase()
  const id = m?.id ?? m?.postbackData ?? m?.buttonId ?? m?.rowId ?? m?.interactiveButtonReply?.id ?? m?.interactiveListReply?.id ?? m?.listReply?.id ?? m?.buttonReply?.id
  if (id && (type.includes('INTERACTIVE') || type.includes('BUTTON') || type.includes('LIST') || type.includes('REPLY'))) {
    return { id: String(id), title: m?.title ?? m?.text }
  }
  return null
}

export function isInteractiveType(result: any): boolean {
  const t = String(result?.message?.type || result?.content?.[0]?.type || '').toUpperCase()
  return t.includes('INTERACTIVE') || t.includes('BUTTON') || t.includes('LIST_REPLY')
}

/** Words the existing bot already understands. Never treat these as a product search. */
const RESERVED = new Set(['track', 'cart', 'help', 'reorder', 'confirm', 'yes', 'no', 'cancel', 'stop', 'skip', 'back', 'problem', 'dispute', 'complaint', 'agent', 'human', 'vwilani'])
export function looksLikeSearch(text: string): boolean {
  const t = text.trim().toLowerCase()
  if (t.length < 3 || t.length > 60) return false
  if (/^\d+$/.test(t)) return false
  if (/^__image_url__:/.test(t)) return false
  if (RESERVED.has(t)) return false
  return !t.split(/\s+/).some(w => RESERVED.has(w) && ['problem', 'dispute', 'complaint', 'agent', 'human', 'vwilani'].includes(w))
}

export const COD_TEXT = `💵 Cash on delivery: ${COD_EXPLAINER} Peza never asks for your mobile money PIN.`
export const SHOP_HOME = SHOP_URL
