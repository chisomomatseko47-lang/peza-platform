"use client";

import { useState } from "react";
import { Bell, Boxes, Package, Truck } from "lucide-react";

/** Clearly labelled illustration of the seller dashboard. Sample data only — never presented as real results. */
const TABS = [
  { key: "orders", label: "Orders", Icon: Package },
  { key: "stock", label: "Stock & prices", Icon: Boxes },
  { key: "delivery", label: "Delivery", Icon: Truck },
] as const;

const ORDERS = [
  { id: "#1042", item: "Tecno Spark 50 128GB", area: "Kabulonga", total: "K4,100", status: "New", tone: "bg-gold text-obsidian" },
  { id: "#1041", item: "Rice 10kg ×2", area: "Chilenje", total: "K390", status: "Packed", tone: "bg-white/12 text-cream" },
  { id: "#1040", item: "Ladies watch", area: "Woodlands", total: "K1,100", status: "Delivered", tone: "bg-emerald-ui text-white" },
];
const STOCK = [
  { item: "Tecno Spark 50 128GB", qty: 6, price: "K4,100" },
  { item: "Rice 10kg (Premium)", qty: 24, price: "K195" },
  { item: "Ladies watch, steel", qty: 2, price: "K1,100" },
];
const DELIVERY = [
  { id: "#1042", step: "Waiting for rider", pct: 15 },
  { id: "#1041", step: "Rider on the way — Chilenje", pct: 60 },
  { id: "#1040", step: "Delivered · cash collected", pct: 100 },
];

export default function SellerDashboardPreview() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("orders");
  return (
    <figure className="overflow-hidden rounded-[1.5rem] bg-obsidian ring-1 ring-white/10">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <p className="text-[13px] font-semibold text-cream">Seller dashboard</p>
        <span className="flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-1 text-[12px] font-semibold text-amber">
          <Bell className="h-3.5 w-3.5" aria-hidden /> 1 new order
        </span>
      </div>
      <div role="tablist" aria-label="Dashboard preview" className="flex gap-1 border-b border-white/8 px-2 pt-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`flex h-11 items-center gap-1.5 rounded-t-xl px-3 text-[13px] font-semibold transition ${
              tab === t.key ? "bg-white/8 text-gold" : "text-cream/60 hover:text-cream"
            }`}
          >
            <t.Icon className="h-4 w-4" aria-hidden /> {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="min-h-[196px] p-3 text-cream">
        {tab === "orders" && (
          <ul className="divide-y divide-white/6">
            {ORDERS.map((o) => (
              <li key={o.id} className="flex items-center gap-3 px-1 py-3">
                <span className="price w-12 text-[12px] text-cream/50">{o.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{o.item}</span>
                  <span className="text-[12px] text-cream/50">{o.area} · Cash on delivery</span>
                </span>
                <span className="price text-[14px] font-bold">{o.total}</span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${o.tone}`}>{o.status}</span>
              </li>
            ))}
          </ul>
        )}
        {tab === "stock" && (
          <ul className="divide-y divide-white/6">
            {STOCK.map((s) => (
              <li key={s.item} className="flex items-center gap-3 px-1 py-3">
                <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{s.item}</span>
                <span className={`price text-[12px] ${s.qty <= 3 ? "font-bold text-[#ff7a45]" : "text-cream/60"}`}>
                  {s.qty} left
                </span>
                <span className="price w-16 text-right text-[14px] font-bold">{s.price}</span>
              </li>
            ))}
          </ul>
        )}
        {tab === "delivery" && (
          <ul className="space-y-4 px-1 py-2">
            {DELIVERY.map((d) => (
              <li key={d.id}>
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium">{d.step}</span>
                  <span className="price text-cream/50">{d.id}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <div className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold to-amber" style={{ width: `${d.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <figcaption className="border-t border-white/8 px-4 py-2.5 text-[12px] text-cream/60">
        Illustration with sample data.
      </figcaption>
    </figure>
  );
}
