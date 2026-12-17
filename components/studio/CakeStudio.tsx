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
  IconRefresh,
  IconTrash,
} from "@tabler/icons-react";
import { getBranch } from "@/data/branches";
import {
  FILLINGS,
  FROSTINGS,
  SHAPES,
  SPONGES,
  STEPS,
  priceOf,
  scatter,
  type CakeConfig,
  type SpongeId,
  type ToppingKind,
} from "@/data/builder";
import { burst, haptic, sfx } from "@/lib/fx";
import { useMounted } from "@/lib/hooks";
import { cakeSummary, messengerLink, whatsappLink } from "@/lib/order";
import { useAchievements } from "@/lib/store/achievements";
import { useBuilder } from "@/lib/store/builder";
import { npr } from "@/lib/time";
import { cn } from "@/lib/utils";
import CakeStage from "../cake/CakeStage";
import { Ticker } from "../ui/motion";
import { downloadCakeCard } from "./exportCard";
import PipingProgress from "./PipingProgress";
import {
  FillingStep,
  FrostingStep,
  MessageStep,
  PickupStep,
  ShapeStep,
  SizeStep,
  SpongeStep,
  ToppingsStep,
} from "./Steps";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TITLES: Record<string, [string, string]> = {
  shape: ["Pick a shape", "Round, square or straight from the heart."],
  size: ["How many slices?", "Choose the weight. Price updates live."],
  sponge: ["Choose your sponge", "The heart of every cake."],
  filling: ["Fill it up", "What goes between the layers."],
  frosting: ["Frost it", "Pick a colour, or go naked and show the layers."],
  toppings: ["Decorate", "Cherries, candles, macarons… go wild."],
  message: ["Say something sweet", "We'll pipe it on by hand."],
  pickup: ["Pickup or delivery", "Which branch, and when?"],
  review: ["Your masterpiece", "Here's your cake. Send it to the bakery."],
};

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
        {Array.from(text).map((ch, i) => (
          <motion.span
            key={`${i}-${ch}`}
            initial={{ opacity: 0, y: -6, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: i * 0.03,
              type: "spring",
              stiffness: 500,
              damping: 20,
            }}
            className="inline-block"
          >
            {ch === " " ? " " : ch}
          </motion.span>
        ))}
      </p>
    </motion.div>
  );
}

function Review({
  c,
  stage,
}: {
  c: CakeConfig;
  stage: React.RefObject<HTMLDivElement>;
}) {
  const unlock = useAchievements((s) => s.unlock);
  const save = useBuilder((s) => s.save);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const price = priceOf(c);
  const text = cakeSummary(c);
  const wa = whatsappLink(c.branch, text);
  const branch = getBranch(c.branch);
  const label = <T extends { id: string | number; label: string }>(
    l: T[],
    id: string | number,
  ) => l.find((x) => x.id === id)?.label ?? "Custom colour";

  const sent = () => {
    unlock("order-up");
    burst({ x: 0.5, y: 0.7 }, 1.4);
    sfx("fanfare");
  };

  return (
    <div className="space-y-6">
      <dl className="divide-y divide-cream-50/10 rounded-2xl border border-cream-50/10">
        {[
          [
            "Shape",
            `${label(SHAPES, c.shape)}${c.tiers > 1 ? `, ${c.tiers} tiers` : ""}`,
          ],
          ["Size", `${c.weight} lb`],
          ["Sponge", label(SPONGES, c.sponge)],
          ["Filling", label(FILLINGS, c.filling)],
          ["Frosting", label(FROSTINGS, c.frosting)],
          [
            "Toppings",
            c.toppings.length
              ? `${new Set(c.toppings.map((t) => t.kind)).size} kinds`
              : "None",
          ],
          ["Message", c.message.trim() || "None"],
          [
            c.delivery ? "Delivery" : "Pickup",
            `${c.delivery ? "From " : ""}${branch.city}${c.date ? `, ${c.date}` : ""}${c.time ? ` · ${c.time}` : ""}`,
          ],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-5 py-3 text-sm">
            <dt className="text-cream-50/50">{k}</dt>
            <dd className="text-right">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="rounded-2xl bg-cocoa-800/60 p-5 text-sm">
        <div className="flex justify-between">
          <span className="text-cream-50/60">
            {npr(price.perLb)} × {c.weight} lb
          </span>
          <span>{npr(price.base)}</span>
        </div>
        {price.fee > 0 && (
          <div className="mt-1 flex justify-between">
            <span className="text-cream-50/60">Customisation</span>
            <span>{npr(price.fee)}</span>
          </div>
        )}
        <div className="mt-3 flex items-end justify-between border-t border-cream-50/10 pt-3">
          <span className="text-cream-50/60">Estimated total</span>
          <span className="font-display text-3xl text-caramel-300">
            {npr(price.total)}
          </span>
        </div>
        <p className="mt-2 text-xs text-cream-50/40">
          Estimated price. The final price is confirmed by the bakery.
        </p>
      </div>

      <div className="grid gap-3">
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            onClick={sent}
            className="btn-primary py-4 text-base"
          >
            <IconBrandWhatsapp size={20} /> Send order on WhatsApp
          </a>
        ) : (
          <p className="rounded-2xl bg-caramel-400/10 p-4 text-sm text-caramel-200">
            WhatsApp isn&apos;t set up for our {branch.city} branch yet. Copy
            your order and send it to us on Messenger.
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <a
            href={messengerLink()}
            target="_blank"
            rel="noreferrer"
            onClick={sent}
            className="btn-ghost"
          >
            <IconBrandMessenger size={18} /> Messenger
          </a>
          <button
            type="button"
            className="btn-ghost"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setCopied(true);
                sfx("ding");
                window.setTimeout(() => setCopied(false), 2000);
              } catch {
                /* clipboard blocked */
              }
            }}
          >
            {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
            {copied ? "Copied" : "Copy order"}
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => stage.current && downloadCakeCard(stage.current, c)}
          >
            <IconDownload size={18} /> Cake card
          </button>
          <button
            type="button"
            className="btn-ghost"
            disabled={saved}
            onClick={() => {
              save();
              setSaved(true);
              sfx("ding");
            }}
          >
            {saved ? <IconCheck size={18} /> : <IconDeviceFloppy size={18} />}
            {saved ? "Saved" : "Save design"}
          </button>
        </div>
        <p className="text-xs text-cream-50/40">
          Tip: download the cake card and attach it to your message so we can
          see your design.
        </p>
      </div>
    </div>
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
                  {s.config.weight} lb{" "}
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
    setStep,
  } = useBuilder();
  const unlock = useAchievements((s) => s.unlock);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [dropping, setDropping] = useState(false);
  const [maxReached, setMaxReached] = useState(step);
  const id = STEPS[step].id;
  const price = priceOf(c);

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
  }, [params]);

  useEffect(() => setMaxReached((m) => Math.max(m, step)), [step]);

  useEffect(() => {
    if (id === "review") {
      unlock("cake-architect");
      burst({ x: 0.3, y: 0.5 }, 1);
      sfx("ding");
    }
  }, [id, unlock]);

  const go = (n: number) => {
    const next = Math.max(0, Math.min(STEPS.length - 1, n));
    setStep(next);
    sfx("tick");
    haptic(10);
    if (window.innerWidth < 1024) {
      panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const preview = useMemo<CakeConfig>(
    () =>
      id === "sponge" || id === "filling" ? { ...c, frosting: "naked" } : c,
    [c, id],
  );
  const showCut = (id === "sponge" || id === "filling") && c.shape === "round";
  const needsPickup = id === "pickup" && (!c.date || !c.time);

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

  return (
    <div className="grid min-h-svh pt-20 lg:grid-cols-[1.35fr_1fr]">
      {/* Stage */}
      <div className="sticky top-20 z-10 h-[44svh] lg:h-[calc(100svh-5rem)]">
        <div
          ref={stage}
          className={cn(
            "relative size-full overflow-hidden bg-[radial-gradient(70%_70%_at_50%_55%,#4a2e1f_0%,#1A0F0A_75%)] transition-shadow",
            dropping && "shadow-[inset_0_0_0_3px_#D4A373]",
          )}
          onDragOver={(e) => {
            if (id !== "toppings") return;
            e.preventDefault();
            setDropping(true);
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={onDrop}
        >
          <CakeStage
            config={preview}
            interactive
            autoRotate={id === "review"}
            cut={showCut}
            preserve
            className="size-full"
          />
          <MessagePlaque text={c.message} />

          <div className="absolute left-4 top-4 rounded-2xl bg-cocoa-950/70 px-4 py-3 backdrop-blur-md sm:left-6 sm:top-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-cream-50/50">
              Estimate
            </p>
            <p
              className="font-display text-2xl text-caramel-300 sm:text-3xl"
              aria-live="polite"
            >
              <Ticker value={price.total} format={npr} />
            </p>
          </div>

          <div className="absolute right-4 top-4 flex gap-1 rounded-full bg-cocoa-950/70 p-1 backdrop-blur-md sm:right-6 sm:top-6">
            <button
              type="button"
              onClick={undo}
              disabled={!past.length}
              aria-label="Undo"
              className="grid size-9 place-items-center rounded-full hover:bg-cream-50/10 disabled:opacity-30"
            >
              <IconArrowBackUp size={18} />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!future.length}
              aria-label="Redo"
              className="grid size-9 place-items-center rounded-full hover:bg-cream-50/10 disabled:opacity-30"
            >
              <IconArrowForwardUp size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                randomize();
                unlock("feeling-lucky");
                const t = useBuilder.getState().config.tiers;
                if (t === 3) unlock("tower-builder");
                sfx("whisk");
                haptic([10, 30, 10]);
              }}
              aria-label="Surprise me"
              title="Surprise me"
              className="grid size-9 place-items-center rounded-full hover:bg-cream-50/10"
            >
              <IconDice5 size={18} />
            </button>
            <button
              type="button"
              onClick={reset}
              aria-label="Start over"
              title="Start over"
              className="grid size-9 place-items-center rounded-full hover:bg-cream-50/10"
            >
              <IconRefresh size={18} />
            </button>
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
          <p className="pointer-events-none absolute inset-x-0 bottom-4 hidden text-center text-xs text-cream-50/40 sm:block">
            Drag to spin your cake
          </p>
        </div>
      </div>

      {/* Panel */}
      <div
        ref={panel}
        className="scroll-mt-20 border-l border-cream-50/10 bg-cocoa-950 px-5 pb-16 pt-6 sm:px-8 lg:px-10"
      >
        <PipingProgress step={step} maxReached={maxReached} onJump={go} />
        <AnimatePresence mode="wait">
          <motion.div
            key={id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="mt-8"
          >
            <p className="eyebrow">
              Step {step + 1} of {STEPS.length}
            </p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl">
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
            {id === "pickup" && <PickupStep c={c} update={update} />}
            {id === "review" && <Review c={c} stage={stage} />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className="btn-ghost"
          >
            <IconArrowLeft size={18} /> Back
          </button>
          {id !== "review" && (
            <button
              type="button"
              onClick={() => go(step + 1)}
              disabled={needsPickup}
              className="btn-primary"
              title={needsPickup ? "Choose a date and time first" : undefined}
            >
              {STEPS[step + 1].id === "review"
                ? "See my cake"
                : `Next: ${STEPS[step + 1].label}`}
              <IconArrowRight size={18} />
            </button>
          )}
        </div>
        {needsPickup && (
          <p className="mt-3 text-right text-xs text-cream-50/50">
            Choose a date and time to continue.
          </p>
        )}

        <SavedCakes />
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
