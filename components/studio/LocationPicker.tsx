"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import {
  IconCheck,
  IconCurrentLocation,
  IconExternalLink,
  IconLoader2,
  IconMapPin,
  IconMapPinFilled,
  IconMaximize,
  IconMinus,
  IconPlus,
  IconSearch,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import type { Branch } from "@/data/branches";
import { useScrollLock } from "@/components/providers/Providers";
import { haptic } from "@/lib/fx";
import { distanceKm, kmLabel, mapsPin, type LatLng } from "@/lib/geo";
import { cn } from "@/lib/utils";

export type Pin = LatLng & { accuracy?: number; label?: string };
type Place = LatLng & { name: string; sub: string };
type Fly = { to: LatLng; zoom: number; n: number };

// ------------------------------------------------------------- place search
// Photon (photon.komoot.io): free OpenStreetMap search built for
// search-as-you-type. Results are limited to Nepal and biased to the branch.
const PHOTON = "https://photon.komoot.io";
const NEPAL_BBOX = "80.05,26.34,88.21,30.45";

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: Record<string, string | undefined>;
};

const uniq = (xs: (string | undefined)[]) =>
  xs.filter((x, i, a): x is string => !!x && a.indexOf(x) === i);

function placeOf(f: PhotonFeature): Place {
  const p = f.properties;
  const road = uniq([p.housenumber, p.street]).join(" ");
  const name = p.name || road || p.district || p.city || "Unnamed place";
  const sub = uniq([
    p.name ? road : undefined,
    p.district || p.locality,
    p.city || p.county,
    p.state,
  ])
    .filter((x) => x !== name)
    .join(", ");
  const [lng, lat] = f.geometry.coordinates;
  return { lat, lng, name, sub };
}

async function searchPlaces(
  q: string,
  near: LatLng | undefined,
  s: AbortSignal,
) {
  const u = new URL(`${PHOTON}/api/`);
  u.searchParams.set("q", q);
  u.searchParams.set("limit", "6");
  u.searchParams.set("lang", "en");
  u.searchParams.set("bbox", NEPAL_BBOX);
  if (near) {
    u.searchParams.set("lat", String(near.lat));
    u.searchParams.set("lon", String(near.lng));
  }
  const r = await fetch(u, { signal: s });
  if (!r.ok) throw new Error(String(r.status));
  const j = (await r.json()) as { features: PhotonFeature[] };
  return j.features.map(placeOf);
}

/** "Sachetan Marg, Baneshwor, Kathmandu" for a dropped pin. */
async function placeName(p: LatLng, s: AbortSignal) {
  const u = new URL(`${PHOTON}/reverse`);
  u.searchParams.set("lat", String(p.lat));
  u.searchParams.set("lon", String(p.lng));
  u.searchParams.set("lang", "en");
  const r = await fetch(u, { signal: s });
  if (!r.ok) return undefined;
  const j = (await r.json()) as { features: PhotonFeature[] };
  const f = j.features[0];
  if (!f) return undefined;
  const pl = placeOf(f);
  return uniq([pl.name, ...pl.sub.split(", ").slice(0, 2)]).join(", ");
}

function SearchBox({
  near,
  onSelect,
  inputRef,
  big,
}: {
  near?: LatLng;
  onSelect: (p: Place) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  big?: boolean;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [results, setResults] = useState<Place[]>([]);
  const [active, setActive] = useState(0);
  const picked = useRef<string | null>(null);

  useEffect(() => {
    const term = q.trim();
    if (term === picked.current) return;
    if (term.length < 3) {
      setResults([]);
      setBusy(false);
      return;
    }
    const ac = new AbortController();
    setBusy(true);
    const t = setTimeout(() => {
      searchPlaces(term, near, ac.signal)
        .then((r) => {
          setResults(r);
          setActive(0);
          setFailed(false);
        })
        .catch((e) => {
          if (e.name !== "AbortError") setFailed(true);
        })
        .finally(() => !ac.signal.aborted && setBusy(false));
    }, 350);
    return () => {
      clearTimeout(t);
      ac.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const choose = (p: Place) => {
    onSelect(p);
    picked.current = p.name;
    setQ(p.name);
    setOpen(false);
  };

  const show = open && q.trim().length >= 3;

  return (
    <div className="relative z-[600]">
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl bg-cocoa-900 px-3 ring-1 ring-cream-50/15 transition focus-within:ring-caramel-400/70",
          big ? "h-12" : "h-11",
        )}
      >
        {busy ? (
          <IconLoader2
            size={17}
            className="shrink-0 animate-spin text-cream-50/50"
          />
        ) : (
          <IconSearch size={17} className="shrink-0 text-cream-50/50" />
        )}
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={show}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-label="Search for a place, street or landmark"
          placeholder="Search area, street or landmark"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!show) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[active]) {
              e.preventDefault();
              choose(results[active]);
            } else if (e.key === "Escape") {
              e.stopPropagation();
              setOpen(false);
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-sm text-cream-50 placeholder:text-cream-50/40 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setResults([]);
              inputRef?.current?.focus();
            }}
            aria-label="Clear search"
            className="grid size-7 place-items-center rounded-full text-cream-50/50 hover:bg-cream-50/10 hover:text-cream-50"
          >
            <IconX size={14} />
          </button>
        )}
      </div>

      {show && (
        <div
          data-lenis-prevent
          className="absolute inset-x-0 top-full mt-1.5 max-h-72 overflow-y-auto rounded-xl bg-cocoa-900 py-1.5 shadow-2xl ring-1 ring-cream-50/15"
        >
          <ul id={`${id}-list`} role="listbox" aria-label="Places">
            {results.map((p, i) => (
              <li
                key={`${p.lat},${p.lng},${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(p)}
                onKeyDown={() => {}}
                className={cn(
                  "flex cursor-pointer items-start gap-2.5 px-3 py-2.5 text-sm",
                  i === active && "bg-cream-50/[0.07]",
                )}
              >
                <IconMapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-caramel-300"
                />
                <span className="min-w-0">
                  <span className="block truncate text-cream-50">{p.name}</span>
                  {p.sub && (
                    <span className="block truncate text-xs text-cream-50/50">
                      {p.sub}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          {!busy && results.length === 0 && (
            <p className="px-3 py-2.5 text-xs text-cream-50/55">
              {failed
                ? "Search isn't available right now. Tap the map to drop the pin instead."
                : "No places found. Try a nearby landmark, chowk or area name."}
            </p>
          )}
          <p className="border-t border-cream-50/10 px-3 pt-1.5 text-[10px] text-cream-50/35">
            Search by Photon · © OpenStreetMap
          </p>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------------- map
// Pins are plain HTML (divIcon), so no Leaflet image assets are needed.
const pinIcon = L.divIcon({
  className: "",
  iconSize: [34, 44],
  iconAnchor: [17, 42],
  html: `<svg width="34" height="44" viewBox="0 0 34 44" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))"><path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 43 17 43s16-14.5 16-26.3C33 8 25.8 1 17 1Z" fill="#B3261E" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16.5" r="6" fill="#fff"/></svg>`,
});
const shopIcon = L.divIcon({
  className: "",
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  html: `<div style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:#D4A373;border:2px solid #1A0F0A;box-shadow:0 2px 8px rgba(0,0,0,.4);font:700 14px/1 sans-serif;color:#1A0F0A">N</div>`,
});
const meIcon = L.divIcon({
  className: "",
  iconSize: [18, 18],
  iconAnchor: [9, 9],
  html: `<div style="width:18px;height:18px;border-radius:999px;background:#2F7BF6;border:3px solid #fff;box-shadow:0 0 0 6px rgba(47,123,246,.25)"></div>`,
});

/** Tap the map to drop the pin; zooms in when the tap was from far out. */
function Taps({ onPick }: { onPick: (p: LatLng) => void }) {
  const map = useMapEvents({
    click: (e) => {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
      if (map.getZoom() < 16) map.flyTo(e.latlng, 17, { duration: 0.6 });
    },
  });
  return null;
}

function FlyTo({ to, zoom, n }: Fly) {
  const map = useMap();
  useEffect(() => {
    if (n) map.flyTo(to, zoom, { duration: 0.8 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  return null;
}

/** Keeps the map sized right when its box changes (full screen, rotation). */
function AutoSize() {
  const map = useMap();
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

/** Controls drawn over the map; clicks on them never reach the map. */
function Controls({ children }: { children?: ReactNode }) {
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  useEffect(() => {
    if (!ref.current) return;
    L.DomEvent.disableClickPropagation(ref.current);
    L.DomEvent.disableScrollPropagation(ref.current);
  }, []);
  const btn =
    "grid size-10 place-items-center text-cream-50 transition-colors hover:bg-cream-50/10 disabled:opacity-35";
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 z-[500] [&_button]:pointer-events-auto"
    >
      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-xl bg-cocoa-950/90 shadow-lg ring-1 ring-cream-50/15 backdrop-blur">
        <button
          type="button"
          className={btn}
          onClick={() => map.zoomIn()}
          disabled={zoom >= map.getMaxZoom()}
          aria-label="Zoom in"
        >
          <IconPlus size={18} />
        </button>
        <span className="mx-2 h-px bg-cream-50/15" />
        <button
          type="button"
          className={btn}
          onClick={() => map.zoomOut()}
          disabled={zoom <= map.getMinZoom()}
          aria-label="Zoom out"
        >
          <IconMinus size={18} />
        </button>
      </div>
      {children}
    </div>
  );
}

function MapView({
  center,
  zoom,
  fly,
  value,
  me,
  branch,
  onPick,
  wheel,
  drag = true,
  children,
}: {
  center: LatLng;
  zoom: number;
  fly: Fly;
  value?: Pin;
  me: Pin | null;
  branch: Branch;
  onPick: (p: Pin) => void;
  wheel?: boolean;
  /** Off for the small map on touch screens, so a swipe scrolls the page. */
  drag?: boolean;
  children?: ReactNode;
}) {
  const marker = useRef<L.Marker>(null);
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      minZoom={7}
      zoomControl={false}
      scrollWheelZoom={wheel ? "center" : false}
      dragging={drag}
      className="size-full"
      aria-label="Map: tap to set your delivery location"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <Taps onPick={onPick} />
      <FlyTo {...fly} />
      <AutoSize />
      {branch.geo && (
        <Marker
          position={branch.geo}
          icon={shopIcon}
          title={`Namsewal Bakery ${branch.city}`}
          interactive={false}
        />
      )}
      {me && (
        <>
          {me.accuracy && me.accuracy < 2000 && (
            <Circle
              center={me}
              radius={me.accuracy}
              pathOptions={{ color: "#2F7BF6", weight: 1, fillOpacity: 0.12 }}
              interactive={false}
            />
          )}
          <Marker
            position={me}
            icon={meIcon}
            title="You are here"
            interactive={false}
          />
        </>
      )}
      {value && (
        <Marker
          ref={marker}
          position={value}
          icon={pinIcon}
          draggable
          title="Delivery location (drag to adjust)"
          eventHandlers={{
            dragend: () => {
              const p = marker.current?.getLatLng();
              if (p) onPick({ lat: p.lat, lng: p.lng });
            },
          }}
        />
      )}
      <Controls>{children}</Controls>
    </MapContainer>
  );
}

// ----------------------------------------------------------------- picker
export default function LocationPicker({
  value,
  onChange,
  branch,
}: {
  value?: Pin;
  onChange: (p: Pin | undefined) => void;
  branch: Branch;
}) {
  const [me, setMe] = useState<Pin | null>(null);
  const [status, setStatus] = useState<
    "idle" | "locating" | "denied" | "unavailable"
  >("idle");
  const [full, setFull] = useState(false);
  const [naming, setNaming] = useState(false);
  const home = branch.geo ?? value;
  const [fly, setFly] = useState<Fly>({ to: home!, zoom: 14, n: 0 });
  const flyTo = (to: LatLng, zoom: number) =>
    setFly((f) => ({ to, zoom, n: f.n + 1 }));
  const inlineBox = useRef<HTMLDivElement>(null);
  // Touch screens: the small map lets the page scroll; "Full map" pans.
  const touch = useMemo(() => matchMedia("(pointer: coarse)").matches, []);
  const fullSearch = useRef<HTMLInputElement>(null);

  useScrollLock(full);

  // Switching branch with no pin yet: show the new branch's area.
  useEffect(() => {
    if (!value && branch.geo) flyTo(branch.geo, 13);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch.id]);

  // Name the spot under a dropped pin ("Sachetan Marg, Baneshwor…").
  useEffect(() => {
    if (!value || value.label) return;
    const ac = new AbortController();
    setNaming(true);
    const t = setTimeout(() => {
      placeName(value, ac.signal)
        .then((label) => label && onChange({ ...value, label }))
        .catch(() => {})
        .finally(() => !ac.signal.aborted && setNaming(false));
    }, 500);
    return () => {
      clearTimeout(t);
      ac.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lng, value?.label]);

  // Full screen: focus the search, Escape closes, focus goes back after.
  useEffect(() => {
    if (!full) return;
    const t = setTimeout(() => fullSearch.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    const box = inlineBox.current;
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      setTimeout(
        () => box?.querySelector<HTMLElement>("[data-expand]")?.focus(),
        50,
      );
    };
  }, [full]);

  const pick = (p: Pin) => {
    onChange(p);
    haptic(8);
  };

  const pickPlace = (p: Place) => {
    pick({
      lat: p.lat,
      lng: p.lng,
      label: uniq([p.name, ...p.sub.split(", ").slice(0, 2)]).join(", "),
    });
    flyTo(p, 17);
  };

  const locate = () => {
    if (!navigator.geolocation) return setStatus("unavailable");
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        };
        setMe(p);
        pick(p);
        flyTo(p, 17);
        setStatus("idle");
      },
      (err) => setStatus(err.code === 1 ? "denied" : "unavailable"),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const km = useMemo(
    () => (value && branch.geo ? distanceKm(branch.geo, value) : null),
    [value, branch.geo],
  );

  if (!home) return null;
  const center = value ?? home;

  const locateBtn = (
    <button
      type="button"
      onClick={locate}
      disabled={status === "locating"}
      className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-cocoa-950/90 px-3.5 py-2 text-xs font-semibold text-cream-50 shadow-lg ring-1 ring-cream-50/15 backdrop-blur transition-colors hover:bg-cocoa-900 disabled:opacity-70"
    >
      {status === "locating" ? (
        <IconLoader2 size={15} className="animate-spin" />
      ) : (
        <IconCurrentLocation size={15} className="text-[#6FA2FF]" />
      )}
      {status === "locating" ? "Finding you…" : "Use my location"}
    </button>
  );

  const hint = !value && status !== "locating" && (
    <p className="pointer-events-none absolute inset-x-0 bottom-14 mx-auto w-fit rounded-full bg-cocoa-950/85 px-3 py-1.5 text-[11px] text-cream-50/85 shadow">
      {touch
        ? "Tap to drop the pin · Full map to move around"
        : "Tap the map where we should deliver"}
    </p>
  );

  const locError = (status === "denied" || status === "unavailable") && (
    <p className="text-xs text-cherry-400">
      {status === "denied"
        ? "Location access is blocked. Allow it in your browser settings, or search / tap the map."
        : "We couldn't find your location. Search for a place or tap the map instead."}
    </p>
  );

  const pinCard = value && (
    <div className="flex items-center gap-3 rounded-xl bg-cocoa-900/70 px-3 py-2.5 text-xs ring-1 ring-cream-50/10">
      <IconMapPinFilled size={18} className="shrink-0 text-cherry-400" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-cream-50">
          {value.label ??
            (naming ? "Finding the street name…" : "Delivery pin set")}
          {value.accuracy ? (
            <span className="font-normal text-cream-50/50">
              {" "}
              (±{kmLabel(value.accuracy / 1000)})
            </span>
          ) : null}
        </span>
        <span className="block text-cream-50/50">
          {km !== null &&
            `About ${kmLabel(km)} from our ${branch.city} branch. `}
          Drag the pin to fine-tune.
        </span>
      </span>
      <a
        href={mapsPin(value)}
        target="_blank"
        rel="noreferrer"
        aria-label="Check this spot in Google Maps"
        className="grid size-8 shrink-0 place-items-center rounded-full text-caramel-300 hover:bg-cream-50/10"
      >
        <IconExternalLink size={15} />
      </a>
      <button
        type="button"
        onClick={() => onChange(undefined)}
        aria-label="Remove the delivery pin"
        className="grid size-8 shrink-0 place-items-center rounded-full text-cream-50/50 hover:bg-cream-50/10 hover:text-cream-50"
      >
        <IconTrash size={15} />
      </button>
    </div>
  );

  return (
    <div className="space-y-3">
      <SearchBox near={home} onSelect={pickPlace} />

      <div
        ref={inlineBox}
        data-cursor="hide"
        className="relative isolate h-64 overflow-hidden rounded-2xl ring-1 ring-cream-50/15 sm:h-72"
      >
        {!full && (
          <MapView
            center={center}
            zoom={value ? 16 : 13}
            fly={fly}
            value={value}
            me={me}
            branch={branch}
            onPick={pick}
            drag={!touch}
          >
            <button
              data-expand
              type="button"
              onClick={() => setFull(true)}
              aria-label="Open the map full screen"
              className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-cocoa-950/90 px-3 py-2 text-xs font-semibold text-cream-50 shadow-lg ring-1 ring-cream-50/15 backdrop-blur hover:bg-cocoa-900"
            >
              <IconMaximize size={15} /> Full map
            </button>
            {locateBtn}
            {hint}
          </MapView>
        )}
      </div>

      {locError}
      {pinCard}

      {createPortal(
        <AnimatePresence>
          {full && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Choose your delivery location"
              data-cursor="hide"
              data-lenis-prevent
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[1000] flex flex-col bg-cocoa-950"
            >
              <div className="flex items-center gap-3 border-b border-cream-50/10 px-4 py-3 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xl">Delivery location</p>
                  <p className="text-xs text-cream-50/50">
                    Search, tap the map or use your location. Drag the pin to
                    fine-tune.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFull(false)}
                  aria-label="Close the full map"
                  className="grid size-10 shrink-0 place-items-center rounded-full ring-1 ring-cream-50/15 hover:bg-cream-50/10"
                >
                  <IconX size={18} />
                </button>
              </div>
              <div className="px-4 pt-3 sm:px-6">
                <div className="mx-auto max-w-2xl">
                  <SearchBox
                    near={home}
                    onSelect={pickPlace}
                    inputRef={fullSearch}
                    big
                  />
                </div>
              </div>
              <div className="relative isolate mt-3 min-h-0 flex-1">
                <MapView
                  center={center}
                  zoom={value ? 17 : 14}
                  fly={fly}
                  value={value}
                  me={me}
                  branch={branch}
                  onPick={pick}
                  wheel
                >
                  {locateBtn}
                  {hint}
                </MapView>
              </div>
              <div className="border-t border-cream-50/10 px-4 py-3 sm:px-6">
                <div className="mx-auto max-w-2xl space-y-3">
                  {locError}
                  {pinCard}
                  <button
                    type="button"
                    onClick={() => setFull(false)}
                    disabled={!value}
                    className="btn btn-primary w-full justify-center disabled:opacity-50"
                  >
                    <IconCheck size={18} />
                    {value ? "Confirm this location" : "Drop a pin to continue"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
}
