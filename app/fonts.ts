import localFont from "next/font/local";

// Self-hosted (latin subset) so no render-blocking request to Google Fonts.
// Brand bible stack: Plus Jakarta Sans (headers), Inter (body), Montserrat (kickers), Orbitron (wordmark).

export const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-jakarta",
  weight: "200 800",
  display: "swap",
});

export const montserrat = localFont({
  src: "./fonts/montserrat-latin-600-normal.woff2",
  variable: "--font-montserrat",
  weight: "600",
  display: "swap",
  preload: false,
});

export const orbitron = localFont({
  src: "./fonts/orbitron-latin-700-normal.woff2",
  variable: "--font-orbitron",
  weight: "700",
  display: "swap",
  preload: false,
});

export const fontVariables = [inter.variable, jakarta.variable, montserrat.variable, orbitron.variable].join(" ");
