import Image from "next/image";
import { CATEGORY_LABELS } from "@/data/catalog";
import { formatK, waLink } from "@/lib/site";
import { genuineDiscount, productUrl, type ShopProduct } from "@/lib/shop-api";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Honest product card: real photo, Kwacha price, discount only when the shop records one,
 * stock state and seller. Ratings are deliberately NOT shown: imported products carry review
 * scores from the source retailer, not from Peza customers. Add them back once reviews are Peza's own. Two actions: view & buy on the shop,
 * or order inside WhatsApp (the way many Zambian shoppers prefer).
 */
export default function ProductCard({ p, campaign }: { p: ShopProduct; campaign: string }) {
  const url = productUrl(p, campaign);
  const discount = genuineDiscount(p);
  const inStock = p.stock == null || p.stock > 0;
  const label = p.categorySlug ? CATEGORY_LABELS[p.categorySlug] : undefined;
  const waText = `Hi Peza, I'd like to order: ${p.name} (${formatK(p.price)})\n${url}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <a href={url} className="relative block aspect-square bg-white" tabIndex={-1} aria-hidden>
        {p.image ? (
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 240px, (min-width: 768px) 25vw, 46vw"
            className="object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
          />
        ) : null}
        {discount ? (
          <span className="absolute left-3 top-3 rounded-full bg-copper px-2.5 py-1 text-[12px] font-bold text-white">
            −{discount}%
          </span>
        ) : null}
      </a>

      <div className="flex flex-1 flex-col border-t border-line p-3.5 sm:p-4">
        {label ? <p className="kicker !text-[10px] !tracking-[0.18em] text-ink-soft">{label}</p> : null}
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-[1.3] text-ink sm:text-[15px]">
          <a href={url} className="after:absolute after:inset-0 after:content-['']">
            {p.name}
          </a>
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <p className="price font-heading text-[19px] font-extrabold text-ink sm:text-[20px]">{formatK(p.price)}</p>
          {discount ? <p className="price text-[13px] text-ink-soft line-through">{formatK(p.comparePrice!)}</p> : null}
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium text-ink">
          <span className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-emerald-ui" : "bg-copper"}`} aria-hidden />
          {inStock ? "In stock" : "Out of stock"}
        </p>
        {p.vendor ? <p className="mt-0.5 truncate text-[12.5px] text-ink-soft">Sold by {p.vendor}</p> : null}

        <div className="relative z-10 mt-auto flex gap-1.5 pt-3.5 sm:gap-2">
          <a
            href={url}
            className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-gold px-2 text-[14px] font-bold text-obsidian transition hover:bg-amber"
          >
            View &amp; buy
          </a>
          <a
            href={waLink(waText)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Order ${p.name} on WhatsApp`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-ui text-white transition hover:bg-emerald-deep"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
        </div>
      </div>
    </article>
  );
}
