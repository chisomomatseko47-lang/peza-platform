import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import MobileActionBar from "@/components/home/MobileActionBar";
import CookieConsent from "@/components/home/CookieConsent";
import { BLOG_POSTS, formatDate } from "@/data/blog";
import { SITE_URL, waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/home/WhatsAppIcon";

export const metadata: Metadata = {
  title: "Blog — Guides for Zambian Sellers and Shoppers",
  description:
    "Practical guides for Zambian businesses and shoppers: selling online, WhatsApp commerce, mobile money, shopping with little data, and what the latest numbers say.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Peza Blog — Guides for Zambian Sellers and Shoppers",
    description: "Practical, sourced guides on selling and shopping online in Zambia.",
    url: `${SITE_URL}/blog`,
  },
};

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Peza Blog",
    url: `${SITE_URL}/blog`,
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: BLOG_POSTS.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.published })),
  };

  return (
    <div className="peza-home min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main">
        <section className="bg-obsidian text-cream">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
            <p className="kicker text-gold">Peza blog</p>
            <h1 className="mt-3 max-w-3xl text-[2.1rem] font-extrabold leading-[1.08] sm:text-5xl">
              Guides for selling and shopping in Zambia.
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-cream/75">
              Practical, plain-English advice. Every number links to its source.
            </p>
          </div>
        </section>

        <section className="bg-ivory">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <Link
              href={`/blog/${featured.slug}`}
              className="group block rounded-[1.5rem] border border-line bg-white p-6 shadow-[var(--shadow-card)] transition hover:shadow-[var(--shadow-lift)] sm:p-9"
            >
              <p className="kicker text-emerald-deep">Featured · {featured.category}</p>
              <h2 className="mt-3 max-w-3xl text-[1.6rem] font-extrabold leading-tight text-ink sm:text-[2.1rem]">{featured.title}</h2>
              <p className="mt-3 max-w-3xl text-[16px] leading-relaxed text-ink-soft">{featured.lead}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ink-soft">
                <span>{formatDate(featured.published)}</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden /> {featured.readMinutes} min read</span>
                <span className="inline-flex items-center gap-1 font-bold text-ink">Read the guide <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden /></span>
              </p>
            </Link>

            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/blog/${p.slug}`}
                    className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
                  >
                    <p className="kicker text-emerald-deep">{p.category}</p>
                    <h2 className="mt-2 text-[19px] font-extrabold leading-snug text-ink">{p.title}</h2>
                    <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-soft">{p.description}</p>
                    <p className="mt-auto flex items-center justify-between pt-5 text-[13px] text-ink-soft">
                      <span>{formatDate(p.published)}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden /> {p.readMinutes} min</span>
                    </p>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-12 flex flex-col items-start gap-4 rounded-[1.5rem] bg-espresso p-6 text-cream sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <h2 className="text-[20px] font-extrabold">Get new guides on WhatsApp</h2>
                <p className="mt-1 text-[15px] text-cream/70">We’ll message you when a new guide is out — nothing else.</p>
              </div>
              <a
                href={waLink("Hi Peza, please send me new blog guides")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-ui px-5 text-[15px] font-bold text-white hover:bg-emerald-deep"
              >
                <WhatsAppIcon className="h-5 w-5" /> Subscribe on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <MobileActionBar />
      <CookieConsent />
    </div>
  );
}
