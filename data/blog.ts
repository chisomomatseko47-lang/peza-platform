// Peza blog posts. Every number has a linked source; every claim about Peza matches the live product
// (cash on delivery today, mobile money coming soon, returns per the shop's lawyer-approved policy).
// Status "review" = written, waiting for the owner's approval in the pull request. Publishing = merging.
import { CHANGE_OF_MIND_DAYS, REFUND_DAYS, WHATSAPP_DISPLAY, SELL_URL } from "@/lib/site";

export interface BlogSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string; // meta description, ≤160 chars
  category: "Seller guides" | "Shopper guides" | "Business tips" | "Market insight";
  published: string; // ISO date
  updated?: string;
  readMinutes: number;
  author: string;
  lead: string;
  sections: BlogSection[];
  sources?: { title: string; url: string }[];
  cta: { label: string; href: string };
}

const SHOP = "https://shop.peza.africa";

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "how-to-start-selling-online-zambia",
    title: "How to Start Selling Online in Zambia: A Practical Guide",
    description: "A step-by-step guide for Zambian small businesses: photos, Kwacha pricing, delivery, cash on delivery and getting your first online orders.",
    category: "Seller guides",
    published: "2026-12-08",
    readMinutes: 6,
    author: "Peza Team",
    lead:
      "You don’t need a website, a developer or a big budget to sell online in Zambia. You need good photos, honest prices, a way to deliver and a channel your customers already use. Here is how to get there, step by step.",
    sections: [
      {
        heading: "1. Decide what you will sell online first",
        paragraphs: [
          "Start with the 10 to 20 products that already sell well in your shop or stall. Online buyers can’t touch the goods, so items that are easy to describe — phones, clothing in standard sizes, groceries, kitchen items — are the easiest place to start.",
          "Check you can keep them in stock. Nothing loses an online customer faster than ordering something that turns out to be sold out.",
        ],
      },
      {
        heading: "2. Take photos that sell",
        bullets: [
          "Use daylight near a window, not a flash.",
          "Put the product on a plain background — a white sheet works.",
          "Take one photo from the front, one from the side and one showing size (in a hand, next to a phone).",
          "Photograph the actual item you are selling, not a picture from the internet. Buyers notice, and real photos build trust.",
        ],
      },
      {
        heading: "3. Price in Kwacha, and show the full price",
        paragraphs: [
          "Write the price in Kwacha (for example K1,250) and say clearly whether delivery is included. Hidden extras at the door are the most common reason buyers refuse an order.",
          "Only show a “was” price if the item really was sold at that price. Invented discounts damage trust and can break consumer protection rules.",
        ],
      },
      {
        heading: "4. Plan delivery before your first order",
        paragraphs: [
          "Decide which areas you deliver to, how long it takes and what it costs. Many Zambian addresses are described by landmarks rather than street numbers, so ask for a landmark and a phone number with every order.",
          "On Peza, orders can be delivered by Peza riders, who share a live tracking link with the customer on WhatsApp.",
        ],
      },
      {
        heading: "5. Offer a payment method people trust",
        paragraphs: [
          "Cash on delivery remains the payment method most first-time online buyers are comfortable with: they see the goods, then pay. Peza orders are cash on delivery today. Airtel Money and MTN MoMo are coming soon.",
        ],
      },
      {
        heading: "6. Put your products where buyers already are",
        paragraphs: [
          "You can sell from your own WhatsApp Business catalogue, a social media page, or a marketplace. A marketplace like Peza gives you a listing on the web shop and inside WhatsApp at the same time, plus order alerts and a seller dashboard, so orders don’t get buried in chats.",
          "Peza is running a pilot for Lusaka businesses: the first 50 SMEs pay nothing for 3 months.",
        ],
      },
      {
        heading: "7. Answer fast and keep your word",
        paragraphs: [
          "Reply to questions quickly, deliver when you said you would, and handle returns politely. Good service is what brings buyers back and what makes them recommend you.",
        ],
      },
    ],
    cta: { label: "Register your business on Peza", href: SELL_URL },
  },
  {
    slug: "ussd-shopping-guide-zambia",
    title: "Shopping Online With Little Data or a Basic Phone in Zambia",
    description: "How to shop online in Zambia when data is expensive or your phone is basic: WhatsApp ordering, light web pages, cash on delivery — and where USSD fits.",
    category: "Shopper guides",
    published: "2026-12-08",
    readMinutes: 4,
    author: "Peza Team",
    lead:
      "Data bundles cost money, and not everyone has a new smartphone. The good news: you can shop online without using much data at all. Here’s how, and an honest note on USSD.",
    sections: [
      {
        heading: "Order inside WhatsApp",
        paragraphs: [
          `WhatsApp text messages use very little data compared with browsing photo-heavy websites. On Peza you can send “Hi” to ${WHATSAPP_DISPLAY} and browse, order and track inside the chat, in English, Nyanja or Bemba.`,
        ],
        bullets: [
          "Type “menu” any time to start again.",
          "Type “cart” to see what you’ve added.",
          "Type “track” to follow your order.",
        ],
      },
      {
        heading: "Save data when you browse",
        bullets: [
          "Turn on data saver in your browser or phone settings.",
          "Search for the exact item instead of scrolling long pages.",
          "Use Wi-Fi to look at photos, then order later by WhatsApp.",
        ],
      },
      {
        heading: "Pay when the goods arrive",
        paragraphs: [
          "Peza orders are cash on delivery: you pay in Kwacha after you have seen your goods. If something is wrong or damaged, you can refuse it at the door and pay nothing.",
        ],
      },
      {
        heading: "What about USSD?",
        paragraphs: [
          "USSD — the *codes you dial on any phone — is how many Zambians already use mobile money, and it works without data or a smartphone. Peza does not offer USSD shopping yet. We are building towards it so that people with basic phones can check prices and order too. Until then, WhatsApp is the lightest way to shop with Peza.",
        ],
      },
    ],
    cta: { label: "Chat with Peza on WhatsApp", href: "https://wa.me/260573322357?text=Hi" },
  },
  {
    slug: "top-selling-products-zambia-2025",
    title: "What You Can Buy on Peza: A Guide to the Categories",
    description: "Phones, perfume, watches, kitchen appliances, baby items, groceries and farm inputs: a plain guide to what's available on Peza and how to buy it.",
    category: "Shopper guides",
    published: "2026-12-08",
    readMinutes: 4,
    author: "Peza Team",
    lead:
      "Peza is still young, so we won’t pretend to have a “top 10 best-sellers” list. What we can do is show you what is on the shelves today, and how to buy it safely.",
    sections: [
      {
        heading: "Phones and tech",
        paragraphs: [
          "Phones and tablets from Samsung, Apple, Tecno, Infinix and Itel, from budget 4G handsets to flagship foldables, priced in Kwacha. Check the storage and RAM in the product name (for example 128GB/4GB) and whether a charger is included.",
        ],
      },
      {
        heading: "Beauty and perfume",
        paragraphs: ["Men’s and women’s fragrances, skincare and makeup. Product pages list the size (for example 100ml) so you can compare prices fairly."],
      },
      {
        heading: "Watches and fashion",
        paragraphs: ["Men’s and women’s watches, gift sets, bags and clothing. Look for the material (stainless steel, leather) in the title."],
      },
      {
        heading: "Home and kitchen",
        paragraphs: ["Kettles, toasters, cookware and small appliances. Check the wattage and plug type before you order."],
      },
      {
        heading: "Baby and kids, outdoor and camping",
        paragraphs: ["Carriers, rockers and baby essentials, plus camping chairs, cookware and outdoor kits."],
      },
      {
        heading: "Groceries and farm inputs",
        paragraphs: ["Staples such as rice and sugar, and farm inputs like seed and day-old chicks. Farmers and produce buyers can also use AgriMarket on WhatsApp to list crops and check market prices."],
      },
      {
        heading: "How to buy safely",
        bullets: [
          "Read the full product name and description before ordering.",
          "Pay cash on delivery after you have seen the goods.",
          "Refuse an order at the door if it is wrong or damaged — you pay nothing.",
          `Changed your mind? Most items can be returned within ${CHANGE_OF_MIND_DAYS} days of delivery, with refunds within ${REFUND_DAYS} days of the item reaching us.`,
        ],
      },
    ],
    cta: { label: "Browse all products", href: `${SHOP}/shop?utm_source=peza.africa&utm_medium=referral&utm_campaign=blog_categories` },
  },
  {
    slug: "airtel-money-for-businesses-zambia",
    title: "Mobile Money for Zambian Small Businesses: What to Know",
    description: "Why mobile money matters for Zambian SMEs, what the 2025 Bank of Zambia figures show, merchant vs personal wallets, the transaction levy and cash on delivery.",
    category: "Business tips",
    published: "2026-12-08",
    readMinutes: 5,
    author: "Peza Team",
    lead:
      "Mobile money is now part of everyday life in Zambia. If you run a small business, here’s what the numbers say, what to set up, and how it fits with selling online.",
    sections: [
      {
        heading: "How big is mobile money in Zambia?",
        paragraphs: [
          "Bank of Zambia figures presented in 2026 show mobile money transactions worth K891.6 billion in 2025, up from K105.8 billion in 2020. Active mobile money wallets roughly doubled over the same period, to about 17 million, and the number of active agents grew to about 540,000.",
          "In short: most of your customers already have a wallet, and an agent is rarely far away.",
        ],
      },
      {
        heading: "Use a merchant account, not your personal wallet",
        paragraphs: [
          "Airtel Money and MTN MoMo both offer merchant or business accounts. Keeping business payments separate from personal money makes your records cleaner, helps when you apply for credit, and looks more professional to customers. Ask your provider which documents you need — usually your NRC and business registration details.",
        ],
      },
      {
        heading: "Know the costs",
        paragraphs: [
          "Since 1 January 2025, the Mobile Money Transaction Levy Act applies to mobile money transactions. Provider fees and the levy can change, so check current rates with your provider and the Zambia Revenue Authority, and build them into your prices instead of surprising customers at checkout.",
        ],
      },
      {
        heading: "Keep good records",
        bullets: [
          "Download or screenshot your statement every week.",
          "Write the order number in the payment reference when you can.",
          "Reconcile payments against orders before you dispatch goods.",
        ],
      },
      {
        heading: "Where Peza fits",
        paragraphs: [
          "Today, Peza orders are cash on delivery: the customer pays in Kwacha after seeing the goods. Airtel Money and MTN MoMo payments are coming soon. When they launch, we’ll update this guide with exactly how payouts work for sellers.",
        ],
      },
    ],
    sources: [
      { title: "Bank of Zambia — The role of mobile money in promoting financial inclusion (ITU workshop, May 2026)", url: "https://www.itu.int/en/ITU-T/Workshops-and-Seminars/qos/20260512/Documents/Godwin%20SICHONE.pdf" },
      { title: "Mobile Money Transaction Levy Act, 2024 (ZambiaLII)", url: "https://zambialii.org/akn/zm/act/2024/25/eng@2024-12-26" },
    ],
    cta: { label: "Sell on Peza", href: SELL_URL },
  },
  {
    slug: "zambia-ecommerce-growth-2025",
    title: "Selling Online in Zambia: What the Latest Numbers Say",
    description: "Mobile connections, internet users and mobile money in Zambia, from DataReportal and the Bank of Zambia — and what they mean for small businesses selling online.",
    category: "Market insight",
    published: "2026-12-08",
    readMinutes: 5,
    author: "Peza Team",
    lead:
      "You’ll see big claims about Zambian e-commerce online, often with no source. Here are the numbers we could verify, where they come from, and what they mean if you sell.",
    sections: [
      {
        heading: "Phones are everywhere",
        paragraphs: [
          "DataReportal’s Digital 2027 report for Zambia counts about 27.0 million cellular mobile connections in October 2026 — more connections than people, because many Zambians carry more than one SIM.",
        ],
      },
      {
        heading: "Internet use is growing, but slowly",
        paragraphs: [
          "The same report puts the number of people using the internet at about 6.73 million, up around 2.8% in a year. That means most Zambians are still offline or use very little data — which is why WhatsApp ordering, light web pages and cash on delivery matter so much.",
        ],
      },
      {
        heading: "Money already moves on phones",
        paragraphs: [
          "Bank of Zambia figures show mobile money transactions worth K891.6 billion in 2025, across about 17 million active wallets. Customers are used to paying by phone; online stores that accept mobile money will meet them where they are.",
        ],
      },
      {
        heading: "What this means for sellers",
        bullets: [
          "Design for the phone first: small screens, slow connections, little data.",
          "Be where customers chat — WhatsApp — not only on a website.",
          "Offer cash on delivery now, and mobile money as soon as you can.",
          "Build trust with real photos, clear Kwacha prices and an easy returns promise.",
        ],
      },
      {
        heading: "A note on numbers",
        paragraphs: [
          "Reliable data on how much Zambians spend online is still scarce. If you see a dramatic growth percentage without a named source, treat it with caution. We’ll update this article as new official figures are published.",
        ],
      },
    ],
    sources: [
      { title: "DataReportal — Digital 2027: Zambia", url: "https://datareportal.com/reports/digital-2027-zambia" },
      { title: "Bank of Zambia — The role of mobile money in promoting financial inclusion (ITU workshop, May 2026)", url: "https://www.itu.int/en/ITU-T/Workshops-and-Seminars/qos/20260512/Documents/Godwin%20SICHONE.pdf" },
    ],
    cta: { label: "Start selling on Peza", href: SELL_URL },
  },
  {
    slug: "whatsapp-commerce-guide-zambia",
    title: "Selling on WhatsApp in Zambia: A Guide for Small Businesses",
    description: "Set up WhatsApp Business, build a catalogue, handle orders without losing them in chats, stay safe from scams, and sell through Peza on WhatsApp.",
    category: "Seller guides",
    published: "2026-12-08",
    readMinutes: 7,
    author: "Peza Team",
    lead:
      "For many Zambian businesses, WhatsApp already is the shop. The problem is that orders get buried in chats, prices are retyped all day and nothing is tracked. Here’s how to sell on WhatsApp properly.",
    sections: [
      {
        heading: "1. Use WhatsApp Business, not your personal account",
        paragraphs: [
          "The free WhatsApp Business app lets you add your business name, address, opening hours and a short description, so customers know they are talking to a real business. Use a separate number for the business if you can.",
        ],
      },
      {
        heading: "2. Build a catalogue",
        bullets: [
          "Add each product with a clear photo, the Kwacha price and a short description.",
          "Keep names consistent: brand, model, size or colour.",
          "Remove items as soon as they sell out.",
        ],
      },
      {
        heading: "3. Save quick replies",
        paragraphs: [
          "Create quick replies for the questions you answer every day: delivery areas and fees, payment, returns and opening hours. It saves time and keeps your answers consistent.",
        ],
      },
      {
        heading: "4. Don’t let orders get lost",
        paragraphs: [
          "Use labels (New order, Paid, Delivered) and confirm every order in writing: items, total, delivery address or landmark, and payment method. When you sell through Peza, every order arrives as an alert on WhatsApp and in your seller dashboard, so nothing is missed.",
        ],
      },
      {
        heading: "5. Stay safe",
        bullets: [
          "Never share PINs or one-time codes, even with someone who says they are from a mobile money provider.",
          "Check that money has actually arrived in your account — don’t trust a screenshot.",
          "Be careful with buyers who overpay and ask for a refund of the difference.",
        ],
      },
      {
        heading: "6. Reach more buyers with Peza",
        paragraphs: [
          `Peza lists your products on shop.peza.africa and inside the Peza WhatsApp chat (${WHATSAPP_DISPLAY}), where shoppers can browse and order in English, Nyanja or Bemba. Orders are cash on delivery today, with Airtel Money and MTN MoMo coming soon. The first 50 Lusaka SMEs in our pilot pay nothing for 3 months.`,
        ],
      },
    ],
    cta: { label: "Register your business", href: SELL_URL },
  },
];

export const getPost = (slug: string) => BLOG_POSTS.find((p) => p.slug === slug);

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00+02:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lusaka" });
}
