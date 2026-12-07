"use client";

import { useState } from "react";
import { SELLER_STEPS, SHOPPER_STEPS } from "@/data/homepage";
import { SectionHeading } from "./SectionHeading";

const TABS = [
  { key: "shopper", label: "I’m shopping", steps: SHOPPER_STEPS },
  { key: "seller", label: "I’m selling", steps: SELLER_STEPS },
] as const;

export default function HowItWorks() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("shopper");
  const active = TABS.find((t) => t.key === tab)!;

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="bg-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading id="how-title" kicker="How Peza works" title="Four steps. No surprises." align="center" />

        <div role="tablist" aria-label="Choose your journey" className="mx-auto mt-8 flex w-full max-w-sm rounded-full bg-cream p-1.5 ring-1 ring-line">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              id={`tab-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls={`panel-${t.key}`}
              onClick={() => setTab(t.key)}
              className={`h-11 flex-1 rounded-full text-[15px] font-bold transition ${
                tab === t.key ? "bg-espresso text-cream shadow" : "text-ink-soft hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {TABS.map((t) => (
          <div key={t.key} id={`panel-${t.key}`} role="tabpanel" aria-labelledby={`tab-${t.key}`} hidden={t.key !== active.key}>
          <ol className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-gradient-to-r from-gold/0 via-gold/60 to-gold/0 lg:block" />
            {t.steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] lg:flex-col lg:items-center lg:bg-transparent lg:p-0 lg:text-center lg:shadow-none">
                <span className="price relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full bg-espresso font-heading text-[20px] font-extrabold text-gold ring-4 ring-ivory">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[18px] font-bold text-ink lg:mt-4">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft lg:mx-auto lg:max-w-[16rem]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
