"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  IconArrowLeft,
  IconBrandMessenger,
  IconBrandWhatsapp,
  IconCheck,
  IconCopy,
  IconLoader2,
  IconPhoto,
  IconSend,
} from "@tabler/icons-react";
import { getBranch, type BranchId } from "@/data/branches";
import { canShareFiles } from "@/components/studio/exportCard";
import { burst, haptic, sfx } from "@/lib/fx";
import { messengerLink, whatsappLink } from "@/lib/order";
import { useAchievements } from "@/lib/store/achievements";
import { usePending } from "@/lib/store/pending";
import { cn } from "@/lib/utils";

type App = "whatsapp" | "messenger";
type Stage = "choose" | "finish" | "done";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const copyText = async (t: string) => {
  try {
    await navigator.clipboard.writeText(t);
    return true;
  } catch {
    return false;
  }
};

/** The branch's own formatted WhatsApp number, for the hint. */
const waNumber = (id: BranchId) => {
  const b = getBranch(id);
  return (
    b.phones.find((p) => p.replace(/\D/g, "") === b.whatsapp) ??
    (b.whatsapp ? `+${b.whatsapp}` : "")
  );
};

/**
 * "Place order" panel shared by the checkout and the Cake Studio. The order
 * is placed on the site; the last tap happens in WhatsApp or Messenger:
 * 1. choose the app  2. we open it with the order written → press send
 * 3. confirm here → success screen with the order reference.
 */
export default function SendOrder({
  message,
  branch,
  orderRef,
  picture,
  name,
  onSent,
  after,
}: {
  message: string;
  branch: BranchId;
  orderRef: string;
  /** Studio only: the cake picture to send with the order. */
  picture?: {
    /** Phone share sheet with the picture and `text`; false if unsupported. */
    share: (text: string) => Promise<boolean>;
    save: () => Promise<void>;
    /** Message variant that says the picture is attached. */
    messageWithPicture: string;
  };
  name?: string;
  onSent?: () => void;
  /** Buttons shown on the success screen. */
  after?: ReactNode;
}) {
  const unlock = useAchievements((s) => s.unlock);
  const city = getBranch(branch).city;
  const wa = whatsappLink(branch, message);
  const [app, setApp] = useState<App>(wa ? "whatsapp" : "messenger");
  const [stage, setStage] = useState<Stage>("choose");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shared, setShared] = useState(false);
  const [copied, setCopied] = useState(false);
  // False when the share sheet failed after an await, so the chat could not
  // be opened automatically (browsers block late pop-ups): show a button.
  const [opened, setOpened] = useState(true);
  // Phones get one share sheet with the picture + order together.
  const phoneShare = useMemo(
    () =>
      !!picture &&
      typeof window !== "undefined" &&
      canShareFiles() &&
      matchMedia("(pointer: coarse)").matches,
    [picture],
  );

  // Remember the order until it's confirmed as sent, so it can be placed
  // again if the visitor comes back without pressing send.
  useEffect(() => usePending.getState().mount(), []);
  const [returned, setReturned] = useState(false);
  useEffect(() => {
    if (stage !== "finish") return;
    let away = false;
    const onVis = () => {
      if (document.visibilityState === "hidden") away = true;
      else if (away) setReturned(true);
    };
    const onBlur = () => (away = true);
    const onFocus = () => away && setReturned(true);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [stage]);

  const openApp = async () => {
    haptic(12);
    sfx("tick");
    setReturned(false);
    usePending
      .getState()
      .save({ ref: orderRef, message, branch, app, at: Date.now() });
    if (app === "whatsapp" && wa) {
      // Always straight into the bakery's own chat (wa.me + its number) with
      // the order written, inside the tap so no pop-up blocker interferes.
      window.open(wa, "_blank", "noopener,noreferrer");
      setOpened(true);
    } else {
      // Open first (still inside the tap), then copy.
      const copying = copyText(message);
      window.open(messengerLink(), "_blank", "noopener,noreferrer");
      setOpened(true);
      setCopied(await copying);
    }
    setStage("finish");
  };

  // The cake picture, after the order is in the chat: phones share it
  // (pick the Namsewal chat), computers save it to drop into the chat.
  const savePicture = async () => {
    if (!picture) return;
    setBusy(true);
    try {
      if (phoneShare) {
        const ok = await picture
          .share(`My cake design for order ${orderRef}`)
          .catch(() => false);
        if (ok) return setShared(true);
      }
      await picture.save();
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  const sent = () => {
    usePending.getState().clear();
    setStage("done");
    unlock("order-up");
    burst({ x: 0.5, y: 0.6 }, 1.4);
    sfx("fanfare");
    haptic([10, 40, 10]);
    onSent?.();
  };

  const appName = app === "whatsapp" ? "WhatsApp" : "Messenger";
  const needPictureStep = !!picture && app === "whatsapp";

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {stage === "choose" && (
          <motion.div
            key="choose"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <p className="text-sm font-semibold">
              How should we receive your order?
            </p>
            <div
              role="radiogroup"
              aria-label="Send the order with"
              className="mt-3 grid gap-2.5"
            >
              {(
                [
                  {
                    id: "whatsapp",
                    Icon: IconBrandWhatsapp,
                    title: "WhatsApp",
                    tag: "Fastest reply",
                    text: picture
                      ? "Opens the Namsewal Bakery chat with your order written. Just press send."
                      : "Opens our chat with your order already written. Just press send.",
                    off: !wa,
                  },
                  {
                    id: "messenger",
                    Icon: IconBrandMessenger,
                    title: "Messenger",
                    tag: null,
                    text: "We copy your order. Paste it in our Messenger chat and send.",
                    off: false,
                  },
                ] as const
              ).map((o) => {
                const on = app === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={o.off}
                    onClick={() => setApp(o.id)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-2xl p-4 pr-10 text-left ring-1 transition",
                      on
                        ? "bg-caramel-400/10 ring-2 ring-caramel-400"
                        : "bg-cocoa-900/60 ring-cream-50/12 hover:ring-cream-50/30",
                      o.off && "cursor-not-allowed opacity-40",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl",
                        o.id === "whatsapp"
                          ? "bg-[#25D366]/15 text-[#4BE38A]"
                          : "bg-[#0084FF]/15 text-[#5AAEFF]",
                      )}
                    >
                      <o.Icon size={22} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold">{o.title}</span>
                        {o.tag && (
                          <span className="rounded-full bg-pistachio-300/15 px-2 py-0.5 text-[10px] font-semibold text-pistachio-300">
                            {o.tag}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-cream-50/55">
                        {o.off
                          ? `WhatsApp isn't set up for our ${city} branch yet.`
                          : o.text}
                      </span>
                    </span>
                    {on && (
                      <span className="absolute right-4 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded-full bg-caramel-400 text-cocoa-950">
                        <IconCheck size={12} stroke={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openApp}
              disabled={busy}
              className="btn-primary mt-4 w-full py-4 text-base"
            >
              {busy ? (
                <IconLoader2 size={20} className="animate-spin" />
              ) : (
                <IconSend size={20} />
              )}
              {busy
                ? "Preparing your cake picture…"
                : `Place order via ${appName}`}
            </button>
            <p className="mt-2 text-center text-[11px] text-cream-50/45">
              Sent to our {city} branch
              {app === "whatsapp" && wa ? ` (${waNumber(branch)})` : ""}. You
              confirm the final price with us in the chat.
            </p>
          </motion.div>
        )}

        {stage === "finish" && (
          <motion.div
            key="finish"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <AnimatePresence initial={false}>
              {returned && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mb-5 rounded-2xl bg-caramel-400/10 p-4 ring-1 ring-caramel-400/40">
                    <p className="font-semibold">
                      Welcome back! Did your order send?
                    </p>
                    <p className="mt-1 text-sm text-cream-50/60">
                      If you came back before pressing send, place it again.
                      Nothing is lost.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 [&>*]:min-w-44 [&>*]:flex-1">
                      <button
                        type="button"
                        onClick={openApp}
                        className="btn-primary py-3"
                      >
                        <IconSend size={17} /> Place order again
                      </button>
                      <button
                        type="button"
                        onClick={sent}
                        className="btn-ghost py-3"
                      >
                        <IconCheck size={17} /> Yes, it&apos;s sent
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="font-display text-2xl">
              Almost done: finish in {appName}
            </p>
            <p className="mt-1 text-sm text-cream-50/55">
              {!opened
                ? `Tap below to open our ${city} chat.`
                : app === "whatsapp"
                  ? `We opened the Namsewal Bakery ${city} chat with your order written. It only takes a tap.`
                  : "We opened our Messenger chat. It only takes a tap."}
            </p>

            {!opened && wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpened(true)}
                className="btn-primary mt-4 w-full py-3.5"
              >
                <IconBrandWhatsapp size={19} /> Open WhatsApp chat
              </a>
            )}
            <ol className="mt-5 space-y-3">
              <Check done={opened}>
                {app === "whatsapp"
                  ? "Your order is written in our WhatsApp chat"
                  : copied
                    ? "Your order is copied"
                    : "Copy your order (button below)"}
              </Check>
              {app === "messenger" && (
                <Check done={false}>
                  Paste it in the chat (long-press → Paste, or Ctrl/⌘ + V)
                </Check>
              )}
              <Check done={false} highlight>
                Press <strong className="text-cream-50">send</strong> in{" "}
                {appName}
              </Check>
              {needPictureStep && (
                <Check done={saved || shared}>
                  <span className="flex flex-wrap items-center gap-2">
                    Optional: send your cake picture too
                    <button
                      type="button"
                      onClick={savePicture}
                      disabled={busy}
                      className="flex items-center gap-1.5 rounded-full bg-cream-50/10 px-3 py-1 text-xs font-semibold hover:bg-cream-50/20"
                    >
                      {busy ? (
                        <IconLoader2 size={13} className="animate-spin" />
                      ) : saved ? (
                        <IconCheck size={13} />
                      ) : (
                        <IconPhoto size={13} />
                      )}
                      {shared
                        ? "Picture shared"
                        : saved
                          ? "Saved, drop it in the chat"
                          : phoneShare
                            ? "Share picture"
                            : "Save picture"}
                    </button>
                  </span>
                </Check>
              )}
            </ol>

            <button
              type="button"
              onClick={sent}
              className="btn-primary mt-6 w-full py-4 text-base"
            >
              <IconCheck size={20} /> I&apos;ve sent my order
            </button>
            <button
              type="button"
              onClick={openApp}
              className="btn-ghost mt-2.5 w-full py-3.5"
            >
              <IconSend size={17} /> Didn&apos;t send? Place order again
            </button>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
              <button
                type="button"
                onClick={async () => setCopied(await copyText(message))}
                className="flex items-center gap-1.5 text-cream-50/60 hover:text-cream-50"
              >
                {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                {copied ? "Copied" : "Copy order text"}
              </button>
              <button
                type="button"
                onClick={() => setStage("choose")}
                className="flex items-center gap-1.5 text-cream-50/60 hover:text-cream-50"
              >
                <IconArrowLeft size={14} /> Use another app
              </button>
            </div>
          </motion.div>
        )}

        {stage === "done" && (
          <motion.div
            key="done"
            role="status"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="py-4 text-center"
          >
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 16,
                delay: 0.1,
              }}
              className="mx-auto grid size-16 place-items-center rounded-full bg-pistachio-300 text-cocoa-950 shadow-[0_0_40px_rgba(181,201,154,0.45)]"
            >
              <IconCheck size={32} stroke={3} />
            </motion.span>
            <p className="mt-5 font-display text-3xl">
              Order placed{name?.trim() ? `, ${name.trim().split(" ")[0]}` : ""}
              !
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-cream-50/60">
              Our {city} team will reply in {appName} to confirm the final price
              and time. Keep your order reference handy.
            </p>
            <p className="mx-auto mt-4 w-fit rounded-full bg-cream-50/10 px-4 py-1.5 font-mono text-sm tracking-wider">
              {orderRef}
            </p>
            {after && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {after}
              </div>
            )}
            <button
              type="button"
              onClick={openApp}
              className="mx-auto mt-5 flex items-center gap-1.5 text-xs text-cream-50/50 hover:text-cream-50"
            >
              <IconSend size={13} /> Didn&apos;t go through? Send it again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Check({
  done,
  highlight,
  children,
}: {
  done: boolean;
  highlight?: boolean;
  children: ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm",
        highlight
          ? "bg-caramel-400/10 ring-1 ring-caramel-400/40"
          : "bg-cocoa-900/50",
      )}
    >
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
          done
            ? "bg-pistachio-300 text-cocoa-950"
            : highlight
              ? "bg-caramel-400 text-cocoa-950"
              : "bg-cream-50/10",
        )}
      >
        {done ? (
          <IconCheck size={12} stroke={3} />
        ) : highlight ? (
          <IconSend size={11} />
        ) : null}
      </span>
      <span className="min-w-0 text-cream-50/80">{children}</span>
    </li>
  );
}
