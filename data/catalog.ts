// Categories shown on the homepage. Each `href` is a real route on shop.peza.africa
// (see peza-africa src/App.tsx). Order = what Zambian shoppers reach for most.

export type CategoryIcon =
  | "phone"
  | "sparkles"
  | "shirt"
  | "home"
  | "basket"
  | "baby"
  | "sprout"
  | "car";

export interface HomeCategory {
  name: string;
  blurb: string;
  href: string;
  icon: CategoryIcon;
}

export const HOME_CATEGORIES: HomeCategory[] = [
  { name: "Phones & Tech", blurb: "Samsung, iPhone, Tecno, Infinix", href: "/electronics", icon: "phone" },
  { name: "Beauty", blurb: "Perfume, skincare, makeup", href: "/beauty", icon: "sparkles" },
  { name: "Fashion", blurb: "Watches, bags, clothing", href: "/fashion", icon: "shirt" },
  { name: "Home & Kitchen", blurb: "Appliances, cookware, décor", href: "/home", icon: "home" },
  { name: "Groceries", blurb: "Mealie meal, rice, cooking oil", href: "/groceries", icon: "basket" },
  { name: "Baby & Kids", blurb: "Carriers, rockers, essentials", href: "/baby-kids", icon: "baby" },
  { name: "Agro", blurb: "Seed, chicks, farm inputs", href: "/agro", icon: "sprout" },
  { name: "Auto", blurb: "Parts and accessories", href: "/auto", icon: "car" },
];

/** Friendly labels for product category slugs (used on product cards). */
export const CATEGORY_LABELS: Record<string, string> = {
  "phones-tablets": "Phones & Tablets",
  laptops: "Laptops",
  electronics: "Electronics",
  "kitchen-appliances": "Kitchen",
  "womens-watches": "Women's Watches",
  "mens-watches": "Men's Watches",
  "baby-toddler": "Baby & Toddler",
  "outdoor-camping": "Outdoor & Camping",
  "mens-perfume": "Men's Perfume",
  "womens-perfume": "Women's Perfume",
  skincare: "Skincare",
  makeup: "Makeup",
  beauty: "Beauty",
  fashion: "Fashion",
  home: "Home & Living",
  groceries: "Groceries",
  agro: "Agro",
  "farm-inputs": "Farm Inputs",
};

/**
 * Stores spotlighted in "Shop by store". Only add a business here once it is a real,
 * approved seller with live listings — never a placeholder. Peza's own stores come first
 * because today they carry the live catalogue.
 */
export interface StoreSpotlight {
  name: string;
  tagline: string;
  location: string;
  href: string;
  tags: string[];
  verified: boolean;
}

export const STORE_SPOTLIGHTS: StoreSpotlight[] = [
  {
    name: "PEZA Electronics",
    tagline: "Phones, tablets and laptops from the brands Zambia trusts.",
    location: "Lusaka",
    href: "/electronics",
    tags: ["Samsung", "Apple", "Tecno", "Infinix", "Itel"],
    verified: true,
  },
  {
    name: "PEZA Marketplace",
    tagline: "Watches, beauty, baby, kitchen and outdoor — imported bestsellers.",
    location: "Lusaka",
    href: "/shop",
    tags: ["Watches", "Perfume", "Baby", "Kitchen", "Camping"],
    verified: true,
  },
];
