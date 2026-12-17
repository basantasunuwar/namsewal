import {
  IconBowlSpoon,
  IconCake,
  IconCompass,
  IconDice5,
  IconEgg,
  IconLock,
  IconMap2,
  IconMoonStars,
  IconPalette,
  IconSend,
  IconTrophy,
  IconBuildingCastle,
} from "@tabler/icons-react";
import type { Achievement, IconName } from "@/data/achievements";
import { cn } from "@/lib/utils";
import { JoinedHandsIcon } from "./JoinedHands";

const ICONS: Record<IconName, typeof IconEgg> = {
  namaste: JoinedHandsIcon as unknown as typeof IconEgg,
  egg: IconEgg,
  bowl: IconBowlSpoon,
  cherry: CherryIcon as unknown as typeof IconEgg,
  compass: IconCompass,
  map: IconMap2,
  cake: IconCake,
  palette: IconPalette,
  tower: IconBuildingCastle,
  dice: IconDice5,
  send: IconSend,
  moon: IconMoonStars,
  trophy: IconTrophy,
};

function CherryIcon({
  size = 24,
  stroke = 1.75,
}: {
  size?: number;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="7" cy="17" r="4" />
      <circle cx="17" cy="16" r="4" />
      <path d="M7 13c1-5 4-8 9-10M17 12c-1-4-1-7-1-9" />
      <path d="M16 3c2 0 4 1 5 3-2 1-4 0-5-3Z" />
    </svg>
  );
}

/** Illustrated badge medallion: scalloped edge, ribbon, icon. */
export default function Medal({
  a,
  unlocked,
  size = 88,
  className,
}: {
  a: Achievement;
  unlocked: boolean;
  size?: number;
  className?: string;
}) {
  const Icon = unlocked ? ICONS[a.icon] : IconLock;
  const scallops = 18;
  const r = 46;
  const path = Array.from({ length: scallops }, (_, i) => {
    const t0 = (i / scallops) * Math.PI * 2;
    const t1 = ((i + 0.5) / scallops) * Math.PI * 2;
    const t2 = ((i + 1) / scallops) * Math.PI * 2;
    const p = (t: number, rr: number) =>
      `${(50 + Math.cos(t) * rr).toFixed(2)} ${(50 + Math.sin(t) * rr).toFixed(2)}`;
    return `${i === 0 ? `M${p(t0, r)}` : ""} Q${p(t1, r + 5)} ${p(t2, r)}`;
  }).join(" ");

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <defs>
          <radialGradient id={`g-${a.id}`} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={unlocked ? "#FFF8F0" : "#5a4436"} />
            <stop offset="55%" stopColor={unlocked ? a.color : "#3A2418"} />
            <stop offset="100%" stopColor={unlocked ? "#603F26" : "#24150E"} />
          </radialGradient>
        </defs>
        <path
          d={path + " Z"}
          fill={`url(#g-${a.id})`}
          stroke={unlocked ? "#FFF8F0" : "#5a4436"}
          strokeOpacity={0.5}
        />
        <circle
          cx="50"
          cy="50"
          r="33"
          fill="none"
          stroke={unlocked ? "#1A0F0A" : "#5a4436"}
          strokeOpacity={0.35}
          strokeDasharray="2 3"
        />
      </svg>
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          unlocked ? "text-cocoa-950" : "text-cream-50/40",
        )}
      >
        <Icon size={size * 0.38} stroke={1.6} />
      </div>
    </div>
  );
}
