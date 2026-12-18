import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_BRANCH, type BranchId } from "@/data/branches";

type State = {
  sound: boolean;
  toggleSound: () => void;
  /** Background lo-fi music (lib/lofi.ts). On by default; starts on first tap. */
  music: boolean;
  toggleMusic: () => void;
  /** Which branch's prices the visitor is looking at. */
  branch: BranchId;
  setBranch: (b: BranchId) => void;
};

/** Sound is off by default; the visitor opts in. Prices default to the first branch. */
export const useUI = create<State>()(
  persist(
    (set) => ({
      sound: false,
      toggleSound: () => set((s) => ({ sound: !s.sound })),
      music: true,
      toggleMusic: () => set((s) => ({ music: !s.music })),
      branch: DEFAULT_BRANCH,
      setBranch: (branch) => set({ branch }),
    }),
    { name: "namsewal-ui" },
  ),
);
