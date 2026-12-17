export type AchievementId =
  | "warm-welcome"
  | "first-crack"
  | "master-mixer"
  | "cherry-picker"
  | "explorer"
  | "globetrotter"
  | "cake-architect"
  | "colour-artist"
  | "tower-builder"
  | "feeling-lucky"
  | "order-up"
  | "midnight-snacker"
  | "head-baker";

export type IconName =
  | "namaste"
  | "egg"
  | "bowl"
  | "cherry"
  | "compass"
  | "map"
  | "cake"
  | "palette"
  | "tower"
  | "dice"
  | "send"
  | "moon"
  | "trophy";

export type Achievement = {
  id: AchievementId;
  title: string;
  hint: string;
  icon: IconName;
  color: string;
  /** For progress rings: how many steps to unlock. */
  goal?: number;
};

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "warm-welcome",
    title: "Namsewal!",
    hint: "Join hands and greet us back on the home page.",
    icon: "namaste",
    color: "#F6C9A8",
  },
  {
    id: "first-crack",
    title: "First Crack",
    hint: "Start the bake: scroll into the ingredients.",
    icon: "egg",
    color: "#F3E0C7",
  },
  {
    id: "master-mixer",
    title: "Master Mixer",
    hint: "Follow the whole bake to the celebration.",
    icon: "bowl",
    color: "#D4A373",
  },
  {
    id: "cherry-picker",
    title: "Cherry Picker",
    hint: "Visit the Black Forest collection.",
    icon: "cherry",
    color: "#B3261E",
  },
  {
    id: "explorer",
    title: "Explorer",
    hint: "Explore 5 different cake categories.",
    icon: "compass",
    color: "#B5C99A",
    goal: 5,
  },
  {
    id: "globetrotter",
    title: "Globetrotter",
    hint: "Check out both of our branches.",
    icon: "map",
    color: "#BFD8F0",
    goal: 2,
  },
  {
    id: "cake-architect",
    title: "Cake Architect",
    hint: "Finish a cake in the Cake Studio.",
    icon: "cake",
    color: "#F2C4D0",
  },
  {
    id: "colour-artist",
    title: "Colour Artist",
    hint: "Try 3 different frosting colours.",
    icon: "palette",
    color: "#C8B6E2",
    goal: 3,
  },
  {
    id: "tower-builder",
    title: "Tower Builder",
    hint: "Build a 3-tier cake.",
    icon: "tower",
    color: "#E2BD94",
  },
  {
    id: "feeling-lucky",
    title: "Feeling Lucky",
    hint: "Let us surprise you with a random cake.",
    icon: "dice",
    color: "#F5D76E",
  },
  {
    id: "order-up",
    title: "Order Up",
    hint: "Send your cake order to the bakery.",
    icon: "send",
    color: "#7E9A5B",
  },
  {
    id: "midnight-snacker",
    title: "Midnight Snacker",
    hint: "Visit between 10 pm and 5 am (Nepal time).",
    icon: "moon",
    color: "#94684A",
  },
  {
    id: "head-baker",
    title: "Head Baker",
    hint: "Unlock every other badge.",
    icon: "trophy",
    color: "#D4A373",
  },
];

export const getAchievement = (id: AchievementId) =>
  ACHIEVEMENTS.find((a) => a.id === id)!;
