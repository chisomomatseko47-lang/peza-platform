import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import MobileActionBar from "@/components/home/MobileActionBar";
import CookieConsent from "@/components/home/CookieConsent";
import { BLOG_POSTS, formatDate, getPost } from "@/data/blog";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false; // unknown slugs are a real 404

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `${SITE_URL}/blog/${post.slug}`,
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const external = /^https?:/.test(post.cta.href);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.published,
      dateModified: post.updated ?? post.published,
      author: { "@type": "Organization", name: post.author, url: SITE_URL },
      publisher: { "@id": `${SITE_URL}/#organization` },
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
      inLanguage: "en-ZM",
      ...(post.sources?.length ? { citation: post.sources.map((s) => s.url) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
      ],
    },
  ];

  return (
    <div className="peza-home min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main">
        <article>
          <header className="bg-obsidian text-cream">
            <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
              <nav aria-label="Breadcrumb" className="text-[14px] text-cream/60">
                <Link href="/blog" className="inline-flex items-center gap-1 rounded hover:text-gold">
                  <ArrowLeft className="h-4 w-4" aria-hidden /> All guides
                </Link>
              </nav>
              <p className="kicker mt-6 text-gold">{post.category}</p>
              <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.1] sm:text-[2.6rem]">{post.title}</h1>
              <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-cream/65">
                <span>{post.author}</span>
                <time dateTime={post.published}>{formatDate(post.published)}</time>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden /> {post.readMinutes} min read</span>
              </p>
            </div>
          </header>

          <div className="bg-ivory">
            <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
              <p className="text-[19px] leading-relaxed text-ink">{post.lead}</p>

              {post.sections.map((s) => (
                <section key={s.heading} className="mt-10">
                  <h2 className="text-[1.4rem] font-extrabold leading-snug text-ink sm:text-[1.6rem]">{s.heading}</h2>
                  {s.paragraphs?.map((p, i) => (
                    <p key={i} className="mt-4 text-[17px] leading-[1.75] text-ink-soft">{p}</p>
                  ))}
                  {s.bullets ? (
                    <ul className="mt-4 space-y-2.5">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex gap-3 text-[17px] leading-[1.6] text-ink-soft">
                          <Check className="mt-1 h-4.5 w-4.5 shrink-0 text-emerald" strokeWidth={3} aria-hidden />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}

              {post.sources?.length ? (
                <aside className="mt-12 rounded-2xl border border-line bg-white p-5">
                  <h2 className="text-[15px] font-bold text-ink">Sources</h2>
                  <ul className="mt-2 space-y-1.5">
                    {post.sources.map((s) => (
                      <li key={s.url} className="text-[14px]">
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emerald-deep underline underline-offset-2 hover:text-ink">
                          {s.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </aside>
              ) : null}

              <div className="mt-10 rounded-[1.5rem] bg-espresso p-6 text-cream sm:p-8">
                <p className="text-[18px] font-extrabold">Ready when you are.</p>
                <a
                  href={post.cta.href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-5 text-[15px] font-bold text-obsidian hover:bg-amber"
                >
                  {post.cta.label} <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </article>

        <section aria-labelledby="more-title" className="border-t border-line bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 id="more-title" className="text-[1.4rem] font-extrabold text-ink">More guides</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-ivory p-5 transition hover:border-gold/60">
                    <p className="kicker text-emerald-deep">{p.category}</p>
                    <span className="mt-2 text-[17px] font-bold leading-snug text-ink">{p.title}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[14px] font-bold text-ink">
                      Read <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      <MobileActionBar />
      <CookieConsent />
    </div>
  );
}
