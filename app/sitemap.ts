import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only URLs that actually exist. (The old sitemap listed six blog posts that return 404.)
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
  ];
}
