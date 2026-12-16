import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ACHIEVEMENTS, type AchievementId } from "@/data/achievements";

type State = {
  unlocked: Partial<Record<AchievementId, number>>;
  categories: string[];
  branches: string[];
  colours: string[];
  /** Transient queue of toasts (not persisted). */
  queue: AchievementId[];
  unlock: (id: AchievementId) => void;
  visitCategory: (slug: string) => void;
  seeBranch: (id: string) => void;
  addColour: (hex: string) => void;
  dismiss: () => void;
  reset: () => void;
};

const OTHERS = ACHIEVEMENTS.filter((a) => a.id !== "head-baker").map(
  (a) => a.id,
);

export const useAchievements = create<State>()(
  persist(
    (set, get) => ({
      unlocked: {},
      categories: [],
      branches: [],
      colours: [],
      queue: [],
      unlock: (id) => {
        if (get().unlocked[id]) return;
        set((s) => ({
          unlocked: { ...s.unlocked, [id]: Date.now() },
          queue: [...s.queue, id],
        }));
        const u = get().unlocked;
        if (!u["head-baker"] && OTHERS.every((o) => u[o]))
          get().unlock("head-baker");
      },
      visitCategory: (slug) => {
        const categories = get().categories.includes(slug)
          ? get().categories
          : [...get().categories, slug];
        set({ categories });
        if (slug === "black-forest") get().unlock("cherry-picker");
        if (categories.length >= 5) get().unlock("explorer");
      },
      seeBranch: (id) => {
        const branches = get().branches.includes(id)
          ? get().branches
          : [...get().branches, id];
        set({ branches });
        if (branches.length >= 2) get().unlock("globetrotter");
      },
      addColour: (hex) => {
        if (hex === "naked") return;
        const colours = get().colours.includes(hex)
          ? get().colours
          : [...get().colours, hex];
        set({ colours });
        if (colours.length >= 3) get().unlock("colour-artist");
      },
      dismiss: () => set((s) => ({ queue: s.queue.slice(1) })),
      reset: () =>
        set({
          unlocked: {},
          categories: [],
          branches: [],
          colours: [],
          queue: [],
        }),
    }),
    {
      name: "namsewal-achievements",
      partialize: ({ unlocked, categories, branches, colours }) => ({
        unlocked,
        categories,
        branches,
        colours,
      }),
    },
  ),
);
