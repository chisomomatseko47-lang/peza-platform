// Single source for contact details and outbound URLs used by the marketing site.
// Facts here mirror the live shop (peza-africa: shared/payments.ts, shared/returnPolicy.ts).
// If one of those changes, change it here too — never state a promise operations can't keep.

export const SITE_URL = "https://www.peza.africa";
export const SHOP_URL = "https://shop.peza.africa";
/** Where every "Sell on Peza" / register button goes: seller sign-up on the shop. */
export const SELL_URL = `${SHOP_URL}/sell`;

/** Peza WhatsApp + phone line (confirmed by owner, Dec 2026). */
export const WHATSAPP_NUMBER = "260573322357";
export const WHATSAPP_DISPLAY = "+260 57 332 2357";
export const COMPANY_PHONE = WHATSAPP_NUMBER;
export const COMPANY_PHONE_DISPLAY = WHATSAPP_DISPLAY;
export const SUPPORT_EMAIL = "contact@peza.africa";
export const SALES_EMAIL = "sales@peza.africa";
export const COMPANY_NAME = "Kivara Technologies";
export const INVESTOR_DECK_URL =
  "https://docs.google.com/presentation/d/1WoeMgLU9ys5lGxGJI6sEvgLTXU0lPSXt/present";

/** Payment & policy facts (from the shop's shared/payments.ts and shared/returnPolicy.ts). */
export const COD_EXPLAINER = "Pay in Kwacha (K) when your order arrives, after you have seen your goods.";
export const MOBILE_MONEY_NOTE = "Airtel Money and MTN MoMo are coming soon.";
export const CHANGE_OF_MIND_DAYS = 7;
export const REFUND_DAYS = 7;

/** wa.me deep link. "Hi" opens the Peza bot's main menu. */
export function waLink(text = "Hi"): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Tag outbound shop links so analytics can tell the homepage drove the visit. */
export function shopLink(path = "/", campaign = "homepage"): string {
  const url = new URL(path, SHOP_URL);
  url.searchParams.set("utm_source", "peza.africa");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}

/** K1,250 — whole-Kwacha display with grouping. Prices from the shop API are whole Kwacha strings. */
export function formatK(value: string | number): string {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return "";
  return `K${n.toLocaleString("en-US")}`;
}
