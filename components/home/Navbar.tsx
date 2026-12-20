"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, X, ArrowRight } from "lucide-react";
import { BrandMark } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { NAV_LINKS } from "@/data/homepage";
import { SHOP_URL, shopLink, waLink, SELL_URL } from "@/lib/site";

function SearchForm({ autoFocus = false, onSubmit }: { autoFocus?: boolean; onSubmit?: () => void }) {
  return (
    <form action={`${SHOP_URL}/shop`} method="get" role="search" onSubmit={onSubmit} className="relative w-full">
      <label htmlFor={autoFocus ? "peza-search-m" : "peza-search"} className="sr-only">
        Search products on Peza
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/60" aria-hidden />
      <input
        id={autoFocus ? "peza-search-m" : "peza-search"}
        name="q"
        type="search"
        autoFocus={autoFocus}
        enterKeyHint="search"
        placeholder="Search phones, perfume, rice…"
        className="h-11 w-full rounded-full border border-white/12 bg-white/8 pl-10 pr-4 text-[15px] text-cream placeholder:text-cream/50 transition focus:border-gold/70 focus:bg-white/12 focus:outline-none"
      />
      <input type="hidden" name="utm_source" value="peza.africa" />
      <input type="hidden" name="utm_medium" value="search" />
    </form>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 bg-espresso transition-shadow ${
        scrolled ? "shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)]" : ""
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:font-semibold focus:text-obsidian"
      >
        Skip to content
      </a>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Peza home">
          <BrandMark size={36} priority />
          <span className="font-display text-[17px] font-bold tracking-[0.18em] text-cream">PEZA</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3 py-2 text-[14px] font-medium text-cream/75 transition hover:bg-white/8 hover:text-cream"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden max-w-xs flex-1 md:block xl:max-w-sm">
          <SearchForm />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Search"}
            aria-expanded={searchOpen}
            aria-controls="peza-mobile-search"
            className="grid h-11 w-11 place-items-center rounded-full text-cream/85 hover:bg-white/8 md:hidden"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <Link
            href={SELL_URL}
            className="hidden h-11 items-center rounded-full border border-cream/25 px-4 text-[14px] font-semibold text-cream transition hover:border-gold hover:text-amber sm:inline-flex"
          >
            Start selling
          </Link>
          <a
            href={shopLink("/shop", "nav")}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-gold px-4 text-[14px] font-bold text-obsidian shadow-[0_6px_20px_-8px_rgba(245,166,35,0.8)] transition hover:bg-amber"
          >
            Shop now
          </a>
          <button
            ref={menuBtn}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="peza-drawer"
            className="grid h-11 w-11 place-items-center rounded-full text-cream hover:bg-white/8 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {/* Mobile search row */}
      <div id="peza-mobile-search" hidden={!searchOpen} className="border-t border-white/8 px-4 pb-3 pt-2 md:hidden">
        {searchOpen ? <SearchForm autoFocus onSubmit={() => setSearchOpen(false)} /> : null}
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden ${open ? "visible" : "pointer-events-none invisible"}`}
        style={{ transition: open ? "visibility 0s" : "visibility 0s linear 300ms" }}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-obsidian/70 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <div
          id="peza-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-espresso shadow-2xl transition-transform duration-300 ease-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/8 px-5">
            <span className="flex items-center gap-2.5">
              <BrandMark size={32} />
              <span className="font-display text-[15px] font-bold tracking-[0.18em] text-cream">PEZA</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                menuBtn.current?.focus();
              }}
              aria-label="Close menu"
              className="grid h-11 w-11 place-items-center rounded-full text-cream hover:bg-white/8"
              tabIndex={open ? 0 : -1}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <ul className="flex-1 overflow-y-auto px-3 py-4">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className="flex items-center justify-between rounded-xl px-4 py-4 text-[17px] font-semibold text-cream hover:bg-white/6"
                >
                  {l.label}
                  <ArrowRight className="h-4 w-4 text-gold" aria-hidden />
                </a>
              </li>
            ))}
            <li>
              <Link
                href="/blog"
                tabIndex={open ? 0 : -1}
                className="flex items-center justify-between rounded-xl px-4 py-4 text-[17px] font-semibold text-cream hover:bg-white/6"
              >
                Blog
                <ArrowRight className="h-4 w-4 text-gold" aria-hidden />
              </Link>
            </li>
          </ul>
          <div className="space-y-3 border-t border-white/8 p-5">
            <a
              href={shopLink("/shop", "drawer")}
              tabIndex={open ? 0 : -1}
              className="flex h-13 items-center justify-center rounded-2xl bg-gold py-3.5 text-[16px] font-bold text-obsidian"
            >
              Shop now
            </a>
            <Link
              href={SELL_URL}
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              className="flex items-center justify-center rounded-2xl border border-cream/25 py-3.5 text-[16px] font-semibold text-cream"
            >
              Start selling
            </Link>
            <a
              href={waLink()}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={open ? 0 : -1}
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-ui py-3.5 text-[16px] font-semibold text-white"
            >
              <WhatsAppIcon className="h-5 w-5" /> Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
