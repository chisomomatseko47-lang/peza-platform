import { ArrowRight, Bell, ChartLine, Search, Wheat } from "lucide-react";
import { AGRI_FEATURES } from "@/data/homepage";
import { shopLink, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./WhatsAppIcon";

const ICONS = [Wheat, Search, ChartLine, Bell];

export default function AgriMarketSection() {
  return (
    <section id="agrimarket" aria-labelledby="agri-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-deep via-[#0f6b24] to-emerald text-white shadow-[var(--shadow-lift)]">
          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:p-14">
            <div>
              <p className="kicker text-amber">AgriMarket</p>
              <h2 id="agri-title" className="mt-3 text-[1.9rem] font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.6rem]">
                From the farm in Mkushi to buyers across Zambia.
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/85">
                Farmers list their harvest and buyers find produce in one WhatsApp chat — with market prices so everyone
                trades with their eyes open.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={waLink("Hi")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-white px-6 text-[16px] font-bold text-emerald-deep transition hover:bg-cream"
                >
                  <WhatsAppIcon className="h-5 w-5" /> Open AgriMarket
                </a>
                <a
                  href={shopLink("/agro", "agrimarket")}
                  className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/35 px-6 text-[16px] font-semibold text-white transition hover:bg-white/10"
                >
                  Shop farm inputs <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
              <p className="mt-4 text-[13px] text-white/70">
                Send “Hi”, then choose AgriMarket from the menu.
              </p>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {AGRI_FEATURES.map((f, i) => {
                const Icon = ICONS[i];
                return (
                  <li key={f.title} className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber text-emerald-deep">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[17px] font-bold">{f.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/80">{f.body}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
