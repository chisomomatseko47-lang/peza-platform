import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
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
