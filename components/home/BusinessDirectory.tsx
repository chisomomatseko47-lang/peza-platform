import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Plus } from "lucide-react";
import { STORE_SPOTLIGHTS } from "@/data/catalog";
import { shopLink, SELL_URL } from "@/lib/site";
import { BrandMark } from "./BrandLogo";
import { SectionHeading } from "./SectionHeading";

/** "Featured sellers". Only real, approved stores are listed — the last card recruits the next one. */
export default function BusinessDirectory() {
  return (
    <section aria-labelledby="stores-title" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <SectionHeading
          id="stores-title"
          kicker="Featured sellers"
          title="Shop by store."
          lead="Every store on Peza is reviewed before it goes live. More Zambian businesses are joining every week."
        />
        <ul className="mt-9 grid gap-4 md:grid-cols-3">
          {STORE_SPOTLIGHTS.map((s) => (
            <li key={s.name}>
              <a
                href={shopLink(s.href, "store_spotlight")}
                className="group flex h-full flex-col rounded-[var(--radius-card)] bg-espresso p-6 text-cream shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-obsidian ring-1 ring-gold/30">
                    <BrandMark size={34} />
                  </span>
                  <div>
                    <h3 className="flex items-center gap-1.5 text-[17px] font-bold">
                      {s.name}
                      {s.verified ? <BadgeCheck className="h-4.5 w-4.5 text-[#3ddc6f]" aria-label="Verified store" /> : null}
                    </h3>
                    <p className="flex items-center gap-1 text-[13px] text-cream/60">
                      <MapPin className="h-3.5 w-3.5" aria-hidden /> {s.location}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed text-cream/80">{s.tagline}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {s.tags.map((t) => (
                    <li key={t} className="rounded-full border border-white/12 px-2.5 py-1 text-[12px] text-cream/75">
                      {t}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[15px] font-bold text-gold">
                  Visit store <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </a>
            </li>
          ))}
          <li>
            <Link
              href={SELL_URL}
              className="group flex h-full flex-col justify-between rounded-[var(--radius-card)] border-2 border-dashed border-gold/60 bg-ivory p-6 transition hover:border-gold hover:bg-cream"
            >
              <div>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold text-obsidian">
                  <Plus className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-ink">Your business, featured here</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
                  From Soweto Market to East Park — list your products and reach shoppers across Zambia.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-bold text-ink">
                Register your store <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
