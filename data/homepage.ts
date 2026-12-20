// All homepage copy in one place. Voice: an astute, trustworthy local business partner (Brand Bible §5).
// Every claim here must be true of the live product today. Payment & returns wording mirrors the
// shop's shared/payments.ts and lawyer-approved shared/returnPolicy.ts.
import { CHANGE_OF_MIND_DAYS, REFUND_DAYS, SELL_URL } from "@/lib/site";

export const NAV_LINKS = [
  { label: "Shop", href: "/#shop" },
  { label: "Sell", href: SELL_URL },
  { label: "AgriMarket", href: "/#agrimarket" },
  { label: "WhatsApp", href: "/#whatsapp" },
  { label: "How it works", href: "/#how-it-works" },
] as const;

export const HERO = {
  kicker: "Buy. Sell. Connect.",
  title: "Zambia’s marketplace, built for how we really trade.",
  lead: "Shop real products from Zambian sellers online or on WhatsApp. Check your goods at the door and pay cash on delivery — no app needed.",
  assurances: ["Pay when it arrives", "Refuse wrong items, pay nothing", `${CHANGE_OF_MIND_DAYS}-day returns`],
};

export const TRUST_ITEMS = [
  {
    icon: "cash",
    title: "Cash on delivery",
    body: "Pay in Kwacha when your order arrives, after you have seen your goods.",
  },
  {
    icon: "shield",
    title: "Check before you pay",
    body: "Wrong or damaged? Refuse it at the door and pay nothing.",
  },
  {
    icon: "returns",
    title: `${CHANGE_OF_MIND_DAYS}-day returns`,
    body: `Changed your mind? Return most items within ${CHANGE_OF_MIND_DAYS} days. Refunds within ${REFUND_DAYS} days.`,
  },
  {
    icon: "track",
    title: "Live order tracking",
    body: "Follow your delivery on a live map, with updates on WhatsApp.",
  },
] as const;

export const JOURNEYS = [
  {
    key: "shop",
    kicker: "Shop",
    title: "Find it, see it, then pay.",
    body: "Phones, beauty, fashion, home and groceries from Zambian stores — with prices in Kwacha and cash on delivery.",
    cta: "Start shopping",
    points: ["Prices in Kwacha", "Cash on delivery", "Order online or by chat"],
  },
  {
    key: "sell",
    kicker: "Sell",
    title: "Your shop, in your customers’ phones.",
    body: "List your products once. Take orders from the web shop and WhatsApp, and get an alert for every sale.",
    cta: "Register your business",
    points: ["Catalogue on web + WhatsApp", "Instant order alerts", "Seller dashboard"],
  },
  {
    key: "connect",
    kicker: "Connect",
    title: "Everything in one chat.",
    body: "Shop, track orders, list a harvest or check market prices by sending one message to Peza on WhatsApp.",
    cta: "Say hi on WhatsApp",
    points: ["Works in WhatsApp", "English, Nyanja, Bemba", "No app downloads"],
  },
] as const;

export const SHOPPER_STEPS = [
  { title: "Browse", body: "Shop on shop.peza.africa or send “Hi” to Peza on WhatsApp." },
  { title: "Order", body: "Add to cart and confirm your delivery location — a landmark is fine." },
  { title: "Track", body: "We confirm on WhatsApp and you follow the rider on a live map." },
  { title: "Check & pay", body: "Inspect your goods, then pay cash. Not right? Refuse it and pay nothing." },
];

export const SELLER_STEPS = [
  { title: "Register", body: "Sign up with your phone number or email, then add your business name, area and WhatsApp number. It takes two minutes." },
  { title: "List", body: "Add products with photos and Kwacha prices. They appear on the web shop and in WhatsApp." },
  { title: "Get orders", body: "Every order lands on WhatsApp and your dashboard, so nothing gets buried in chats." },
  { title: "Deliver", body: "Hand over to a Peza rider or deliver yourself. Customers pay on delivery." },
];

export const SELLER_PILLARS = [
  { title: "Free pilot", body: "The first 50 Lusaka SMEs pay nothing for 3 months." },
  { title: "One catalogue, two storefronts", body: "Your listings show on shop.peza.africa and inside WhatsApp." },
  { title: "Order alerts", body: "Instant WhatsApp notification for every new order." },
  { title: "Delivery handled", body: "Riders, live tracking and cash collection on delivery." },
  { title: "Seller dashboard", body: "Manage products, stock, prices and orders from your phone." },
  { title: "Grow with Peza", body: "Get featured to shoppers across Zambia as your ratings build." },
];

export const SELLER_CATEGORIES = [
  "Food & Groceries",
  "Fashion & Beauty",
  "Phones & Electronics",
  "Home & Hardware",
  "Agriculture",
  "Services",
  "Other",
];

export const AGRI_FEATURES = [
  { title: "List your harvest", body: "Tell Peza the crop, quantity, location and price. Buyers contact you directly." },
  { title: "Find produce", body: "Search what farmers have listed near you — maize, soya, groundnuts and more." },
  { title: "Market prices", body: "Check current commodity prices before you sell or buy." },
  { title: "Daily price alerts", body: "Subscribe and get prices for your crops on WhatsApp every morning at 7am." },
];

/** Real Peza bot commands (app/api/webhook/route.ts). */
export const WHATSAPP_COMMANDS = [
  { cmd: "Hi", body: "Open the main menu" },
  { cmd: "cart", body: "See your cart" },
  { cmd: "track", body: "Track your orders" },
  { cmd: "reorder", body: "Repeat your last order" },
  { cmd: "menu", body: "Start over at any time" },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Peza?",
    a: "Peza is a Zambian commerce platform built in Lusaka by Kivara Technologies. You can shop from Zambian sellers on shop.peza.africa or on WhatsApp, and businesses can sell to customers across Zambia without building their own website.",
  },
  {
    q: "How do I pay for my order?",
    a: "Orders are cash on delivery. You pay in Kwacha when your order arrives, after you have seen your goods. Airtel Money and MTN MoMo are coming soon.",
  },
  {
    q: "Do I need to download an app?",
    a: "No. Shop in your phone’s browser at shop.peza.africa, or send “Hi” to Peza on WhatsApp to browse and order inside the chat.",
  },
  {
    q: "What if my order is wrong or damaged?",
    a: "Check your order when it arrives. If it is wrong or damaged, refuse it and pay nothing. If an item turns out to be faulty or not as described, we replace it or refund you and pay the return delivery.",
  },
  {
    q: "Can I return something if I change my mind?",
    a: `Yes — ask to return most items within ${CHANGE_OF_MIND_DAYS} days of delivery. Refunds are paid within ${REFUND_DAYS} days of the item reaching us. The full returns policy is on shop.peza.africa/returns.`,
  },
  {
    q: "How do I track my delivery?",
    a: "Once your order is dispatched you get a tracking link on WhatsApp that shows your rider on a live map. You can also type “track” in the Peza WhatsApp chat.",
  },
  {
    q: "How do I sell on Peza?",
    a: "Tap Start selling and sign up with your phone number or email, then tell us about your shop. You can also message Peza on WhatsApp. Once we approve you, you add products with photos and Kwacha prices, and orders arrive on WhatsApp and your seller dashboard. The first 50 Lusaka SMEs in our pilot pay nothing for 3 months.",
  },
  {
    q: "What is AgriMarket?",
    a: "AgriMarket is Peza’s marketplace for farmers and produce buyers on WhatsApp. Farmers list crops with quantity, location and price; buyers find listings and contact farmers directly; anyone can check market prices or subscribe to daily price alerts.",
  },
];
