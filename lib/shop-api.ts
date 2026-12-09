// Server-only reads of the live shop catalogue (shop.peza.africa public tRPC procedures).
// The homepage is statically rendered and revalidated (ISR), so shoppers never wait on this.
import { SHOP_URL } from "./site";
import { FEATURED_SNAPSHOT, NEWEST_SNAPSHOT } from "@/data/catalog-snapshot";

export interface ShopProduct {
  id: number;
  name: string;
  price: string | number;
  comparePrice: string | number | null;
  image: string | null;
  categorySlug: string | null;
  vendor: string | null;
  stock: number | null;
  rating: string | number | null;
  reviewCount: number | null;
}

/** Seconds between background refreshes of catalogue data. */
export const CATALOG_REVALIDATE = 1800;

async function trpcQuery<T>(procedure: string, input?: unknown): Promise<T | null> {
  const qs = input === undefined ? "" : `?input=${encodeURIComponent(JSON.stringify({ json: input }))}`;
  try {
    const res = await fetch(`${SHOP_URL}/api/trpc/${procedure}${qs}`, {
      next: { revalidate: CATALOG_REVALIDATE },
      signal: AbortSignal.timeout(5000),
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: { data?: { json?: T } } };
    return body.result?.data?.json ?? null;
  } catch {
    return null;
  }
}

/**
 * The shop still holds a handful of demo seed products (stock photos, invented vendors).
 * Never show those on the homepage: only real listings with a real product photo.
 */
function isRealListing(p: ShopProduct): boolean {
  return Boolean(p.image) && !p.image!.includes("images.unsplash.com") && Number(p.price) > 0;
}

/**
 * A "was" price is only shown when the shop records a higher compare price.
 * We never invent discounts.
 */
export function genuineDiscount(p: ShopProduct): number | null {
  const price = Number(p.price);
  const was = Number(p.comparePrice);
  if (!was || !price || was <= price) return null;
  const pct = Math.round(((was - price) / was) * 100);
  return pct >= 5 ? pct : null;
}

function clean(list: ShopProduct[] | null, fallback: ShopProduct[], n: number): ShopProduct[] {
  const real = (list ?? []).filter(isRealListing);
  return (real.length >= 4 ? real : fallback).slice(0, n);
}

export async function getFeaturedProducts(n = 10): Promise<ShopProduct[]> {
  return clean(await trpcQuery<ShopProduct[]>("product.featured"), FEATURED_SNAPSHOT, n);
}

export async function getNewestProducts(n = 10): Promise<ShopProduct[]> {
  const list = await trpcQuery<ShopProduct[]>("product.list", { limit: 40, sort: "newest" });
  return clean(list, NEWEST_SNAPSHOT, n);
}

export function productUrl(p: ShopProduct, campaign = "homepage_shelf"): string {
  const url = new URL(`/product/${p.id}`, SHOP_URL);
  url.searchParams.set("utm_source", "peza.africa");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}
