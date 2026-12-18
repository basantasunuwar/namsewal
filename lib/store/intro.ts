import { create } from "zustand";

/**
 * Whether the opening (preloader) has finished, so the home hero can play
 * its entrance in view instead of behind the preloader. Not persisted: it
 * starts false on every full page load.
 */
export const useIntro = create<{ done: boolean; finish: () => void }>()(
  (set) => ({
    done: false,
    finish: () => set({ done: true }),
  }),
);
