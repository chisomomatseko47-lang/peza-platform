import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Replaces public/robots.txt. The old file blocked /_next/ (Google could not load the CSS, JS and
// images it needs to render the page) and left private tracking/rider links crawlable.
const PRIVATE = ["/api/", "/dashboard", "/track/", "/rider/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // Explicitly welcome AI search/answer crawlers so Peza can be cited in AI answers.
      {
        userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"],
        allow: "/",
        disallow: PRIVATE,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
