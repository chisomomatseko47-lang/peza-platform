import { WHATSAPP_COMMANDS } from "@/data/homepage";
import { WHATSAPP_DISPLAY, waLink } from "@/lib/site";
import { BrandMark } from "./BrandLogo";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Bubble = { from: "peza" | "me"; text: string; time: string };

// Mirrors the real bot flow (app/api/webhook/route.ts mainMenu) — abridged. Illustrative prices.
const CHAT: Bubble[] = [
  { from: "me", text: "Hi", time: "09:41" },
  { from: "peza", text: "Mwapoka! 👋 Peza Main Menu\n1️⃣ 🛒 Shop & Order\n2️⃣ 🌾 AgriMarket\n4️⃣ 📊 Market Prices\n6️⃣ 🏪 Sell on Peza", time: "09:41" },
  { from: "me", text: "1", time: "09:42" },
  { from: "peza", text: "🍅 Food & Groceries\n1. Rice 10kg (Premium) — K195\n2. Sugar 50kg Bag — K650\nReply with a number 👇", time: "09:42" },
  { from: "me", text: "1", time: "09:42" },
  { from: "peza", text: "Added ✅ Pay cash when it arrives, after you see your goods. Type cart to check out.", time: "09:43" },
];

export default function WhatsAppSection() {
  return (
    <section id="whatsapp" aria-labelledby="wa-title" className="relative overflow-hidden bg-obsidian text-cream">
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(50% 60% at 20% 50%, rgba(22,138,46,0.22) 0%, rgba(22,138,46,0) 70%)" }} />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Phone */}
        <div className="order-2 mx-auto w-full max-w-[340px] lg:order-1">
          <div className="rounded-[2.4rem] bg-[#151515] p-3 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10">
            <div className="overflow-hidden rounded-[1.9rem] bg-[#0b141a]">
              <div className="flex items-center gap-3 bg-[#1f2c34] px-4 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-obsidian">
                  <BrandMark size={32} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-[#e9edef]">Peza</p>
                  <p className="text-[11px] text-[#8696a0]">Business account</p>
                </div>
              </div>
              <ul className="space-y-2 px-3 py-4" aria-label="Example WhatsApp conversation with Peza">
                {CHAT.map((m, i) => (
                  <li key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                    <p
                      className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 text-[13px] leading-snug text-[#e9edef] ${
                        m.from === "me" ? "rounded-tr-sm bg-[#005c4b]" : "rounded-tl-sm bg-[#1f2c34]"
                      }`}
                    >
                      {m.text}
                      <span className="mt-1 block text-right text-[10px] text-white/75">{m.time}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-3 text-center text-[12px] text-cream/60">Example conversation. Prices are illustrative.</p>
        </div>

        <div className="order-1 lg:order-2">
          <p className="kicker text-gold">WhatsApp commerce</p>
          <h2 id="wa-title" className="mt-3 text-[1.9rem] font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.75rem]">
            The whole shop, inside one chat.
          </h2>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-cream/75">
            No app, no account to remember. Send “Hi” to Peza and browse, order, track and reorder — in English, Nyanja or
            Bemba. It works on any phone with WhatsApp, and uses very little data.
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {WHATSAPP_COMMANDS.map((c) => (
              <li key={c.cmd} className="rounded-xl bg-white/6 px-3.5 py-3 ring-1 ring-white/10">
                <p className="font-mono text-[14px] font-bold text-[#3ddc6f]">{c.cmd}</p>
                <p className="mt-0.5 text-[13px] text-cream/65">{c.body}</p>
              </li>
            ))}
          </ul>

          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-9 inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-emerald-ui px-7 text-[16px] font-bold text-white shadow-[0_12px_32px_-12px_rgba(22,138,46,0.9)] transition hover:bg-emerald-deep"
          >
            <WhatsAppIcon className="h-5 w-5" /> Chat with Peza
          </a>
          <p className="price mt-3 text-[14px] text-cream/60">{WHATSAPP_DISPLAY}</p>
        </div>
      </div>
    </section>
  );
}
