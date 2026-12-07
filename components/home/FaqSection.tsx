import { ChevronDown } from "lucide-react";
import { FAQS } from "@/data/homepage";
import { waLink } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";
import { WhatsAppIcon } from "./WhatsAppIcon";

/**
 * Native <details> accordion: accessible, keyboard-friendly, zero JavaScript, and every answer
 * is in the HTML for search engines and AI assistants. Mirrored in FAQPage JSON-LD on the page.
 */
export default function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading id="faq-title" kicker="Questions" title="Good to know before you order." />
          <div className="mt-8 rounded-[var(--radius-card)] bg-ivory p-6 ring-1 ring-line">
            <p className="text-[16px] font-bold text-ink">Still have a question?</p>
            <p className="mt-1 text-[15px] text-ink-soft">A real person on our team answers on WhatsApp.</p>
            <a
              href={waLink("Hi Peza, I have a question: ")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-emerald-ui px-5 text-[15px] font-bold text-white transition hover:bg-emerald-deep"
            >
              <WhatsAppIcon className="h-5 w-5" /> Ask us on WhatsApp
            </a>
          </div>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {FAQS.map((f, i) => (
            <details key={f.q} className="group" open={i === 0}>
              <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[17px] font-bold text-ink [&::-webkit-details-marker]:hidden">
                <h3 className="font-heading">{f.q}</h3>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-ink transition group-open:rotate-180 group-open:bg-gold">
                  <ChevronDown className="h-5 w-5" aria-hidden />
                </span>
              </summary>
              <p className="pb-5 pr-12 text-[16px] leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
