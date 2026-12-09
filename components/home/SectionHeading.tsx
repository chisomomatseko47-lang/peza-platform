import type { ReactNode } from "react";

export function SectionHeading({
  kicker,
  title,
  lead,
  align = "left",
  tone = "light",
  id,
  action,
}: {
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  id?: string;
  action?: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between ${
        align === "center" ? "items-center text-center md:flex-col md:items-center" : ""
      }`}
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        <p className={`kicker ${dark ? "text-gold" : "text-emerald-deep"}`}>{kicker}</p>
        <h2
          id={id}
          className={`mt-3 text-[1.75rem] font-extrabold leading-[1.12] sm:text-4xl lg:text-[2.75rem] ${
            dark ? "text-cream" : "text-ink"
          }`}
        >
          {title}
        </h2>
        {lead ? (
          <p className={`mt-4 text-base leading-relaxed sm:text-lg ${dark ? "text-cream/70" : "text-ink-soft"}`}>
            {lead}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
