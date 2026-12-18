import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultConfig, surprise, type CakeConfig } from "@/data/builder";

export type SavedCake = { id: string; savedAt: number; config: CakeConfig };

type State = {
  config: CakeConfig;
  step: number;
  past: CakeConfig[];
  future: CakeConfig[];
  saved: SavedCake[];
  update: (patch: Partial<CakeConfig>) => void;
  undo: () => void;
  redo: () => void;
  randomize: () => void;
  load: (config: CakeConfig) => void;
  /** Start over at step 1 with a plain cake (undoable). */
  reset: () => void;
  /** Clean slate with no history, used when the Studio is opened again. */
  fresh: (branch?: CakeConfig["branch"]) => void;
  setStep: (step: number) => void;
  save: () => void;
  remove: (id: string) => void;
};

const HISTORY = 40;

export const useBuilder = create<State>()(
  persist(
    (set, get) => ({
      config: defaultConfig(),
      step: 0,
      past: [],
      future: [],
      saved: [],
      update: (patch) =>
        set((s) => ({
          past: [...s.past, s.config].slice(-HISTORY),
          future: [],
          config: { ...s.config, ...patch },
        })),
      undo: () =>
        set((s) => {
          const prev = s.past[s.past.length - 1];
          if (!prev) return s;
          return {
            past: s.past.slice(0, -1),
            future: [s.config, ...s.future],
            config: prev,
          };
        }),
      redo: () =>
        set((s) => {
          const [next, ...rest] = s.future;
          if (!next) return s;
          return { past: [...s.past, s.config], future: rest, config: next };
        }),
      randomize: () => get().update(surprise(get().config)),
      load: (config) => get().update(config),
      reset: () =>
        set((s) => ({
          past: [...s.past, s.config].slice(-HISTORY),
          future: [],
          config: { ...defaultConfig(), branch: s.config.branch },
          step: 0,
        })),
      fresh: (branch) =>
        set({
          config: { ...defaultConfig(), ...(branch ? { branch } : {}) },
          past: [],
          future: [],
          step: 0,
        }),
      setStep: (step) => set({ step }),
      save: () =>
        set((s) => ({
          saved: [
            {
              id: Date.now().toString(36),
              savedAt: Date.now(),
              config: s.config,
            },
            ...s.saved,
          ].slice(0, 12),
        })),
      remove: (id) =>
        set((s) => ({ saved: s.saved.filter((c) => c.id !== id) })),
    }),
    {
      name: "namsewal-cake-studio",
      partialize: ({ config, step, saved }) => ({ config, step, saved }),
    },
  ),
);
