import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import {
  CHANGE_OF_MIND_DAYS,
  COMPANY_NAME,
  COMPANY_PHONE,
  SALES_EMAIL,
  SITE_URL,
  SHOP_URL,
  SUPPORT_EMAIL,
  WHATSAPP_NUMBER,
} from "@/lib/site";

const TITLE = "Peza — Shop & Sell Online in Zambia | Cash on Delivery";
const DESCRIPTION =
  "Shop phones, beauty, fashion, home and groceries from Zambian sellers online or on WhatsApp. Check your goods, then pay cash on delivery. Sell to all of Zambia.";

export const viewport: Viewport = {
  themeColor: "#2B1B0E",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | Peza Zambia",
  },
  description: DESCRIPTION,
  applicationName: "Peza",
  authors: [{ name: COMPANY_NAME, url: SITE_URL }],
  creator: COMPANY_NAME,
  publisher: COMPANY_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_ZM",
    url: SITE_URL,
    siteName: "Peza",
    title: "Peza — Buy. Sell. Connect. Zambia’s commerce platform",
    description:
      "Shop Zambian sellers online or on WhatsApp. Check your goods, then pay cash on delivery. Businesses: sell to all of Zambia.",
    // Image comes from app/opengraph-image.tsx
  },
  twitter: {
    card: "summary_large_image",
    title: "Peza — Buy. Sell. Connect.",
    description: "Shop Zambian sellers online or on WhatsApp. Pay cash on delivery.",
  },
  category: "shopping",
  verification: {
    google: "nlRYmwkCoTK_tapIEFfA72l7kRPQKZW4r7euvA1DbQY",
  },
  other: {
    "geo.region": "ZM",
    "geo.placename": "Lusaka, Zambia",
  },
};

// Site-wide entity graph: who Peza is, how to reach it, and its store policies.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "OnlineStore",
      "@id": `${SITE_URL}/#organization`,
      name: "Peza",
      alternateName: ["Peza Africa", "Peza Zambia"],
      slogan: "Buy. Sell. Connect.",
      description:
        "Zambian commerce platform for shopping and selling online and on WhatsApp, with cash on delivery, built in Lusaka by Kivara Technologies.",
      url: SITE_URL,
      logo: `${SITE_URL}/peza-logo.png`,
      image: `${SITE_URL}/opengraph-image`,
      email: SUPPORT_EMAIL,
      telephone: `+${COMPANY_PHONE}`,
      parentOrganization: { "@type": "Organization", name: COMPANY_NAME },
      areaServed: { "@type": "Country", name: "Zambia" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lusaka",
        addressRegion: "Lusaka Province",
        addressCountry: "ZM",
      },
      contactPoint: [
        {
          "@type": "ContactPoint",
          contactType: "customer support",
          telephone: `+${WHATSAPP_NUMBER}`,
          availableLanguage: ["English", "Bemba", "Nyanja"],
          areaServed: "ZM",
          email: SUPPORT_EMAIL,
        },
        {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: `+${WHATSAPP_NUMBER}`,
          email: SALES_EMAIL,
          availableLanguage: ["English", "Bemba", "Nyanja"],
          areaServed: "ZM",
        },
      ],
      sameAs: [SHOP_URL, `https://wa.me/${WHATSAPP_NUMBER}`],
      paymentAccepted: "Cash",
      currenciesAccepted: "ZMW",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "ZM",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: CHANGE_OF_MIND_DAYS,
        url: `${SHOP_URL}/returns`,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Peza",
      inLanguage: "en-ZM",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZM" className={fontVariables}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
