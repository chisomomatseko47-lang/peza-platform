"use client";

import { useEffect, useState } from "react";

/**
 * Cookie notice + Google Analytics, consent first (Zambia Data Protection Act 2021).
 * - GA4 loads only when NEXT_PUBLIC_GA4_MEASUREMENT_ID is set AND the visitor taps Accept.
 * - Without a GA4 ID it is a one-button notice (no analytics cookies are used at all).
 * - The choice is stored in this browser ("pz_consent", same key and shape as shop.peza.africa).
 * - Any element with data-cookie-settings reopens it (footer link).
 */
const GA_ID = (process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "").trim();
const gaEnabled = /^G-[A-Z0-9]+$/.test(GA_ID);
const KEY = "pz_consent";

type Consent = { analytics: boolean; at: string; v: 1 };

function read(): Consent | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Consent> | null;
    return c && c.v === 1 && typeof c.analytics === "boolean" ? (c as Consent) : null;
  } catch {
    return null;
  }
}

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

let gaStarted = false;
function startGa() {
  if (gaStarted || !gaEnabled) return;
  gaStarted = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export default function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const c = read();
    if (c?.analytics) startGa();
    // Deferred so the notice never competes with the first paint of the page.
    const t = window.setTimeout(() => setOpen(c === null), 600);
    const reopen = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-cookie-settings]")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("click", reopen);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("click", reopen);
    };
  }, []);

  if (!open) return null;

  const choose = (analytics: boolean) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ analytics, at: new Date().toISOString(), v: 1 } satisfies Consent));
    } catch {
      /* private mode: applies to this visit only */
    }
    if (analytics) startGa();
    setOpen(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-3 bottom-[5.5rem] z-[45] mx-auto max-w-md rounded-2xl border border-line bg-white p-4 text-ink shadow-[var(--shadow-lift)] md:inset-x-auto md:bottom-6 md:left-6 md:mx-0"
    >
      <p className="text-[15px] font-bold">Your privacy on Peza</p>
      <p className="mt-1 text-[13.5px] leading-relaxed text-ink-soft">
        {gaEnabled
          ? "We’d like to use Google Analytics to see which pages help people find Peza. It only switches on if you accept. No advertising cookies."
          : "This site doesn’t use advertising or analytics cookies. Your choices stay on this device."}
      </p>
      <div className="mt-3 flex gap-2">
        {gaEnabled ? (
          <>
            <button type="button" onClick={() => choose(true)} className="h-11 flex-1 rounded-xl bg-gold text-[14px] font-bold text-obsidian hover:bg-amber">
              Accept
            </button>
            <button type="button" onClick={() => choose(false)} className="h-11 flex-1 rounded-xl border border-line text-[14px] font-bold text-ink hover:bg-cream">
              Decline
            </button>
          </>
        ) : (
          <button type="button" onClick={() => choose(false)} className="h-11 flex-1 rounded-xl bg-gold text-[14px] font-bold text-obsidian hover:bg-amber">
            OK
          </button>
        )}
      </div>
    </div>
  );
}
