import { ArrowRight } from "lucide-react";
import type { ShopProduct } from "@/lib/shop-api";
import { shopLink } from "@/lib/site";
import ProductCard from "./ProductCard";
import { SectionHeading } from "./SectionHeading";

/**
 * One product shelf. Mobile: swipeable row with scroll-snap (shows 2 cards + a peek of the 3rd, so
 * people know to swipe). Desktop: a single row of 5, so the page stays scannable.
 */
export function ProductShelf({
  id,
  kicker,
  title,
  lead,
  products,
  campaign,
  moreHref,
  moreLabel = "See all",
  tone = "ivory",
}: {
  id: string;
  kicker: string;
  title: string;
  lead?: string;
  products: ShopProduct[];
  campaign: string;
  moreHref: string;
  moreLabel?: string;
  tone?: "ivory" | "white";
}) {
  if (!products.length) return null;
  return (
    <section aria-labelledby={`${id}-title`} className={tone === "white" ? "bg-white" : "bg-ivory"}>
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        <SectionHeading
          id={`${id}-title`}
          kicker={kicker}
          title={title}
          lead={lead}
          action={
            <a
              href={shopLink(moreHref, `${campaign}_more`)}
              className="inline-flex items-center gap-1.5 text-[15px] font-bold text-ink hover:text-emerald"
            >
              {moreLabel} <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          }
        />
      </div>
      <div className="no-scrollbar mx-auto max-w-7xl snap-x snap-mandatory overflow-x-auto scroll-px-4 px-4 pb-14 pt-7 sm:scroll-px-6 sm:px-6 sm:pb-16 lg:overflow-visible lg:px-8">
        <ul className="grid w-max auto-cols-[43vw] grid-flow-col gap-3 sm:auto-cols-[30vw] md:auto-cols-[22vw] lg:w-auto lg:grid-flow-row lg:grid-cols-5 lg:gap-4">
          {products.map((p, i) => (
            <li key={p.id} className={`snap-start ${i >= 5 ? "lg:hidden" : ""}`}>
              <ProductCard p={p} campaign={campaign} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
