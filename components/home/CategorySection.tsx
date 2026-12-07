import { ArrowRight, Baby, Car, House, Shirt, ShoppingBasket, Smartphone, Sparkles, Sprout } from "lucide-react";
import { HOME_CATEGORIES, type CategoryIcon } from "@/data/catalog";
import { shopLink } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";

const ICONS: Record<CategoryIcon, typeof Smartphone> = {
  phone: Smartphone,
  sparkles: Sparkles,
  shirt: Shirt,
  home: House,
  basket: ShoppingBasket,
  baby: Baby,
  sprout: Sprout,
  car: Car,
};

export default function CategorySection() {
  return (
    <section id="shop" aria-labelledby="cats-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-4 pb-4 pt-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="cats-title"
          kicker="Shop by category"
          title="What are you looking for today?"
          action={
            <a
              href={shopLink("/shop", "categories_all")}
              className="hidden items-center gap-1.5 text-[15px] font-bold text-ink hover:text-emerald md:inline-flex"
            >
              All products <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          }
        />
      </div>

      {/* Mobile: two-row horizontal scroller. Desktop: 4-column grid. */}
      <div className="no-scrollbar mx-auto max-w-7xl overflow-x-auto px-4 pb-2 pt-6 sm:px-6 lg:overflow-visible lg:px-8">
        <ul className="grid w-max auto-cols-[9.5rem] grid-flow-col grid-rows-2 gap-3 lg:w-auto lg:grid-flow-row lg:grid-cols-4 lg:grid-rows-none lg:gap-4">
          {HOME_CATEGORIES.map((c) => {
            const Icon = ICONS[c.icon];
            return (
              <li key={c.href}>
                <a
                  href={shopLink(c.href, "category_tile")}
                  className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:border-gold/60 lg:flex-row lg:items-center lg:gap-4 lg:p-5"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream text-espresso transition group-hover:bg-gold group-hover:text-obsidian lg:h-14 lg:w-14">
                    <Icon className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden />
                  </span>
                  <span className="mt-3 block lg:mt-0">
                    <span className="block text-[15px] font-bold leading-tight text-ink">{c.name}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-ink-soft lg:text-[13px]">{c.blurb}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="px-4 pt-3 md:hidden">
        <a href={shopLink("/shop", "categories_all")} className="inline-flex items-center gap-1.5 py-2 text-[15px] font-bold text-ink">
          See all products <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
