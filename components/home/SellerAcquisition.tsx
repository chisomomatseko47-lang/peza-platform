"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { SELLER_CATEGORIES, SELLER_PILLARS } from "@/data/homepage";
import { SELL_URL, waLink } from "@/lib/site";
import SellerDashboardPreview from "./SellerDashboardPreview";
import { WhatsAppIcon } from "./WhatsAppIcon";

/** Zambian mobile: 9 digits starting 7/9 (Airtel 97/77, MTN 96/76, Zamtel 95, Peza 57…), with or without +260/0. */
function normaliseZmPhone(raw: string): string | null {
  const d = raw.replace(/[^\d]/g, "");
  const local = d.startsWith("260") ? d.slice(3) : d.startsWith("0") ? d.slice(1) : d;
  return /^[579]\d{8}$/.test(local) ? `+260${local}` : null;
}

export default function SellerAcquisition() {
  const [form, setForm] = useState({ name: "", phone: "", business: "", category: "" });
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const phone = normaliseZmPhone(form.phone);
    if (!form.name.trim() || !form.business.trim()) return setError("Please add your name and business name.");
    if (!phone) return setError("Please enter a Zambian WhatsApp number, e.g. 097 123 4567.");
    setError(null);
    // Same "SELLER:" message format the team already processes from the old form.
    const msg =
      "SELLER:\n" +
      `Name: ${form.name.trim()}\n` +
      `Phone: ${phone}\n` +
      `Business: ${form.business.trim()}` +
      (form.category ? `\nCategory: ${form.category}` : "");
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
    setSent(true);
  }

  const field =
    "mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-4 text-[16px] text-ink placeholder:text-ink-soft/60 focus:border-gold focus:outline-none focus:ring-4 focus:ring-gold/20";

  return (
    <section id="sell" aria-labelledby="sell-title" className="relative overflow-hidden bg-espresso text-cream">
      <div aria-hidden className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-gold/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="contents lg:block">
           <div className="order-1">
            <p className="kicker text-gold">For businesses</p>
            <h2 id="sell-title" className="mt-3 text-[1.9rem] font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.9rem]">
              Your storefront is already in your customers’ phones.
            </h2>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-cream/75">
              Catalogue, orders and cash-on-delivery sales — on the web shop and inside WhatsApp. No website to build, no app for
              your customers to download.
            </p>
           </div>

            <ul className="order-3 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:mt-9">
              {SELLER_PILLARS.map((p) => (
                <li key={p.title} className="flex gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold">
                    <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-bold text-cream">{p.title}</h3>
                    <p className="mt-0.5 text-[14px] leading-snug text-cream/65">{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 hidden lg:block">
              <SellerDashboardPreview />
            </div>
          </div>

          {/* Registration */}
          <div className="order-2 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[1.5rem] bg-ivory p-6 text-ink shadow-2xl sm:p-8">
              {!sent ? (
                <form onSubmit={submit} noValidate>
                  <p className="kicker text-emerald-deep">Free 3-month pilot</p>
                  <h3 className="mt-2 text-[24px] font-extrabold leading-tight">Register your business</h3>
                  <a href={SELL_URL} className="mt-4 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gold text-[16px] font-bold text-obsidian transition hover:brightness-95">
                    Sign up on the Peza shop <ArrowRight className="h-5 w-5" aria-hidden />
                  </a>
                  <p className="mt-4 text-center text-[13px] font-semibold text-ink-soft">Or send us your details on WhatsApp</p>
                  <p className="mt-2 text-[15px] text-ink-soft">
                    Takes two minutes. We’ll message you on WhatsApp to set up your store.
                  </p>
                  <div className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="s-name" className="text-[14px] font-semibold">Your name</label>
                      <input id="s-name" autoComplete="name" required value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} placeholder="e.g. Grace Mwale" />
                    </div>
                    <div>
                      <label htmlFor="s-phone" className="text-[14px] font-semibold">WhatsApp number</label>
                      <input id="s-phone" type="tel" inputMode="tel" autoComplete="tel" required value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} placeholder="097 123 4567" />
                    </div>
                    <div>
                      <label htmlFor="s-biz" className="text-[14px] font-semibold">Business name</label>
                      <input id="s-biz" autoComplete="organization" required value={form.business}
                        onChange={(e) => setForm({ ...form, business: e.target.value })} className={field} placeholder="e.g. Mama Grace Groceries" />
                    </div>
                    <div>
                      <label htmlFor="s-cat" className="text-[14px] font-semibold">
                        What do you sell? <span className="font-normal text-ink-soft">(optional)</span>
                      </label>
                      <select id="s-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={field}>
                        <option value="">Choose a category</option>
                        {SELLER_CATEGORIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <p role="alert" aria-live="polite" className="mt-3 min-h-5 text-[14px] font-medium text-copper">
                    {error}
                  </p>
                  <button type="submit" className="mt-2 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-ui text-[16px] font-bold text-white transition hover:bg-emerald-deep">
                    <WhatsAppIcon className="h-5 w-5" /> Continue on WhatsApp
                  </button>
                  <p className="mt-3 text-center text-[13px] text-ink-soft">
                    Opens WhatsApp with your details filled in. Just press send.
                  </p>
                </form>
              ) : (
                <div className="py-6 text-center" role="status">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald/15 text-emerald">
                    <Check className="h-7 w-7" strokeWidth={3} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[22px] font-extrabold">Almost done — press send in WhatsApp</h3>
                  <p className="mt-2 text-[15px] text-ink-soft">
                    Once we receive your message, we’ll reply on WhatsApp to set up your store.
                  </p>
                  <button type="button" onClick={() => setSent(false)} className="mt-5 inline-flex items-center gap-1.5 text-[15px] font-bold text-ink">
                    WhatsApp didn’t open? Try again <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 lg:hidden">
          <SellerDashboardPreview />
        </div>
      </div>
    </section>
  );
}
