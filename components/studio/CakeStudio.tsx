"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconArrowLeft,
  IconArrowRight,
  IconBrandMessenger,
  IconBrandWhatsapp,
  IconCheck,
  IconCopy,
  IconDeviceFloppy,
  IconDice5,
  IconDownload,
  IconHandFinger,
  IconPencil,
  IconPhoto,
  IconRefresh,
  IconX,
  IconRotate360,
  IconSlice,
  IconTrash,
} from "@tabler/icons-react";
import { branches, getBranch, type BranchId } from "@/data/branches";
import {
  FILLINGS,
  FROSTINGS,
  defaultConfig,
  SHAPES,
  SPONGES,
  CAKE_SIZES,
  STEPS,
  TIERS,
  isMini,
  pickupReady,
  priceBasis,
  weightLabel,
  pipeable,
  priceOf,
  scatter,
  toppingList,
  type CakeConfig,
  type SpongeId,
  type StepId,
  type Weight,
  type ToppingKind,
} from "@/data/builder";
import { burst, haptic, sfx } from "@/lib/fx";
import { useMounted } from "@/lib/hooks";
import {
  cakeSummary,
  messengerLink,
  orderRef,
  whatsappLink,
} from "@/lib/order";
import { useAchievements } from "@/lib/store/achievements";
import { useBuilder } from "@/lib/store/builder";
import { useUI } from "@/lib/store/ui";
import { distanceKm, kmLabel } from "@/lib/geo";
import { clockLabel, npr } from "@/lib/time";
import { cn } from "@/lib/utils";
import CakeStage from "../cake/CakeStage";
import type { CameraView } from "../three/Cake3D";
import { Ticker } from "../ui/motion";
import { canShareFiles, downloadCakeCard, shareCakeCard } from "./exportCard";
import PipingProgress, { STEP_ICONS } from "./PipingProgress";
import {
  FillingStep,
  FrostingStep,
  MessageStep,
  PickupStep,
  ShapeStep,
  SizeStep,
  SpongeStep,
  ToppingsStep,
  dayLabel,
} from "./Steps";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TITLES: Record<StepId, [string, string]> = {
  shape: ["Pick a shape", "Round, square or straight from the heart."],
  size: ["How many slices?", "Choose the weight. The price updates live."],
  sponge: ["Choose your sponge", "The heart of every cake."],
  filling: ["Fill it up", "What goes between the layers."],
  frosting: ["Frost it", "Pick a colour, or go naked and show the layers."],
  toppings: ["Decorate", "Cherries, candles, macarons… make it yours."],
  message: ["Say something sweet", "We'll pipe it on a chocolate plaque."],
  pickup: ["Pickup or delivery", "Which branch, and when?"],
  review: ["Your masterpiece", "Check the details, then send it to us."],
};

const stepIndex = (id: StepId) => STEPS.findIndex((s) => s.id === id);
const labelOf = <T extends { id: string | number; label: string }>(
  l: T[],
  id: string | number,
) => l.find((x) => x.id === id)?.label ?? "Your own colour";

/** HTML plaque, used where the 3D cake can't pipe the message itself. */
function MessagePlaque({ text }: { text: string }) {
  if (!text.trim()) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center px-6"
      aria-hidden
    >
      <p className="max-w-full rounded-full bg-cream-50/95 px-6 py-2 text-center font-script text-2xl text-cocoa-700 shadow-xl sm:text-3xl">
        {text}
      </p>
    </motion.div>
  );
}

function ToolButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-full transition-colors disabled:opacity-30",
        active
          ? "bg-caramel-400 text-cocoa-950"
          : "text-cream-50/80 hover:bg-cream-50/10 hover:text-cream-50",
      )}
    >
      {children}
    </button>
  );
}

/** "9779814306104" → the branch's own formatted number, for the hint. */
const waDisplay = (id: BranchId) => {
  const b = getBranch(id);
  return (
    b.phones.find((p) => p.replace(/\D/g, "") === b.whatsapp) ??
    (b.whatsapp ? `+${b.whatsapp}` : "")
  );
};

function Review({
  c,
  stage,
  onEdit,
}: {
  c: CakeConfig;
  stage: React.RefObject<HTMLDivElement>;
  onEdit: (i: number) => void;
}) {
  const unlock = useAchievements((s) => s.unlock);
  const save = useBuilder((s) => s.save);
  const ref = useMemo(() => orderRef(), []);
  // One share sheet (picture + order) on phones; computers get two clear
  // steps instead, since their share sheets rarely offer WhatsApp.
  const share = useMemo(
    () => canShareFiles() && matchMedia("(pointer: coarse)").matches,
    [],
  );
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState({ text: false, picture: false });
  const [toast, setToast] = useState<string | null>(null);
  const price = priceOf(c);
  const text = cakeSummary(c, ref);
  const wa = whatsappLink(c.branch, text);
  const branch = getBranch(c.branch);
  const tops = toppingList(c);

  const say = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 3200);
  };
  const celebrate = () => {
    unlock("order-up");
    burst({ x: 0.5, y: 0.7 }, 1.4);
    sfx("fanfare");
  };
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch {
      return false;
    }
  };

  /** Phones: one share sheet with the picture and the order together. */
  const sharePictureAndOrder = async () => {
    if (!stage.current) return;
    setBusy(true);
    try {
      const full = cakeSummary(c, ref, true);
      await copy(full); // some apps drop the caption; it's on the clipboard too
      const ok = await shareCakeCard(stage.current, c, full, ref);
      if (ok) {
        setDone({ text: true, picture: true });
        celebrate();
      }
    } catch {
      say("Couldn't open sharing. Use the buttons below instead.");
    } finally {
      setBusy(false);
    }
  };

  const savePicture = async () => {
    if (!stage.current) return;
    setBusy(true);
    try {
      await downloadCakeCard(stage.current, c, ref);
      setDone((d) => ({ ...d, picture: true }));
      say("Picture saved. Attach it in the same WhatsApp chat.");
    } finally {
      setBusy(false);
    }
  };

  const rows: [StepId, string, string][] = [
    [
      "shape",
      "Shape",
      `${labelOf(SHAPES, c.shape)}${c.tiers > 1 ? `, ${c.tiers} tiers` : ""}`,
    ],
    ["size", "Size", isMini(c.weight) ? "½ lb mini cake" : `${c.weight} lb`],
    ["sponge", "Sponge", labelOf(SPONGES, c.sponge)],
    ["filling", "Filling", labelOf(FILLINGS, c.filling)],
    ["frosting", "Frosting", labelOf(FROSTINGS, c.frosting)],
    [
      "toppings",
      "Toppings",
      tops.length
        ? tops
            .map((t) => (t.amount ? `${t.label} (${t.amount})` : t.label))
            .join(", ")
        : "None",
    ],
    ["message", "Message", c.message.trim() ? `“${c.message.trim()}”` : "None"],
    [
      "pickup",
      c.delivery ? "Delivery" : "Pickup",
      `${branch.city}${c.date ? ` · ${dayLabel(c.date)}` : ""}${c.time ? ` · ${clockLabel(c.time)}` : ""}`,
    ],
  ];
  if (c.delivery)
    rows.push(
      ["pickup", "Address", c.address?.trim() || "Not added"],
      [
        "pickup",
        "Map pin",
        c.location
          ? `${c.location.label ?? "Set"}${branch.geo ? ` · about ${kmLabel(distanceKm(branch.geo, c.location))} from the bakery` : ""}`
          : "Not set",
      ],
    );
  if (c.name?.trim()) rows.push(["pickup", "Name", c.name.trim()]);
  if (c.notes?.trim()) rows.push(["pickup", "Notes", c.notes.trim()]);

  return (
    <div className="space-y-6">
      <dl className="overflow-hidden rounded-2xl border border-cream-50/10 bg-cocoa-900/40">
        {rows.map(([id, k, v]) => {
          const Icon = STEP_ICONS[id];
          return (
            <div
              key={k}
              className="group flex items-start gap-3 border-b border-cream-50/5 px-4 py-3 text-sm last:border-0"
            >
              <Icon size={16} className="mt-0.5 shrink-0 text-caramel-300/70" />
              <dt className="w-20 shrink-0 text-cream-50/50">{k}</dt>
              <dd className="min-w-0 flex-1 text-right [overflow-wrap:anywhere]">
                {v}
              </dd>
              <button
                type="button"
                onClick={() => onEdit(stepIndex(id))}
                aria-label={`Edit ${k.toLowerCase()}`}
                className="-my-1 grid size-7 shrink-0 place-items-center rounded-full text-cream-50/40 transition-colors hover:bg-cream-50/10 hover:text-cream-50"
              >
                <IconPencil size={14} />
              </button>
            </div>
          );
        })}
      </dl>

      <div className="rounded-2xl bg-gradient-to-b from-cocoa-800/70 to-cocoa-900/70 p-5 text-sm ring-1 ring-cream-50/10">
        <div className="flex justify-between">
          <span className="text-cream-50/60">
            {labelOf(SPONGES, c.sponge)} · {priceBasis(c, npr(price.perLb))}
          </span>
          <span>{npr(price.base)}</span>
        </div>
        {price.fee > 0 && (
          <div className="mt-1 flex justify-between">
            <span className="text-cream-50/60">Customisation</span>
            <span>{npr(price.fee)}</span>
          </div>
        )}
        {c.delivery && (
          <div className="mt-1 flex justify-between">
            <span className="text-cream-50/60">Delivery charge</span>
            <span className="text-right text-cream-50/60">
              Added · confirmed on chat
            </span>
          </div>
        )}
        <div className="mt-3 flex items-end justify-between border-t border-dashed border-cream-50/15 pt-3">
          <span className="text-cream-50/60">
            Estimated total
            <span className="block text-[11px] text-cream-50/40">
              {branch.city} prices
            </span>
          </span>
          <span className="text-right">
            <span className="block font-display text-3xl text-caramel-300">
              {npr(price.total)}
            </span>
            {c.delivery && (
              <span className="block text-[11px] text-cream-50/50">
                + delivery charge
              </span>
            )}
          </span>
        </div>
        <p className="mt-2 text-xs text-cream-50/40">
          Estimated price. The final price is confirmed by the bakery.
        </p>
      </div>

      {/* sending */}
      <section className="rounded-2xl border border-caramel-400/30 bg-caramel-400/[0.06] p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl">Send to {branch.city} branch</h3>
          <span className="shrink-0 whitespace-nowrap text-[11px] tabular-nums text-cream-50/45">
            Ref {ref}
          </span>
        </div>

        {!wa ? (
          <p className="mt-3 text-sm text-caramel-200">
            WhatsApp isn&apos;t set up for our {branch.city} branch yet. Copy
            your order and send it to us on Messenger.
          </p>
        ) : share ? (
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={sharePictureAndOrder}
              disabled={busy}
              className="btn-primary w-full py-4 text-base"
            >
              {done.picture ? (
                <IconCheck size={20} />
              ) : (
                <IconBrandWhatsapp size={20} />
              )}
              {busy ? "Preparing picture…" : "Send cake picture + order"}
            </button>
            <p className="text-xs leading-relaxed text-cream-50/55">
              Choose <span className="text-cream-50">WhatsApp</span>, then our{" "}
              {branch.city} chat ({waDisplay(c.branch)}). The order details go
              in as the caption.
            </p>
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                setDone((d) => ({ ...d, text: true }));
                celebrate();
              }}
              className="flex items-center justify-center gap-1.5 text-xs text-caramel-300 hover:underline"
            >
              Or open our WhatsApp chat with just the details
              <IconArrowRight size={14} />
            </a>
          </div>
        ) : (
          <ol className="mt-4 space-y-3">
            <li className="flex items-center gap-3">
              <StepDot n={1} done={done.text} />
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  setDone((d) => ({ ...d, text: true }));
                  celebrate();
                }}
                className="btn-primary flex-1 py-3.5"
              >
                <IconBrandWhatsapp size={19} /> Send order on WhatsApp
              </a>
            </li>
            <li className="flex items-center gap-3">
              <StepDot n={2} done={done.picture} />
              <button
                type="button"
                onClick={savePicture}
                disabled={busy}
                className="btn-ghost flex-1 py-3.5"
              >
                <IconPhoto size={19} />
                {busy ? "Preparing…" : "Save cake picture to attach"}
              </button>
            </li>
            <p className="pl-10 text-xs leading-relaxed text-cream-50/50">
              The chat opens with every detail filled in. Then drop the saved
              picture into the same chat so we can see your design.
            </p>
          </ol>
        )}
      </section>

      <div className="grid grid-cols-3 gap-2">
        <a
          href={messengerLink()}
          target="_blank"
          rel="noreferrer"
          onClick={async () => {
            if (await copy(text))
              say("Order copied. Paste it into the Messenger chat.");
          }}
          className="btn-ghost px-3 text-xs"
        >
          <IconBrandMessenger size={16} /> Messenger
        </a>
        <button
          type="button"
          className="btn-ghost px-3 text-xs"
          onClick={async () => {
            if (await copy(text)) {
              setCopied(true);
              sfx("ding");
              window.setTimeout(() => setCopied(false), 2000);
            }
          }}
        >
          {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
          {copied ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          className="btn-ghost px-3 text-xs"
          disabled={saved}
          onClick={() => {
            save();
            setSaved(true);
            sfx("ding");
          }}
        >
          {saved ? <IconCheck size={16} /> : <IconDeviceFloppy size={16} />}
          {saved ? "Saved" : "Save"}
        </button>
      </div>
      {share && (
        <button
          type="button"
          onClick={savePicture}
          className="mx-auto flex items-center gap-1.5 text-xs text-cream-50/50 hover:text-cream-50"
        >
          <IconDownload size={14} /> Save the cake picture to my phone
        </button>
      )}

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="rounded-xl bg-cream-50 px-4 py-2.5 text-center text-sm font-medium text-cocoa-950"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepDot({ n, done }: { n: number; done: boolean }) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors",
        done
          ? "bg-pistachio-300 text-cocoa-950"
          : "bg-cream-50/10 text-cream-50/70",
      )}
    >
      {done ? <IconCheck size={14} stroke={3} /> : n}
    </span>
  );
}

function SavedCakes() {
  const saved = useBuilder((s) => s.saved);
  const load = useBuilder((s) => s.load);
  const remove = useBuilder((s) => s.remove);
  const setStep = useBuilder((s) => s.setStep);
  if (!saved.length) return null;
  return (
    <div className="mt-10 border-t border-cream-50/10 pt-8">
      <p className="eyebrow mb-4">My cakes</p>
      <ul className="space-y-2">
        {saved.map((s) => {
          const p = priceOf(s.config);
          return (
            <li
              key={s.id}
              className="flex items-center gap-3 rounded-2xl border border-cream-50/10 p-3"
            >
              <span
                className="size-10 shrink-0 rounded-full ring-1 ring-cream-50/20"
                style={{
                  background:
                    s.config.frosting === "naked"
                      ? SPONGES.find((x) => x.id === s.config.sponge)?.color
                      : s.config.frosting,
                }}
              />
              <span className="min-w-0 flex-1 text-sm">
                <span className="block truncate">
                  {weightLabel(s.config.weight)}{" "}
                  {SPONGES.find((x) => x.id === s.config.sponge)?.label}{" "}
                  {s.config.message ? `· “${s.config.message}”` : ""}
                </span>
                <span className="text-xs text-cream-50/50">{npr(p.total)}</span>
              </span>
              <button
                type="button"
                className="rounded-full px-3 py-1.5 text-xs text-caramel-300 hover:bg-cream-50/10"
                onClick={() => {
                  load(s.config);
                  setStep(STEPS.length - 1);
                }}
              >
                Open
              </button>
              <button
                type="button"
                aria-label="Delete saved cake"
                className="grid size-8 place-items-center rounded-full text-cream-50/50 hover:bg-cream-50/10 hover:text-cream-50"
                onClick={() => remove(s.id)}
              >
                <IconTrash size={16} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const VIEW_BUTTONS: { id: CameraView; label: string }[] = [
  { id: "front", label: "Front" },
  { id: "side", label: "Side" },
  { id: "top", label: "Top" },
];

function Studio() {
  const params = useSearchParams();
  const {
    config: c,
    step,
    past,
    future,
    update,
    undo,
    redo,
    randomize,
    reset,
    fresh,
    setStep,
  } = useBuilder();
  const unlock = useAchievements((s) => s.unlock);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [dropping, setDropping] = useState(false);
  const [maxReached, setMaxReached] = useState(step);
  const [view, setView] = useState<CameraView>("front");
  const [viewKey, setViewKey] = useState(0);
  const [spin, setSpin] = useState(false);
  const [inside, setInside] = useState(false);
  // Banner above the steps: offer the unfinished cake from last visit, or
  // undo a "Start over".
  // Pickup step: highlight missing answers once the visitor tries to continue.
  const [showErrors, setShowErrors] = useState(false);
  useEffect(() => setShowErrors(false), [step]);
  const [notice, setNotice] = useState<
    | { kind: "resume"; config: CakeConfig; step: number }
    | { kind: "reset"; step: number }
    | null
  >(null);
  const id = STEPS[step].id;
  const price = priceOf(c);

  // Opening the Studio always starts a new cake at step 1, in the branch
  // the visitor chose elsewhere on the site. An unfinished cake from last
  // time is kept aside and offered in a "Continue" banner.
  useEffect(() => {
    const st = useBuilder.getState();
    const branch = useUI.getState().branch;
    const plain = { ...defaultConfig(), branch: st.config.branch };
    const started =
      st.step > 0 || JSON.stringify(st.config) !== JSON.stringify(plain);
    if (started) {
      // Sizes saved under older rules may be below a tier's minimum now.
      const min = TIERS.find((t) => t.id === st.config.tiers)?.minWeight ?? 1;
      const config =
        st.config.weight < min ? { ...st.config, weight: min } : st.config;
      setNotice({ kind: "resume", config, step: st.step });
    }
    fresh(branch);
    setMaxReached(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (notice?.kind !== "reset") return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  const startOver = () => {
    const was = step;
    reset();
    setMaxReached(0);
    setNotice({ kind: "reset", step: was });
    look("front");
    sfx("whisk");
    haptic(10);
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resume = (config: CakeConfig, s: number) => {
    useBuilder.setState({ config, step: s, past: [], future: [] });
    setMaxReached(STEPS.length - 1);
    setNotice(null);
    sfx("tick");
  };

  // Preset sponge from ?sponge= (e.g. "Customise this" on a product).
  useEffect(() => {
    const s = params.get("sponge") as SpongeId | null;
    if (
      s &&
      SPONGES.some((x) => x.id === s) &&
      s !== useBuilder.getState().config.sponge
    ) {
      useBuilder.getState().update({ sponge: s });
    }
    // ?weight= (size chosen on a product) for a single-tier cake.
    const w = Number(params.get("weight"));
    if (
      CAKE_SIZES.includes(w as Weight) &&
      w !== useBuilder.getState().config.weight
    ) {
      useBuilder.getState().update({ weight: w as Weight });
    }
  }, [params]);

  useEffect(() => setMaxReached((m) => Math.max(m, step)), [step]);

  useEffect(() => {
    if (id === "review") {
      unlock("cake-architect");
      burst({ x: 0.3, y: 0.5 }, 1);
      sfx("ding");
    }
  }, [id, unlock]);

  const look = (v: CameraView) => {
    setView(v);
    setViewKey((k) => k + 1);
    setSpin(false);
    sfx("tick");
  };

  const go = (n: number) => {
    const next = Math.max(0, Math.min(STEPS.length - 1, n));
    setStep(next);
    sfx("tick");
    haptic(10);
    // Toppings and the message read best from above / the front.
    const nid = STEPS[next].id;
    if (nid === "toppings") look("top");
    else if (nid === "message" || nid === "review") look("front");
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (window.innerWidth < 1024) {
      panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const autoInside = id === "sponge" || id === "filling";
  const canCut = c.shape === "round" && c.tiers === 1;
  const preview = useMemo<CakeConfig>(
    () => (autoInside ? { ...c, frosting: "naked" } : c),
    [c, autoInside],
  );
  const showCut = (autoInside || inside) && canCut;
  const needsPickup = id === "pickup" && !pickupReady(c);
  // What is still missing on the pickup step, in the order it appears.
  const gaps = [
    c.delivery &&
      !c.address?.trim() &&
      !c.location && { field: "location", label: "delivery location" },
    !c.date && { field: "date", label: "date" },
    !c.time && { field: "time", label: "time" },
  ].filter((g): g is { field: string; label: string } => !!g);

  const jumpTo = (field: string, shake = false) => {
    const el = panel.current?.querySelector<HTMLElement>(
      `[data-field="${field}"]`,
    );
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    if (shake)
      el.animate(
        [0, -8, 8, -6, 6, -3, 0].map((x) => ({
          transform: `translateX(${x}px)`,
        })),
        { duration: 450, delay: 250, easing: "ease-out" },
      );
  };

  const next = () => {
    if (needsPickup) {
      setShowErrors(true);
      jumpTo(gaps[0].field, true);
      haptic([12, 40, 12]);
      return;
    }
    go(step + 1);
  };

  const setUIBranch = useUI((s) => s.setBranch);
  const pickBranch = (b: BranchId) => {
    if (b === c.branch) return;
    update({ branch: b });
    setUIBranch(b);
    sfx("tick");
  };
  const isLast = id === "review";

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropping(false);
    const kind = e.dataTransfer.getData("text/topping") as ToppingKind;
    if (!kind) return;
    if (kind === "collar" && c.toppings.some((t) => t.kind === "collar"))
      return;
    update({ toppings: [...c.toppings, ...scatter(kind)] });
    sfx("pop");
    haptic(12);
  };

  const sponge = SPONGES.find((s) => s.id === c.sponge);

  return (
    <div className="grid pt-20 lg:h-svh lg:grid-cols-[minmax(0,1fr)_minmax(400px,460px)] lg:overflow-hidden">
      {/* Stage */}
      <div className="sticky top-20 z-10 h-[42svh] lg:static lg:h-full">
        <div
          ref={stage}
          data-cursor="hide"
          className={cn(
            "relative size-full overflow-hidden bg-[radial-gradient(60%_55%_at_50%_42%,#5c3b26_0%,#2b1910_55%,#130b06_100%)] transition-shadow",
            dropping && "shadow-[inset_0_0_0_3px_#D4A373]",
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDropping(true);
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={onDrop}
        >
          {/* soft floor and vignette, like a product photo set */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/45 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_160px_rgba(0,0,0,0.55)]"
          />

          <CakeStage
            config={preview}
            interactive
            autoRotate={spin || isLast}
            cut={showCut}
            view={view}
            viewKey={viewKey}
            preserve
            className="relative size-full"
            overlay={(is3D) =>
              (!is3D || !pipeable(c.message)) && (
                <MessagePlaque text={c.message} />
              )
            }
          />

          {/* spec card */}
          <div className="pointer-events-none absolute left-4 top-4 hidden rounded-2xl border border-cream-50/10 bg-cocoa-950/60 px-4 py-3 backdrop-blur-md sm:left-6 sm:top-6 sm:block">
            <p className="text-[10px] uppercase tracking-[0.25em] text-cream-50/45">
              Your cake
            </p>
            <p className="mt-1 font-display text-lg leading-tight">
              {labelOf(SHAPES, c.shape)} · {weightLabel(c.weight)}
              {c.tiers > 1 ? ` · ${c.tiers} tiers` : ""}
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-xs text-cream-50/60">
              <span
                className="size-3 rounded-full ring-1 ring-cream-50/30"
                style={{ background: sponge?.color }}
              />
              {sponge?.label}
              <span
                className="ml-1 size-3 rounded-full ring-1 ring-cream-50/30"
                style={{
                  background: c.frosting === "naked" ? "#FBF3E6" : c.frosting,
                }}
              />
              {labelOf(FROSTINGS, c.frosting).split(" (")[0]}
            </p>
          </div>

          {/* history + surprise */}
          <div className="absolute right-3 top-3 flex gap-0.5 rounded-full border border-cream-50/10 bg-cocoa-950/60 p-1 backdrop-blur-md sm:right-6 sm:top-6">
            <ToolButton label="Undo" onClick={undo} disabled={!past.length}>
              <IconArrowBackUp size={18} />
            </ToolButton>
            <ToolButton label="Redo" onClick={redo} disabled={!future.length}>
              <IconArrowForwardUp size={18} />
            </ToolButton>
            <span className="mx-0.5 my-2 w-px bg-cream-50/10" aria-hidden />
            <ToolButton
              label="Surprise me"
              onClick={() => {
                randomize();
                unlock("feeling-lucky");
                if (useBuilder.getState().config.tiers === 3)
                  unlock("tower-builder");
                sfx("whisk");
                haptic([10, 30, 10]);
              }}
            >
              <IconDice5 size={18} />
            </ToolButton>
            <ToolButton label="Start over" onClick={startOver}>
              <IconRefresh size={18} />
            </ToolButton>
          </div>

          {/* camera */}
          <div className="absolute inset-x-0 bottom-3 flex justify-center px-3 sm:bottom-6">
            <div className="flex items-center gap-1 rounded-full border border-cream-50/10 bg-cocoa-950/60 p-1 backdrop-blur-md">
              <div role="group" aria-label="Camera view" className="flex">
                {VIEW_BUTTONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={view === v.id && !spin}
                    onClick={() => look(v.id)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:px-4",
                      view === v.id && !spin
                        ? "bg-cream-50 text-cocoa-950"
                        : "text-cream-50/70 hover:text-cream-50",
                    )}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              <span className="mx-0.5 h-5 w-px bg-cream-50/15" aria-hidden />
              <ToolButton
                label={spin ? "Stop spinning" : "Spin the cake"}
                active={spin || isLast}
                onClick={() => setSpin((s) => !s)}
              >
                <IconRotate360 size={17} />
              </ToolButton>
              {canCut && (
                <ToolButton
                  label={showCut ? "Close the cake" : "Cut a slice"}
                  active={showCut}
                  disabled={autoInside}
                  onClick={() => setInside((v) => !v)}
                >
                  <IconSlice size={17} />
                </ToolButton>
              )}
            </div>
          </div>

          <AnimatePresence>
            {dropping && (
              <motion.p
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-x-0 top-1/2 text-center font-display text-3xl"
              >
                Drop it on the cake!
              </motion.p>
            )}
          </AnimatePresence>
          <p className="pointer-events-none absolute bottom-20 left-1/2 hidden -translate-x-1/2 items-center gap-1.5 text-xs text-cream-50/40 lg:flex">
            <IconHandFinger size={14} /> Drag to turn your cake
          </p>
        </div>
      </div>

      {/* Panel */}
      <div
        ref={panel}
        className="flex scroll-mt-20 flex-col border-cream-50/10 bg-cocoa-950 lg:h-full lg:min-h-0 lg:border-l"
      >
        <div
          ref={scroller}
          data-lenis-prevent
          className="flex-1 px-5 pb-10 pt-6 sm:px-8 lg:overflow-y-auto lg:px-10"
        >
          <PipingProgress
            step={step}
            maxReached={maxReached}
            onJump={go}
            onReset={startOver}
          />
          <AnimatePresence initial={false}>
            {notice && (
              <motion.div
                key={notice.kind}
                role="status"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="overflow-hidden"
              >
                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-caramel-400/10 px-4 py-3 text-sm ring-1 ring-caramel-400/25">
                  {notice.kind === "resume" ? (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          Continue your last cake?
                        </span>
                        <span className="block truncate text-xs text-cream-50/55">
                          {labelOf(SHAPES, notice.config.shape)} ·{" "}
                          {weightLabel(notice.config.weight)} ·{" "}
                          {labelOf(SPONGES, notice.config.sponge)} · step{" "}
                          {notice.step + 1} of {STEPS.length}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => resume(notice.config, notice.step)}
                        className="shrink-0 rounded-full bg-caramel-400 px-4 py-2 text-xs font-semibold text-cocoa-950 hover:bg-caramel-300"
                      >
                        Continue
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          Started a new cake
                        </span>
                        <span className="block text-xs text-cream-50/55">
                          Everything is back to the start.
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          undo();
                          setStep(notice.step);
                          setMaxReached(STEPS.length - 1);
                          setNotice(null);
                        }}
                        className="shrink-0 rounded-full px-4 py-2 text-xs font-semibold ring-1 ring-cream-50/20 hover:bg-cream-50/10"
                      >
                        Undo
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotice(null)}
                    aria-label="Dismiss"
                    className="grid size-7 shrink-0 place-items-center rounded-full text-cream-50/50 hover:bg-cream-50/10 hover:text-cream-50"
                  >
                    <IconX size={14} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div
              key={id}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="mt-8"
            >
              <h1 className="font-display text-4xl sm:text-5xl">
                {TITLES[id][0]}
              </h1>
              <p className="mb-8 mt-2 text-cream-50/60">{TITLES[id][1]}</p>
              {id === "shape" && <ShapeStep c={c} update={update} />}
              {id === "size" && <SizeStep c={c} update={update} />}
              {id === "sponge" && <SpongeStep c={c} update={update} />}
              {id === "filling" && <FillingStep c={c} update={update} />}
              {id === "frosting" && <FrostingStep c={c} update={update} />}
              {id === "toppings" && <ToppingsStep c={c} update={update} />}
              {id === "message" && <MessageStep c={c} update={update} />}
              {id === "pickup" && (
                <PickupStep c={c} update={update} showErrors={showErrors} />
              )}
              {id === "review" && (
                <Review c={c} stage={stage} onEdit={(i) => go(i)} />
              )}
            </motion.div>
          </AnimatePresence>
          <SavedCakes />
        </div>

        {/* action bar */}
        <div
          data-studio-bar
          className="sticky bottom-0 z-20 border-t border-cream-50/10 bg-cocoa-950/90 px-5 py-3 backdrop-blur-xl sm:px-8 lg:px-10"
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-[10px] uppercase tracking-[0.22em] text-cream-50/45">
                  Estimate
                </p>
                <div
                  role="radiogroup"
                  aria-label="Show prices for branch"
                  className="flex rounded-full bg-cream-50/5 p-0.5"
                >
                  {branches.map((b) => {
                    const on = c.branch === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => pickBranch(b.id)}
                        className={cn(
                          "relative rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors",
                          on
                            ? "text-cocoa-950"
                            : "text-cream-50/50 hover:text-cream-50",
                        )}
                      >
                        {on && (
                          <motion.span
                            layoutId="bar-branch"
                            className="absolute inset-0 rounded-full bg-caramel-300"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 36,
                            }}
                          />
                        )}
                        <span className="relative">{b.city}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p
                className="font-display text-2xl leading-none text-caramel-300"
                aria-live="polite"
              >
                <Ticker value={price.total} format={npr} />
                {c.delivery && (
                  <span className="ml-1.5 align-middle font-sans text-[11px] text-cream-50/50">
                    + delivery
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={step === 0}
              aria-label="Back"
              className="grid size-12 place-items-center rounded-full border border-cream-50/20 text-cream-50 transition-colors hover:border-cream-50 disabled:opacity-30"
            >
              <IconArrowLeft size={18} />
            </button>
            {!isLast && (
              <button
                type="button"
                onClick={next}
                aria-describedby={needsPickup ? "still-needed" : undefined}
                className={cn(
                  "btn-primary h-12 px-6",
                  needsPickup && "opacity-80",
                )}
              >
                {STEPS[step + 1].id === "review"
                  ? "Review"
                  : STEPS[step + 1].label}
                <IconArrowRight size={18} />
              </button>
            )}
          </div>
          {needsPickup && (
            <p
              id="still-needed"
              className="mt-2 flex flex-wrap items-center justify-end gap-1.5 text-xs text-cream-50/55"
            >
              Still needed:
              {gaps.map((g) => (
                <button
                  key={g.field}
                  type="button"
                  onClick={() => jumpTo(g.field, true)}
                  className={cn(
                    "rounded-full px-2.5 py-1 font-semibold transition-colors",
                    showErrors
                      ? "bg-cherry-500 text-cream-50 hover:bg-cherry-400"
                      : "bg-cream-50/10 text-cream-50 hover:bg-cream-50/20",
                  )}
                >
                  {g.label}
                </button>
              ))}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CakeStudio() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <div
        className="flex min-h-svh items-center justify-center pt-20"
        role="status"
      >
        <span className="size-10 animate-spin rounded-full border-2 border-caramel-400/30 border-t-caramel-400" />
        <span className="sr-only">Loading the Cake Studio</span>
      </div>
    );
  }
  return <Studio />;
}
