import { HOME_CATEGORIES } from "@/data/catalog";
import {
  COMPANY_NAME,
  COMPANY_PHONE,
  INVESTOR_DECK_URL,
  SALES_EMAIL,
  SUPPORT_EMAIL,
  WHATSAPP_DISPLAY,
  shopLink,
  waLink,
  SELL_URL,
} from "@/lib/site";
import { BrandLockup } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

export default function Footer() {
  const cols: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
      title: "Shop",
      links: [
        ...HOME_CATEGORIES.slice(0, 6).map((c) => ({ label: c.name, href: shopLink(c.href, "footer") })),
        { label: "All products", href: shopLink("/shop", "footer") },
      ],
    },
    {
      title: "Sell & grow",
      links: [
        { label: "Start selling", href: SELL_URL },
        { label: "AgriMarket", href: "/#agrimarket" },
        { label: "Market prices", href: shopLink("/market-prices", "footer") },
        { label: "Suppliers Hub", href: shopLink("/suppliers", "footer") },
        { label: "Seller dashboard", href: "/dashboard" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "Delivery costs", href: shopLink("/shipping", "footer") },
        { label: "Returns & refunds", href: shopLink("/returns", "footer") },
        { label: "FAQ", href: "/#faq" },
        { label: "WhatsApp support", href: waLink("Hi Peza, I need help with "), external: true },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Peza", href: shopLink("/about", "footer") },
        { label: "Blog", href: "/blog" },
        { label: "Investors", href: INVESTOR_DECK_URL, external: true },
        { label: "Contact", href: `mailto:${SUPPORT_EMAIL}` },
      ],
    },
  ];

  return (
    <footer className="bg-obsidian text-cream" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">Peza</h2>
      <div aria-hidden className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-14 sm:px-6 lg:px-8 lg:pb-12">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <BrandLockup width={280} className="-ml-3" />
            <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-cream/65">
              Zambia’s commerce platform — built in Lusaka by {COMPANY_NAME}.
            </p>
            <div className="mt-6 space-y-2 text-[15px]">
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-cream/85 hover:text-gold">
                <WhatsAppIcon className="h-4 w-4 text-[#3ddc6f]" /> <span className="price">{WHATSAPP_DISPLAY}</span>
              </a>
              <a href={`tel:+${COMPANY_PHONE}`} className="block text-cream/70 hover:text-gold">
                Call the same number
              </a>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="block text-cream/70 hover:text-gold">
                <span className="text-cream/50">General:</span> {SUPPORT_EMAIL}
              </a>
              <a href={`mailto:${SALES_EMAIL}`} className="block text-cream/70 hover:text-gold">
                <span className="text-cream/50">Sales &amp; sellers:</span> {SALES_EMAIL}
              </a>
              <p className="text-cream/50">Waterfalls, Lusaka, Zambia</p>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <h3 className="kicker text-cream/50">{c.title}</h3>
                <ul className="mt-4 space-y-1">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="inline-block py-1.5 text-[15px] text-cream/75 hover:text-gold"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {COMPANY_NAME}. Lusaka, Zambia.</p>
          <p>
            Cash on delivery · Airtel Money &amp; MTN MoMo coming soon ·{" "}
            <button type="button" data-cookie-settings className="underline underline-offset-2 hover:text-gold">Cookie preferences</button>
          </p>
        </div>
      </div>
    </footer>
  );
}
