import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Truck } from "lucide-react";
import { HERO } from "@/data/homepage";
import { formatK, shopLink, waLink, SELL_URL } from "@/lib/site";
import { productUrl, type ShopProduct } from "@/lib/shop-api";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Concept 1 split hero on Obsidian. LCP is the H1 text (no canvas, no video): instant on low-end Android.
 * Right side shows REAL live products so the first screen proves this is a working store.
 */
export default function HeroSection({ products }: { products: ShopProduct[] }) {
  const [a, b, c] = products;
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-obsidian text-cream">
      {/* Ambient brand light — pure CSS */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 78% 30%, rgba(245,166,35,0.22) 0%, rgba(245,166,35,0) 60%), radial-gradient(45% 40% at 10% 90%, rgba(22,138,46,0.18) 0%, rgba(22,138,46,0) 70%), radial-gradient(30% 30% at 95% 95%, rgba(217,56,0,0.14) 0%, rgba(217,56,0,0) 70%)",
        }}
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-12 pt-8 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <p className="kicker text-gold">{HERO.kicker}</p>
          <h1
            id="hero-title"
            className="mt-4 text-[2.15rem] font-extrabold leading-[1.05] text-cream sm:text-5xl lg:text-[3.6rem]"
          >
            Zambia’s marketplace, built for{" "}
            <span className="bg-gradient-to-r from-amber via-gold to-gold-deep bg-clip-text text-transparent">
              how we really trade.
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-cream/75 sm:mt-5 sm:text-lg">{HERO.lead}</p>

          <div className="rise rise-3 mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
            <a
              href={shopLink("/shop", "hero")}
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-gold px-5 sm:px-7 text-[16px] font-bold text-obsidian shadow-[0_12px_32px_-12px_rgba(245,166,35,0.9)] transition hover:bg-amber"
            >
              Shop now
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-0.5" aria-hidden />
            </a>
            <Link
              href={SELL_URL}
              className="inline-flex h-14 items-center justify-center rounded-2xl border border-cream/25 px-5 sm:px-7 text-[16px] font-semibold text-cream transition hover:border-gold hover:text-amber"
            >
              Start selling
            </Link>
          </div>
          {products.length ? (
            <div className="rise rise-3 mt-6 sm:hidden">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-cream/55">Live on Peza now</p>
              <ul className="mt-2.5 grid grid-cols-3 gap-2">
                {products.slice(0, 3).map((p, i) => (
                  <li key={p.id}>
                    <a href={productUrl(p, "hero_strip")} className="block overflow-hidden rounded-xl bg-white">
                      <span className="relative block aspect-square">
                        {p.image ? (
                          <Image src={p.image} alt={p.name} fill sizes="30vw" priority={i === 0} className="object-contain p-1.5" />
                        ) : null}
                      </span>
                      <span className="price block border-t border-line px-2 py-1.5 font-heading text-[13px] font-extrabold text-ink">
                        {formatK(p.price)}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="rise rise-3 mt-4 inline-flex items-center gap-2 rounded-lg py-2 text-[15px] font-semibold text-[#3ddc6f] hover:text-[#5be887]"
          >
            <WhatsAppIcon className="h-5 w-5" /> Prefer chat? Order on WhatsApp
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>

          <ul className="rise rise-4 mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6">
            {HERO.assurances.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[14px] font-medium text-cream/80">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald/25 text-[#3ddc6f]">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Commerce preview — live products */}
        {a ? (
          <div className="relative mx-auto hidden h-[460px] w-full max-w-[500px] sm:block" aria-label="Products available on Peza now">
            <HeroCard p={a} className="absolute left-[21%] top-[2%] z-20 w-[45%] float-slow" priority />
            {b ? <HeroCard p={b} className="absolute right-0 top-[8%] z-10 w-[32%] rotate-[4deg]" /> : null}
            {c ? <HeroCard p={c} className="absolute bottom-[6%] left-0 z-10 w-[32%] -rotate-[4deg]" /> : null}

            <div className="absolute bottom-0 right-0 z-30 w-[54%] rounded-2xl rounded-br-sm bg-[#1f2c34] p-3.5 shadow-2xl ring-1 ring-white/10">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#3ddc6f]">
                <WhatsAppIcon className="h-3.5 w-3.5" /> Peza
              </p>
              <p className="mt-1 text-[13px] leading-snug text-[#e9edef]">
                Order confirmed ✅ Your rider is on the way. Pay cash when it arrives.
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8696a0]">
                <Truck className="h-3.5 w-3.5" aria-hidden /> Live tracking link sent
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function HeroCard({ p, className = "", priority = false }: { p: ShopProduct; className?: string; priority?: boolean }) {
  return (
    <a
      href={productUrl(p, "hero_card")}
      className={`block overflow-hidden rounded-[1.25rem] bg-white text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-black/5 transition hover:-translate-y-1 ${className}`}
    >
      <div className="relative aspect-square bg-white">
        {p.image ? (
          <Image
            src={p.image}
            alt={p.name}
            fill
            sizes="(min-width: 1024px) 280px, 240px"
            priority={priority}
            className="object-contain p-3"
          />
        ) : null}
      </div>
      <div className="border-t border-line px-3.5 py-3">
        <p className="line-clamp-1 text-[13px] font-medium text-ink-soft">{p.name}</p>
        <p className="price mt-0.5 font-heading text-[18px] font-extrabold text-ink">{formatK(p.price)}</p>
      </div>
    </a>
  );
}
