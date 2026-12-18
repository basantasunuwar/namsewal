import { motion } from "framer-motion";
import { FILLINGS, SPONGES, type CakeConfig } from "@/data/builder";

type View = Pick<
  CakeConfig,
  "shape" | "tiers" | "weight" | "sponge" | "filling" | "frosting" | "toppings"
>;

const SPRINKLE = [
  "#F2C4D0",
  "#BFD8F0",
  "#F5D76E",
  "#B5C99A",
  "#FFF8F0",
  "#C8B6E2",
];

/** Layered SVG cake: the same choices as the 3D cake, for any device. */
export default function Cake2D({
  config,
  className,
}: {
  config: View;
  className?: string;
}) {
  const sponge =
    SPONGES.find((s) => s.id === config.sponge)?.color ?? "#EED7BC";
  const filling =
    FILLINGS.find((f) => f.id === config.filling)?.color ?? "#FFF8F0";
  const naked = config.frosting === "naked";
  const frost = naked ? "#FBF3E6" : config.frosting;
  const scale = { 0.5: 0.88, 1: 1, 2: 1.08, 3: 1.16, 4: 1.21, 5: 1.26 }[
    config.weight
  ];
  const tierH = 62;
  const baseW = 220 * scale;
  const tiers = Array.from({ length: config.tiers }, (_, i) => ({
    w: baseW * (1 - i * 0.26),
    y: 330 - (i + 1) * tierH,
  }));
  const top = tiers[tiers.length - 1];
  const rx = (w: number) => (config.shape === "square" ? 6 : w / 2);
  const ry = config.shape === "square" ? 0 : 16;
  const collar = config.toppings.some((t) => t.kind === "collar");

  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      role="img"
      aria-label="Preview of your cake"
    >
      <defs>
        <radialGradient id="c2d-glow" cx="50%" cy="85%" r="60%">
          <stop offset="0%" stopColor="#D4A373" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#D4A373" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c2d-shade" x1="0" x2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.25" />
          <stop offset="35%" stopColor="#000" stopOpacity="0" />
          <stop offset="80%" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#c2d-glow)" />
      <ellipse cx="200" cy="336" rx={baseW / 2 + 36} ry="18" fill="#E9DCC6" />
      <ellipse
        cx="200"
        cy="340"
        rx={baseW / 2 + 30}
        ry="12"
        fill="#000"
        opacity="0.2"
      />

      {tiers.map((t, i) => {
        const x = 200 - t.w / 2;
        const bands = naked
          ? [sponge, filling, sponge, filling, sponge]
          : [frost];
        const bandH = tierH / bands.length;
        return (
          <motion.g
            key={`${i}-${config.shape}`}
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 220,
              damping: 16,
              delay: i * 0.08,
            }}
          >
            {config.shape === "heart" ? (
              <path
                d={`M200 ${t.y + tierH} c-${t.w * 0.5} -${tierH * 0.2} -${t.w * 0.5} -${tierH} -${t.w * 0.25} -${tierH} c${t.w * 0.12} 0 ${t.w * 0.2} ${tierH * 0.15} ${t.w * 0.25} ${tierH * 0.3} c${t.w * 0.05} -${tierH * 0.15} ${t.w * 0.13} -${tierH * 0.3} ${t.w * 0.25} -${tierH * 0.3} c${t.w * 0.25} 0 ${t.w * 0.25} ${tierH * 0.8} -${t.w * 0.25} ${tierH}z`}
                fill={naked ? sponge : frost}
              />
            ) : (
              <>
                {bands.map((c, b) => (
                  <rect
                    key={b}
                    x={x}
                    y={t.y + b * bandH}
                    width={t.w}
                    height={bandH + 0.5}
                    fill={c}
                  />
                ))}
                <rect
                  x={x}
                  y={t.y}
                  width={t.w}
                  height={tierH}
                  fill="url(#c2d-shade)"
                />
                <ellipse
                  cx="200"
                  cy={t.y + tierH}
                  rx={rx(t.w)}
                  ry={ry}
                  fill={naked ? sponge : frost}
                />
                <rect
                  x={x}
                  y={t.y}
                  width={t.w}
                  height={tierH}
                  fill="url(#c2d-shade)"
                  opacity="0.6"
                />
                <ellipse
                  cx="200"
                  cy={t.y}
                  rx={rx(t.w)}
                  ry={ry}
                  fill={naked ? filling : frost}
                />
                <ellipse
                  cx="200"
                  cy={t.y}
                  rx={rx(t.w)}
                  ry={ry}
                  fill="#fff"
                  opacity="0.08"
                />
              </>
            )}
            {!naked &&
              Array.from({ length: 14 }, (_, k) => (
                <circle
                  key={k}
                  cx={x + 8 + (k * (t.w - 16)) / 13}
                  cy={t.y + tierH + 2}
                  r="5"
                  fill={frost}
                  stroke="#000"
                  strokeOpacity="0.08"
                />
              ))}
          </motion.g>
        );
      })}

      {collar &&
        Array.from({ length: 16 }, (_, k) => (
          <rect
            key={`c${k}`}
            x={200 - top.w / 2 - 4 + (k * (top.w + 8)) / 16}
            y={top.y - 14 - (k % 3) * 4}
            width={(top.w + 8) / 16 + 1}
            height={tierH + 16 + (k % 3) * 4}
            rx="2"
            fill={k % 2 ? "#24150E" : "#3A2418"}
          />
        ))}

      {config.toppings
        .filter((t) => t.kind !== "collar")
        .map((t, i) => {
          const cx = 200 + t.x * top.w * 0.4;
          const cy = top.y - 4 + t.z * 10;
          const common = {
            initial: { y: -120, opacity: 0 },
            animate: { y: 0, opacity: 1 },
            transition: {
              type: "spring" as const,
              stiffness: 300,
              damping: 14,
              delay: (i % 12) * 0.02,
            },
          };
          switch (t.kind) {
            case "cherries":
              return (
                <motion.g key={t.id} {...common}>
                  <path
                    d={`M${cx} ${cy - 6} q4 -12 10 -16`}
                    stroke="#4B5A2A"
                    strokeWidth="1.5"
                    fill="none"
                  />
                  <circle cx={cx} cy={cy} r="7" fill="#8E1B15" />
                  <circle
                    cx={cx - 2}
                    cy={cy - 2}
                    r="2"
                    fill="#fff"
                    opacity="0.5"
                  />
                </motion.g>
              );
            case "candles":
              return (
                <motion.g key={t.id} {...common}>
                  <rect
                    x={cx - 2.5}
                    y={cy - 30}
                    width="5"
                    height="30"
                    rx="2"
                    fill="#BFD8F0"
                  />
                  <ellipse
                    cx={cx}
                    cy={cy - 35}
                    rx="3"
                    ry="5"
                    fill="#FFB347"
                    className="animate-flicker"
                  />
                </motion.g>
              );
            case "macarons":
              return (
                <motion.g key={t.id} {...common}>
                  <ellipse cx={cx} cy={cy - 6} rx="10" ry="5" fill="#F2C4D0" />
                  <rect
                    x={cx - 9}
                    y={cy - 6}
                    width="18"
                    height="3"
                    fill="#FFF8F0"
                  />
                  <ellipse cx={cx} cy={cy - 1} rx="10" ry="5" fill="#F2C4D0" />
                </motion.g>
              );
            case "fruits":
              return (
                <motion.circle
                  key={t.id}
                  {...common}
                  cx={cx}
                  cy={cy - 3}
                  r="6"
                  fill={i % 2 ? "#7CB342" : "#C8102E"}
                />
              );
            case "shavings":
              return (
                <motion.rect
                  key={t.id}
                  {...common}
                  x={cx - 6}
                  y={cy - 2}
                  width="12"
                  height="3"
                  rx="1"
                  fill="#24150E"
                  transform={`rotate(${(t.rot * 57) % 180} ${cx} ${cy})`}
                />
              );
            case "sprinkles":
              return (
                <motion.rect
                  key={t.id}
                  {...common}
                  x={cx - 3}
                  y={cy - 1}
                  width="6"
                  height="2"
                  rx="1"
                  fill={SPRINKLE[i % SPRINKLE.length]}
                  transform={`rotate(${(t.rot * 57) % 180} ${cx} ${cy})`}
                />
              );
            default:
              return null;
          }
        })}
    </svg>
  );
}
