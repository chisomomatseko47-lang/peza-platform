import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Product photos come from the shop catalogue's image hosts. next/image resizes them to
    // phone-sized AVIF/WebP so a Kwacha-priced 4G data bundle goes further.
    formats: ["image/avif", "image/webp"],
    // Fewer breakpoints = smaller HTML (srcset) and fewer cached variants.
    deviceSizes: [420, 640, 828, 1080, 1440],
    imageSizes: [64, 96, 160, 256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "cdn3.take.app" },
      { protocol: "https", hostname: "media.takealot.com" },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
  async redirects() {
    return [
      // Google still knows this old address and reports it as "Not found (404)".
      { source: "/home", destination: "/", permanent: true },
      {
        // The old demo storefront lived at www.peza.africa/shop. The real
        // marketplace is shop.peza.africa, so send /shop (and anything under
        // it) there with a permanent 308. Google needs a permanent redirect
        // to treat shop.peza.africa as the canonical store, not a duplicate.
        source: "/shop/:path*",
        destination: "https://shop.peza.africa/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
