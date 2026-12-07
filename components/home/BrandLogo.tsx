import Image from "next/image";
import logo from "@/public/peza-logo.png";
import icon from "@/public/peza-icon.png";

/**
 * Renders the ORIGINAL Peza artwork, unchanged (public/peza-logo.png, public/peza-icon.png).
 * next/image only serves resized AVIF/WebP copies of the same file — no recolouring or redraw.
 *
 * Brand bible rules applied:
 * - Glowing 3D lockup only on Obsidian (#050505) or Espresso (#2B1B0E).
 * - Full lockup never narrower than 140px; standalone "P" never under 32px.
 * - Clear space on all sides ≈ cap-height of the "E" (padding below).
 */

// Where the "P" sits inside the 1024×1024 icon canvas (measured from the asset).
const MARK_CENTER_X = 522 / 1024;
const MARK_CENTER_Y = 479 / 1024;
const MARK_WIDTH_RATIO = 0.46; // mark width ÷ canvas width

export function BrandMark({ size = 36, priority = false }: { size?: number; priority?: boolean }) {
  const px = Math.max(32, size);
  const canvas = px / MARK_WIDTH_RATIO;
  return (
    <span
      aria-hidden
      className="relative inline-block shrink-0 overflow-hidden"
      style={{ width: px, height: px }}
    >
      <Image
        src={icon}
        alt=""
        width={Math.round(canvas)}
        height={Math.round(canvas)}
        priority={priority}
        sizes={`${Math.round(canvas)}px`}
        className="pointer-events-none absolute max-w-none select-none"
        style={{
          width: canvas,
          height: canvas,
          left: px / 2 - canvas * MARK_CENTER_X,
          top: px / 2 - canvas * MARK_CENTER_Y,
        }}
      />
    </span>
  );
}

export function BrandLockup({
  width = 280,
  className = "",
  priority = false,
}: {
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  const w = Math.max(140, width);
  return (
    <span className={`inline-block p-[4%] ${className}`}>
      <Image
        src={logo}
        alt="PEZA — Buy. Sell. Connect. Zambia’s commerce platform."
        width={w}
        height={Math.round((w * 1024) / 1536)}
        sizes={`${w}px`}
        priority={priority}
        className="h-auto select-none"
        style={{ width: w }}
      />
    </span>
  );
}
