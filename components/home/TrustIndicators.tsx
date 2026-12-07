import { Banknote, MapPin, RotateCcw, ShieldCheck } from "lucide-react";
import { TRUST_ITEMS } from "@/data/homepage";
import { MOBILE_MONEY_NOTE } from "@/lib/site";

const ICONS = { cash: Banknote, shield: ShieldCheck, returns: RotateCcw, track: MapPin } as const;

export default function TrustIndicators() {
  return (
    <section aria-label="Why shop with Peza" className="border-b border-line bg-cream">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <h2 className="sr-only">Why shop with Peza</h2>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((t) => {
            const Icon = ICONS[t.icon];
            return (
              <li key={t.title} className="flex items-start gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-emerald shadow-[var(--shadow-card)]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-[15px] font-bold text-ink">{t.title}</h3>
                  <p className="mt-0.5 text-[14px] leading-snug text-ink-soft">{t.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-[13px] text-ink-soft">
          <span className="font-semibold text-ink">Payments:</span> cash on delivery today. {MOBILE_MONEY_NOTE}
        </p>
      </div>
    </section>
  );
}
