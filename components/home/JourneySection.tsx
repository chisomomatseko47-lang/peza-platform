import { ArrowRight, Check, MessageCircle, ShoppingBag, Store } from "lucide-react";
import { JOURNEYS } from "@/data/homepage";
import { shopLink, waLink, SELL_URL } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";

const META = {
  shop: { Icon: ShoppingBag, href: shopLink("/shop", "journey_shop"), external: false, tint: "bg-gold text-obsidian" },
  sell: { Icon: Store, href: SELL_URL, external: false, tint: "bg-espresso text-gold" },
  connect: { Icon: MessageCircle, href: waLink(), external: true, tint: "bg-emerald-ui text-white" },
} as const;

export default function JourneySection() {
  return (
    <section aria-labelledby="journeys-title" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          id="journeys-title"
          kicker="One platform, three ways in"
          title="Whatever you came to do, start here."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
          {JOURNEYS.map((j) => {
            const m = META[j.key];
            return (
              <a
                key={j.key}
                href={m.href}
                {...(m.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] sm:p-7"
              >
                <span className={`grid h-12 w-12 place-items-center rounded-2xl ${m.tint}`}>
                  <m.Icon className="h-6 w-6" aria-hidden />
                </span>
                <p className="kicker mt-6 text-ink-soft">{j.kicker}</p>
                <h3 className="mt-2 text-[22px] font-extrabold leading-tight text-ink">{j.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{j.body}</p>
                <ul className="mt-5 space-y-2">
                  {j.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2 text-[14px] font-medium text-ink">
                      <Check className="h-4 w-4 text-emerald" strokeWidth={3} aria-hidden /> {pt}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-[15px] font-bold text-ink">
                  {j.cta}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
