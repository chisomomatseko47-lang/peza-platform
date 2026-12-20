"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { shopLink, waLink, SELL_URL } from "@/lib/site";

/**
 * Mobile: thumb-reach action bar that appears once the hero CTAs scroll away.
 * Desktop: a single floating WhatsApp button (Brand Bible: persistent Emerald chat trigger).
 */
export default function MobileActionBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 560);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-espresso/95 px-3 pt-2.5 backdrop-blur-md transition-transform duration-300 md:hidden ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}
        aria-hidden={!show}
      >
        <div className="flex gap-2">
          <a
            href={shopLink("/shop", "mobile_bar")}
            tabIndex={show ? 0 : -1}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gold text-[15px] font-bold text-obsidian"
          >
            Shop now
          </a>
          <Link
            href={SELL_URL}
            tabIndex={show ? 0 : -1}
            className="flex h-12 flex-1 items-center justify-center rounded-xl border border-cream/25 text-[15px] font-semibold text-cream"
          >
            Sell
          </Link>
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? 0 : -1}
            aria-label="Chat with Peza on WhatsApp"
            className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-ui text-white"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
        </div>
      </div>

      <a
        href={waLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Peza on WhatsApp"
        className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 place-items-center rounded-full bg-emerald-ui text-white shadow-[0_12px_32px_-8px_rgba(22,138,46,0.7)] transition hover:scale-105 hover:bg-emerald-deep md:grid"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </>
  );
}
