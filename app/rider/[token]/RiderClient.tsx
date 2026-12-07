"use client";
// Rider screen: streams the phone's GPS to the customer's live map.
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const LiveMap = dynamic(() => import("@/components/tracking/LiveMap"), { ssr: false });

const G = "#E8A020";
const SEND_EVERY_MS = 4000;

interface RiderData {
  ref: string;
  status: string;
  statusLabel: string;
  riderName: string | null;
  total: number;
  items: { name: string; qty: number; price: number }[];
  address: string | null;
  paymentMethod: string;
  customer: { name: string | null; phone: string } | null;
  shop: { name: string; location: string | null; lat: number | null; lng: number | null } | null;
  dropoff: { lat: number; lng: number } | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
}

type Fix = { lat: number; lng: number; heading: number | null; speed: number | null; accuracy: number };

export default function RiderClient({ token }: { token: string }) {
  const [data, setData] = useState<RiderData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [fix, setFix] = useState<Fix | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<number | null>(null);
  const [sendFailing, setSendFailing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, force] = useState(0);

  const watchId = useRef<number | null>(null);
  const pending = useRef<Fix | null>(null);
  const lastSentAt = useRef(0);
  const sending = useRef(false);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  const load = useCallback(async (): Promise<boolean> => {
    try {
      const r = await fetch(`/api/rider/${token}`, { cache: "no-store" });
      if (r.status === 404) { setNotFound(true); return true; }
      if (!r.ok) return false;
      setData(await r.json());
      return true;
    } catch {
      return false;
    }
  }, [token]);

  // Initial load, retrying every 5s on weak signal / server errors.
  useEffect(() => {
    let stopped = false;
    let t: ReturnType<typeof setTimeout> | null = null;
    const run = async () => {
      const ok = await load();
      if (!ok && !stopped) t = setTimeout(run, 5000);
    };
    run();
    return () => { stopped = true; if (t) clearTimeout(t); };
  }, [load]);
  // Tick the "last sent" label.
  useEffect(() => { const t = setInterval(() => force(x => x + 1), 1000); return () => clearInterval(t); }, []);

  const flush = useCallback(async () => {
    const f = pending.current;
    if (!f || sending.current) return;
    if (Date.now() - lastSentAt.current < SEND_EVERY_MS) return;
    sending.current = true;
    try {
      const r = await fetch(`/api/rider/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "location", ...f }),
      });
      if (r.status === 409) { stop(); load(); return; }
      if (!r.ok) throw new Error();
      if (pending.current === f) pending.current = null;
      lastSentAt.current = Date.now();
      setLastSent(Date.now());
      setSendFailing(false);
    } catch {
      setSendFailing(true); // keep the fix; we'll retry with the next one
    } finally {
      sending.current = false;
    }
  }, [token, load]);

  // Retry loop so a stationary rider still checks in and failed sends recover.
  useEffect(() => {
    if (!tracking) return;
    const t = setInterval(() => {
      if (!pending.current && fix) pending.current = fix; // heartbeat: resend last position
      flush();
    }, SEND_EVERY_MS);
    return () => clearInterval(t);
  }, [tracking, fix, flush]);

  async function holdScreenOn() {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
      if (nav.wakeLock) wakeLock.current = await nav.wakeLock.request("screen");
    } catch { /* not supported — fine */ }
  }
  useEffect(() => {
    const onVis = () => { if (!document.hidden && tracking) holdScreenOn(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [tracking]);

  function start() {
    if (!navigator.geolocation) { setGpsError("This phone's browser can't share location."); return; }
    setGpsError(null);
    watchId.current = navigator.geolocation.watchPosition(
      pos => {
        const f: Fix = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          heading: pos.coords.heading != null && !Number.isNaN(pos.coords.heading) ? pos.coords.heading : null,
          speed: pos.coords.speed != null && !Number.isNaN(pos.coords.speed) ? pos.coords.speed : null,
          accuracy: pos.coords.accuracy,
        };
        setFix(f);
        setGpsError(null);
        if (f.accuracy <= 150) { pending.current = f; flush(); }
      },
      err => {
        setGpsError(err.code === err.PERMISSION_DENIED
          ? "Location is blocked. Allow location for this site in your browser settings, then tap Start again."
          : "Looking for GPS signal…");
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    );
    setTracking(true);
    holdScreenOn();
  }

  function stop() {
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setTracking(false);
    wakeLock.current?.release().catch(() => {});
    wakeLock.current = null;
  }
  useEffect(() => () => stop(), []);

  async function act(action: "picked_up" | "delivered") {
    if (action === "delivered" && !confirm("Confirm you have handed over the order?")) return;
    setBusy(true);
    await fetch(`/api/rider/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    if (action === "delivered") stop();
    await load();
    setBusy(false);
  }

  if (notFound) {
    return <main style={shell}><p style={{ margin: "auto", padding: 24, textAlign: "center" }}>This delivery link is no longer active. Ask the shop for a new one.</p></main>;
  }
  if (!data) return <main style={shell}><p style={{ margin: "auto", color: "#8a7f6e" }}>Loading delivery…</p></main>;

  const done = data.status === "delivered" || data.status === "cancelled";
  const navUrl = data.dropoff
    ? `https://www.google.com/maps/dir/?api=1&destination=${data.dropoff.lat},${data.dropoff.lng}&travelmode=driving`
    : data.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}` : null;
  const shopPin = data.shop?.lat != null && data.shop?.lng != null ? { lat: data.shop.lat, lng: data.shop.lng } : null;
  const ago = lastSent ? Math.round((Date.now() - lastSent) / 1000) : null;

  return (
    <main style={shell}>
      <div style={{ position: "relative", flex: 1, minHeight: 220 }}>
        <LiveMap rider={fix} shop={shopPin} dropoff={data.dropoff} glideMs={1000} />
        <div style={topBar}>
          <span style={{ fontWeight: 800, color: G }}>PEZA RIDER</span>
          <span style={{ fontFamily: "DM Mono,monospace", fontSize: 12, color: "#cfc8bb" }}>#{data.ref}</span>
          {tracking && (
            <span style={{ marginLeft: "auto", fontSize: 12, color: sendFailing ? "#f0a35e" : "#2de070" }}>
              {sendFailing ? "● Retrying…" : ago != null ? `● Sharing · ${ago}s ago` : "● Waiting for GPS"}
            </span>
          )}
        </div>
      </div>

      <section style={sheet}>
        {done ? (
          <div style={{ textAlign: "center", padding: "18px 0" }}>
            <div style={{ fontSize: 40 }}>{data.status === "delivered" ? "✅" : "❌"}</div>
            <h1 style={{ fontSize: 20, margin: "8px 0 4px" }}>{data.status === "delivered" ? "Delivery complete" : "Order cancelled"}</h1>
            <p style={{ color: "#8a7f6e", margin: 0 }}>Location sharing has stopped. Zikomo{data.riderName ? `, ${data.riderName}` : ""}!</p>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <div style={{ minWidth: 0 }}>
                <div style={label}>Pickup</div>
                <div style={val}>🏪 {data.shop?.name}{data.shop?.location ? ` · ${data.shop.location}` : ""}</div>
                <div style={{ ...label, marginTop: 10 }}>Drop-off</div>
                <div style={val}>🏠 {data.address || "—"}{data.dropoff ? " (pinned)" : ""}</div>
              </div>
              {data.paymentMethod === "cash_on_delivery" && (
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={label}>Collect cash</div>
                  <div style={{ color: G, fontSize: 22, fontWeight: 700 }}>K{data.total}</div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              {navUrl && <a href={navUrl} target="_blank" rel="noreferrer" style={ghost}>🧭 Navigate</a>}
              {data.customer && <a href={`tel:+${data.customer.phone}`} style={ghost}>📞 Call</a>}
              {data.customer && <a href={`https://wa.me/${data.customer.phone}`} style={ghost}>💬 Chat</a>}
            </div>

            {!tracking ? (
              <button onClick={start} style={{ ...btn, marginTop: 14 }}>▶ Start delivery · share my location</button>
            ) : !data.pickedUpAt ? (
              <button onClick={() => act("picked_up")} disabled={busy} style={{ ...btn, marginTop: 14 }}>📦 I&apos;ve picked up the order</button>
            ) : (
              <button onClick={() => act("delivered")} disabled={busy} style={{ ...btn, marginTop: 14, background: "#2de070" }}>✅ Mark as delivered</button>
            )}
            {tracking && !data.pickedUpAt && (
              <button onClick={() => act("delivered")} disabled={busy} style={{ ...linkBtn }}>Already delivered? Mark as delivered</button>
            )}
            {gpsError && <p style={{ color: "#f0a35e", fontSize: 13, marginTop: 8 }}>{gpsError}</p>}
            <p style={{ color: "#5d554a", fontSize: 12, marginTop: 10 }}>
              Keep this page open while riding — the customer sees you move on their map. Your location is only shared until the order is delivered.
            </p>
          </>
        )}
      </section>
      <style>{`body{margin:0;background:#050505}`}</style>
    </main>
  );
}

const shell: React.CSSProperties = {
  height: "100dvh", display: "flex", flexDirection: "column", background: "#050505",
  fontFamily: "Syne, system-ui, -apple-system, Segoe UI, sans-serif", color: "#e8e4dc",
};
const topBar: React.CSSProperties = {
  position: "absolute", top: 12, left: 12, right: 12, zIndex: 600, display: "flex", alignItems: "center", gap: 10,
  padding: "10px 14px", borderRadius: 14, background: "rgba(10,10,10,.85)", border: "1px solid rgba(255,255,255,.08)",
};
const sheet: React.CSSProperties = {
  background: "#0c0c0c", borderTop: "1px solid rgba(255,255,255,.08)", borderRadius: "20px 20px 0 0", marginTop: -20,
  position: "relative", zIndex: 700, padding: "18px 18px calc(18px + env(safe-area-inset-bottom))",
};
const label: React.CSSProperties = { fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", color: "#5d554a" };
const val: React.CSSProperties = { fontSize: 14, color: "#e8e4dc", marginTop: 2 };
const btn: React.CSSProperties = {
  width: "100%", padding: "16px 18px", background: G, color: "#000", fontWeight: 700, fontSize: 16, border: "none", borderRadius: 14, cursor: "pointer",
};
const ghost: React.CSSProperties = {
  flex: 1, textAlign: "center", padding: "11px 8px", borderRadius: 12, background: "#161616", border: "1px solid rgba(255,255,255,.08)",
  color: "#e8e4dc", textDecoration: "none", fontSize: 14,
};
const linkBtn: React.CSSProperties = {
  width: "100%", background: "none", border: "none", color: "#8a7f6e", fontSize: 13, padding: "12px 0 0", cursor: "pointer", fontFamily: "inherit",
};
