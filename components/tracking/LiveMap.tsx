"use client";
// Live delivery map (Leaflet + OpenStreetMap tiles — no API key needed).
// The rider marker glides smoothly between GPS fixes instead of jumping,
// and rotates to the direction of travel.
import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type * as Leaflet from "leaflet";

type LatLng = { lat: number; lng: number };

export interface LiveMapProps {
  rider?: (LatLng & { heading?: number | null }) | null;
  trail?: [number, number][];
  shop?: LatLng | null;
  dropoff?: LatLng | null;
  /** Keep the camera on the rider as they move. */
  follow?: boolean;
  /** How long to animate between fixes (ms) — roughly the poll interval. */
  glideMs?: number;
  height?: number | string;
}

const GOLD = "#E8A020";
const EMPTY: [number, number][] = [];

const riderHtml = (heading: number) => `
  <div class="pz-rider">
    <div class="pz-rider-pulse"></div>
    <div class="pz-rider-arrow" style="transform: rotate(${heading}deg)"></div>
    <div class="pz-rider-dot">🛵</div>
  </div>`;

const pinHtml = (emoji: string, bg: string) =>
  `<div class="pz-pin" style="background:${bg}"><span>${emoji}</span></div>`;

function bearing(a: LatLng, b: LatLng) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export default function LiveMap({
  rider, trail = EMPTY, shop, dropoff, follow = true, glideMs = 4000, height = "100%",
}: LiveMapProps) {
  const el = useRef<HTMLDivElement>(null);
  const [leaf, setLeaf] = useState<{ L: typeof Leaflet; map: Leaflet.Map } | null>(null);
  const riderMarker = useRef<Leaflet.Marker | null>(null);
  const shopMarker = useRef<Leaflet.Marker | null>(null);
  const dropMarker = useRef<Leaflet.Marker | null>(null);
  const trailLine = useRef<Leaflet.Polyline | null>(null);
  const routeLine = useRef<Leaflet.Polyline | null>(null);
  const shown = useRef<LatLng | null>(null); // where the marker currently is on screen
  const anim = useRef<number | null>(null);
  const userMoved = useRef(false);
  const fitted = useRef(false);

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let created: Leaflet.Map | null = null;
    import("leaflet").then(mod => {
      if (cancelled || !el.current) return;
      const m = mod.map(el.current, { zoomControl: false, attributionControl: true }).setView([-15.4167, 28.2833], 13); // Lusaka
      // Standard OSM tiles (free, no key). Darkened with a CSS filter to match Peza's theme.
      mod.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        className: "pz-tiles",
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      mod.control.zoom({ position: "bottomright" }).addTo(m);
      m.on("dragstart", () => { userMoved.current = true; });
      created = m;
      setLeaf({ L: mod, map: m });
    });
    return () => {
      cancelled = true;
      if (anim.current) cancelAnimationFrame(anim.current);
      created?.remove();
    };
  }, []);

  // Sync markers/lines whenever data changes.
  useEffect(() => {
    if (!leaf) return;
    const { L: mod, map: m } = leaf;
    const divIcon = (html: string, size: number) =>
      mod.divIcon({ html, className: "pz-icon", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });

    // Static pins
    if (shop) {
      if (!shopMarker.current) shopMarker.current = mod.marker([shop.lat, shop.lng], { icon: divIcon(pinHtml("🏪", "#1f1f1f"), 34) }).addTo(m).bindTooltip("Shop");
      else shopMarker.current.setLatLng([shop.lat, shop.lng]);
    }
    if (dropoff) {
      if (!dropMarker.current) dropMarker.current = mod.marker([dropoff.lat, dropoff.lng], { icon: divIcon(pinHtml("🏠", GOLD), 34), zIndexOffset: 500 }).addTo(m).bindTooltip("Drop-off");
      else dropMarker.current.setLatLng([dropoff.lat, dropoff.lng]);
    }

    // Path already travelled
    if (trail.length > 1) {
      if (!trailLine.current) trailLine.current = mod.polyline(trail, { color: GOLD, weight: 4, opacity: 0.55 }).addTo(m);
      else trailLine.current.setLatLngs(trail);
    }

    // Rider marker with smooth glide
    if (rider) {
      const target = { lat: rider.lat, lng: rider.lng };
      if (!riderMarker.current) {
        riderMarker.current = mod.marker([target.lat, target.lng], {
          icon: divIcon(riderHtml(rider.heading ?? 0), 56), zIndexOffset: 1000,
        }).addTo(m);
        shown.current = target;
      } else if (shown.current && (shown.current.lat !== target.lat || shown.current.lng !== target.lng)) {
        const from = { ...shown.current };
        const heading = rider.heading ?? bearing(from, target);
        const arrow = riderMarker.current.getElement()?.querySelector<HTMLElement>(".pz-rider-arrow");
        if (arrow) arrow.style.transform = `rotate(${heading}deg)`;
        if (anim.current) cancelAnimationFrame(anim.current);
        const start = performance.now();
        const dur = Math.min(glideMs, 6000);
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const p = { lat: from.lat + (target.lat - from.lat) * e, lng: from.lng + (target.lng - from.lng) * e };
          shown.current = p;
          riderMarker.current?.setLatLng([p.lat, p.lng]);
          if (follow && !userMoved.current) m.panTo([p.lat, p.lng], { animate: false });
          if (t < 1) anim.current = requestAnimationFrame(step);
        };
        anim.current = requestAnimationFrame(step);
      }

      // Dashed "remaining" line from rider to drop-off
      if (dropoff) {
        const pts: [number, number][] = [[target.lat, target.lng], [dropoff.lat, dropoff.lng]];
        if (!routeLine.current) routeLine.current = mod.polyline(pts, { color: "#ffffff", weight: 2, opacity: 0.5, dashArray: "6 8" }).addTo(m);
        else routeLine.current.setLatLngs(pts);
      }
    }

    // Frame everything once at the start
    if (!fitted.current) {
      const pts: [number, number][] = [];
      if (rider) pts.push([rider.lat, rider.lng]);
      if (shop) pts.push([shop.lat, shop.lng]);
      if (dropoff) pts.push([dropoff.lat, dropoff.lng]);
      if (pts.length > 1) { m.fitBounds(pts, { padding: [60, 60], maxZoom: 16 }); fitted.current = true; }
      else if (pts.length === 1) { m.setView(pts[0], 16); fitted.current = true; }
    }
  }, [leaf, rider, trail, shop, dropoff, follow, glideMs]);

  const recenter = () => {
    userMoved.current = false;
    const p = shown.current || dropoff;
    if (p && leaf) leaf.map.setView([p.lat, p.lng], 16);
  };

  return (
    <>
      <div ref={el} style={{ width: "100%", height, background: "#0b0b0b" }} />
      <button
        type="button"
        onClick={recenter}
        aria-label="Re-centre on rider"
        className="pz-recenter"
      >
        ◎
      </button>
      <style>{`
        .pz-icon{background:none;border:none}
        .pz-rider{position:relative;width:56px;height:56px}
        .pz-rider-pulse{position:absolute;inset:8px;border-radius:50%;background:${GOLD};opacity:.35;animation:pzPulse 2s ease-out infinite}
        .pz-rider-dot{position:absolute;inset:14px;border-radius:50%;background:#111;border:3px solid ${GOLD};display:flex;align-items:center;justify-content:center;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.5)}
        .pz-rider-arrow{position:absolute;inset:0;transition:transform .6s ease}
        .pz-rider-arrow::before{content:"";position:absolute;left:50%;top:1px;margin-left:-7px;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:11px solid ${GOLD}}
        .pz-pin{width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,.45)}
        .pz-pin span{transform:rotate(45deg);font-size:15px}
        @keyframes pzPulse{0%{transform:scale(.6);opacity:.55}100%{transform:scale(1.9);opacity:0}}
        .pz-recenter{position:absolute;right:10px;bottom:130px;z-index:500;width:34px;height:34px;border-radius:6px;border:none;background:#fff;color:#111;font-size:18px;cursor:pointer;box-shadow:0 1px 5px rgba(0,0,0,.4)}
        .leaflet-container{font-family:inherit}
        .pz-tiles{filter:invert(1) hue-rotate(180deg) brightness(.9) contrast(.9) saturate(.6)}
      `}</style>
    </>
  );
}
