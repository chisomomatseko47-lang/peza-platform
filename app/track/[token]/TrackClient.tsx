"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const LiveMap = dynamic(() => import("@/components/tracking/LiveMap"), { ssr: false });

const G = "#E8A020";
const POLL_MS = 4000;

interface TrackData {
  ref: string;
  status: string;
  statusLabel: string;
  total: number;
  items: { name: string; qty: number; price: number }[];
  address: string | null;
  paymentMethod: string;
  createdAt: string;
  dispatchedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  shop: { name: string; location: string | null; lat: number | null; lng: number | null } | null;
  rider: { name: string; phone: string | null } | null;
  dropoff: { lat: number; lng: number } | null;
  position: { lat: number; lng: number; heading: number | null; speed: number | null; recorded_at: string } | null;
  trail: [number, number][];
  distanceM: number | null;
  etaMin: number | null;
  staleSeconds: number | null;
}

const STEPS = [
  { key: "pending", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "out_for_delivery", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];
const stepIndex = (s: string) => {
  if (s === "ready") return 2;
  const i = STEPS.findIndex(x => x.key === s);
  return i < 0 ? 0 : i;
};

const fmtDist = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`);
const payLabel: Record<string, string> = { airtel_money: "Airtel Money", mtn_money: "MTN Money", cash_on_delivery: "Cash on delivery" };

export default function TrackClient({ token }: { token: string }) {
  const [data, setData] = useState<TrackData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [showItems, setShowItems] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/track/${token}`, { cache: "no-store" });
      if (r.status === 404) { setError("We couldn't find this delivery. Check the link from WhatsApp."); return null; }
      if (!r.ok) throw new Error();
      const d: TrackData = await r.json();
      setData(d);
      setError(null);
      return d;
    } catch {
      setError(prev => prev ?? null); // keep showing last good data on blips
      return null;
    }
  }, [token]);

  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      const d = await load();
      if (stopped) return;
      const done = d && (d.status === "delivered" || d.status === "cancelled");
      if (!done) timer.current = setTimeout(tick, document.hidden ? POLL_MS * 4 : POLL_MS);
    };
    tick();
    const onVis = () => { if (!document.hidden) { if (timer.current) clearTimeout(timer.current); tick(); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { stopped = true; if (timer.current) clearTimeout(timer.current); document.removeEventListener("visibilitychange", onVis); };
  }, [load]);

  const shareLocation = () => {
    if (!navigator.geolocation) { setShareMsg("Location isn't available on this phone."); return; }
    setSharing(true); setShareMsg(null);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const r = await fetch(`/api/track/${token}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        });
        setSharing(false);
        setShareMsg(r.ok ? "Pinned! Your rider can now see exactly where you are." : "Couldn't save your location. Try again.");
        if (r.ok) load();
      },
      () => { setSharing(false); setShareMsg("Allow location access in your browser, then try again."); },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  if (error && !data) {
    return (
      <main style={shell}>
        <div style={{ margin: "auto", padding: 24, textAlign: "center", maxWidth: 360 }}>
          <div style={{ fontSize: 42, marginBottom: 12 }}>📦</div>
          <p style={{ color: "#e8e4dc", fontSize: 16, lineHeight: 1.5 }}>{error}</p>
          <a href="https://wa.me/260570230160" style={{ ...btn, display: "inline-block", marginTop: 16, textDecoration: "none" }}>Open Peza on WhatsApp</a>
        </div>
      </main>
    );
  }

  if (!data) {
    return <main style={shell}><div style={{ margin: "auto", color: "#8a7f6e", fontSize: 14 }}>Loading your delivery…</div></main>;
  }

  const idx = stepIndex(data.status);
  const live = data.status === "out_for_delivery" && data.position;
  const stale = live && (data.staleSeconds ?? 0) > 90;
  const shopPin = data.shop?.lat != null && data.shop?.lng != null ? { lat: data.shop.lat, lng: data.shop.lng } : null;

  let headline = data.statusLabel;
  let sub = "";
  if (data.status === "out_for_delivery") {
    headline = data.etaMin != null ? `Arriving in ~${data.etaMin} min` : "Your rider is on the way";
    sub = data.distanceM != null ? `${fmtDist(data.distanceM)} away` : data.dropoff ? "" : "Share your location for a live ETA";
  } else if (data.status === "ready" && data.rider) {
    headline = `${data.rider.name} is heading to the shop`;
    sub = "The map goes live when they start riding";
  } else if (data.status === "delivered") {
    headline = "Delivered 🎉";
    sub = data.deliveredAt ? new Date(data.deliveredAt).toLocaleTimeString("en-ZM", { hour: "2-digit", minute: "2-digit" }) : "";
  } else if (data.status === "pending") {
    sub = "Waiting for the shop to confirm";
  }

  return (
    <main style={shell}>
      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        <LiveMap
          rider={data.position ? { lat: data.position.lat, lng: data.position.lng, heading: data.position.heading } : null}
          trail={data.trail}
          shop={shopPin}
          dropoff={data.dropoff}
          glideMs={POLL_MS}
        />
        <div style={topBar}>
          <span style={{ fontWeight: 800, color: G, letterSpacing: 0.5 }}>PEZA</span>
          <span style={{ fontFamily: "DM Mono,monospace", fontSize: 12, color: "#cfc8bb" }}>#{data.ref}</span>
          {live && (
            <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: stale ? "#f0a35e" : "#2de070" }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: stale ? "#f0a35e" : "#2de070", animation: stale ? undefined : "pzBlink 1.4s infinite" }} />
              {stale ? "Rider signal weak" : "LIVE"}
            </span>
          )}
        </div>
      </div>

      <section style={sheet}>
        <div style={{ width: 40, height: 4, borderRadius: 2, background: "#333", margin: "0 auto 14px" }} />
        <h1 style={{ margin: 0, fontSize: 22, color: "#fff", fontWeight: 700 }}>{headline}</h1>
        {sub && <p style={{ margin: "4px 0 0", color: "#a39a8a", fontSize: 14 }}>{sub}</p>}

        {data.status !== "cancelled" ? (
          <ol style={steps} aria-label="Delivery progress">
            {STEPS.map((s, i) => (
              <li key={s.key} style={{ flex: 1, textAlign: "center", position: "relative" }}>
                <div style={{ height: 4, borderRadius: 2, background: i <= idx ? G : "#2a2a2a", marginBottom: 6, transition: "background .4s" }} />
                <span style={{ fontSize: 11, color: i <= idx ? "#e8e4dc" : "#5d554a", fontWeight: i === idx ? 700 : 400 }}>{s.label}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p style={{ color: "#C1440E", marginTop: 12 }}>This order was cancelled. Type *help* on WhatsApp if this is a mistake.</p>
        )}

        {data.rider && data.status !== "delivered" && (
          <div style={card}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: "#1d1d1d", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🛵</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: "#fff", fontWeight: 600 }}>{data.rider.name}</div>
              <div style={{ color: "#8a7f6e", fontSize: 12 }}>Your Peza rider · from {data.shop?.name || "the shop"}</div>
            </div>
            {data.rider.phone && (
              <>
                <a href={`tel:+${data.rider.phone}`} style={roundBtn} aria-label="Call rider">📞</a>
                <a href={`https://wa.me/${data.rider.phone}`} style={roundBtn} aria-label="WhatsApp rider">💬</a>
              </>
            )}
          </div>
        )}

        {!data.dropoff && data.status !== "delivered" && data.status !== "cancelled" && (
          <button onClick={shareLocation} disabled={sharing} style={{ ...btn, width: "100%", marginTop: 12, opacity: sharing ? 0.7 : 1 }}>
            {sharing ? "Getting your location…" : "📍 Share my location"}
          </button>
        )}
        {shareMsg && <p style={{ color: "#cfc8bb", fontSize: 13, marginTop: 8 }}>{shareMsg}</p>}

        <button onClick={() => setShowItems(v => !v)} style={linkBtn}>
          {showItems ? "Hide" : "Show"} order details · K{data.total}
        </button>
        {showItems && (
          <div style={{ fontSize: 13, color: "#cfc8bb", lineHeight: 1.7 }}>
            {(data.items || []).map((i, n) => (
              <div key={n} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>{i.name} ×{i.qty}</span><span>K{i.price * i.qty}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid #222", marginTop: 6, paddingTop: 6, color: "#8a7f6e" }}>
              {data.address && <div>📍 {data.address}</div>}
              <div>💳 {payLabel[data.paymentMethod] || data.paymentMethod}</div>
            </div>
          </div>
        )}
      </section>
      <style>{`@keyframes pzBlink{0%,100%{opacity:1}50%{opacity:.25}} body{margin:0;background:#050505}`}</style>
    </main>
  );
}

const shell: React.CSSProperties = {
  height: "100dvh", display: "flex", flexDirection: "column", background: "#050505",
  fontFamily: "Syne, system-ui, -apple-system, Segoe UI, sans-serif", color: "#e8e4dc",
};
const topBar: React.CSSProperties = {
  position: "absolute", top: 12, left: 12, right: 12, zIndex: 600, display: "flex", alignItems: "center", gap: 10,
  padding: "10px 14px", borderRadius: 14, background: "rgba(10,10,10,.85)", backdropFilter: "blur(8px)",
  border: "1px solid rgba(255,255,255,.08)",
};
const sheet: React.CSSProperties = {
  background: "#0c0c0c", borderTop: "1px solid rgba(255,255,255,.08)", borderRadius: "20px 20px 0 0",
  marginTop: -20, position: "relative", zIndex: 700, padding: "10px 18px calc(18px + env(safe-area-inset-bottom))",
  maxHeight: "55dvh", overflowY: "auto", boxShadow: "0 -10px 30px rgba(0,0,0,.5)",
};
const steps: React.CSSProperties = { display: "flex", gap: 6, listStyle: "none", padding: 0, margin: "16px 0 4px" };
const card: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 12, marginTop: 14, padding: 12, borderRadius: 14,
  background: "#141414", border: "1px solid rgba(255,255,255,.06)",
};
const roundBtn: React.CSSProperties = {
  width: 40, height: 40, borderRadius: 20, background: "#1f1f1f", display: "flex", alignItems: "center",
  justifyContent: "center", textDecoration: "none", fontSize: 18,
};
const btn: React.CSSProperties = {
  padding: "14px 18px", background: G, color: "#000", fontWeight: 700, fontSize: 15, border: "none", borderRadius: 12, cursor: "pointer",
};
const linkBtn: React.CSSProperties = {
  background: "none", border: "none", color: G, fontSize: 13, padding: "14px 0 6px", cursor: "pointer", fontFamily: "inherit",
};
