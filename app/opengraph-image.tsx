import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Social share card (WhatsApp, Facebook, X, LinkedIn). Replaces the missing /og-image.png.
// Original logo lockup on Obsidian, per the brand bible.
export const alt = "Peza — Buy. Sell. Connect. Zambia’s commerce platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const logo = await readFile(join(process.cwd(), "public/peza-logo.png"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "#050505",
          backgroundImage:
            "radial-gradient(circle at 25% 45%, rgba(245,166,35,0.28), rgba(5,5,5,0) 55%)",
          padding: "0 48px",
        }}
      >
        <img src={`data:image/png;base64,${logo}`} width={570} height={380} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 28, width: 500, color: "#F5F2EB" }}>
          <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1 }}>
            Shop &amp; sell across Zambia
          </div>
          <div style={{ fontSize: 28, marginTop: 22, color: "rgba(245,242,235,0.75)", lineHeight: 1.35 }}>
            Online or on WhatsApp. Check your goods, then pay cash on delivery.
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 36,
              fontSize: 26,
              fontWeight: 700,
              color: "#050505",
              background: "#F5A623",
              borderRadius: 16,
              padding: "14px 26px",
              alignSelf: "flex-start",
            }}
          >
            peza.africa
          </div>
        </div>
      </div>
    ),
    size,
  );
}
