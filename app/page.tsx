import type { Metadata } from "next";
import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import TrustIndicators from "@/components/home/TrustIndicators";
import CategorySection from "@/components/home/CategorySection";
import { ProductShelf } from "@/components/home/ProductShelves";
import JourneySection from "@/components/home/JourneySection";
import BusinessDirectory from "@/components/home/BusinessDirectory";
import HowItWorks from "@/components/home/HowItWorks";
import SellerAcquisition from "@/components/home/SellerAcquisition";
import AgriMarketSection from "@/components/home/AgriMarketSection";
import WhatsAppSection from "@/components/home/WhatsAppSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FaqSection from "@/components/home/FaqSection";
import Footer from "@/components/home/Footer";
import MobileActionBar from "@/components/home/MobileActionBar";
import CookieConsent from "@/components/home/CookieConsent";
import { getFeaturedProducts, getNewestProducts, productUrl } from "@/lib/shop-api";
import { FAQS } from "@/data/homepage";
import { CHANGE_OF_MIND_DAYS, SITE_URL } from "@/lib/site";

// Static page, refreshed in the background every 30 minutes with the live shop catalogue.
export const revalidate = 1800;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [featured, newest] = await Promise.all([getFeaturedProducts(10), getNewestProducts(10)]);

  // Structured data that matches what is visible on the page (Google + AI answer engines).
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Trending on Peza",
      itemListElement: featured.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Product",
          name: p.name,
          image: p.image ?? undefined,
          url: productUrl(p, "jsonld"),
          offers: {
            "@type": "Offer",
            price: String(Number(p.price)),
            priceCurrency: "ZMW",
            availability:
              p.stock == null || p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "ZM",
              returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
              merchantReturnDays: CHANGE_OF_MIND_DAYS,
            },
          },
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }],
    },
  ];

  return (
    <div className="peza-home min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main id="main">
        <HeroSection products={featured.slice(0, 3)} />
        <TrustIndicators />
        <div className="pt-14 sm:pt-16">
          <CategorySection />
        </div>
        <ProductShelf
          id="trending"
          kicker="Featured"
          title="Phones and tech, priced in Kwacha."
          products={featured}
          campaign="shelf_trending"
          moreHref="/electronics"
          moreLabel="All phones & tech"
        />
        <JourneySection />
        <ProductShelf
          id="new-in"
          kicker="New in"
          title="Fresh on the shelves."
          lead="Watches, beauty, baby, kitchen and outdoor — just landed."
          products={newest}
          campaign="shelf_new"
          moreHref="/shop"
          moreLabel="Browse everything"

        />
        <BusinessDirectory />
        <HowItWorks />
        <SellerAcquisition />
        <AgriMarketSection />
        <WhatsAppSection />
        <TestimonialsSection />
        <FaqSection />
      </main>
      <Footer />
      <MobileActionBar />
      <CookieConsent />
    </div>
  );
}
