import { TESTIMONIALS } from "@/data/testimonials";
import { SectionHeading } from "./SectionHeading";

/** Renders only when verified testimonials exist. */
export default function TestimonialsSection() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section aria-labelledby="voices-title" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading id="voices-title" kicker="In their words" title="Zambians trading on Peza." />
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <li key={t.name}>
              <figure className="h-full rounded-[var(--radius-card)] border border-line bg-ivory p-6">
                <blockquote className="text-[16px] leading-relaxed text-ink">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-[14px]">
                  <span className="font-bold text-ink">{t.name}</span>
                  <span className="block text-ink-soft">{t.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
