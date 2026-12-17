import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BranchId } from "@/data/branches";

type State = {
  sound: boolean;
  toggleSound: () => void;
  /** Which branch's prices the visitor is looking at. */
  branch: BranchId;
  setBranch: (b: BranchId) => void;
};

/** Sound is off by default; the visitor opts in. Prices default to Itahari. */
export const useUI = create<State>()(
  persist(
    (set) => ({
      sound: false,
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      branch: "itahari",
      setBranch: (branch) => set({ branch }),
    }),
    { name: "namsewal-ui" },
  ),
);
