import { create } from "zustand";
import { persist } from "zustand/middleware";

type State = {
  sound: boolean;
  toggleSound: () => void;
};

/** Sound is off by default; the visitor opts in. */
export const useUI = create<State>()(
  persist(
    (set) => ({
      sound: false,
      toggleSound: () => set((s) => ({ sound: !s.sound })),
    }),
    { name: "namsewal-ui" },
  ),
);
