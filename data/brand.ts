/**
 * The idea behind the name. "Namsewal" is a greeting in the owner's mother
 * tongue, made with two hands joined palm to palm and offered to the other
 * person: more than "hi", it is respect and welcome together. The site's motif
 * is therefore two hands coming together (components/ui/JoinedHands.tsx).
 *
 * TODO(owner): if you want the language/community named on the site, or a
 * literal translation shown, fill these in. Left undefined they are not shown.
 */
export const GREETING = {
  word: "Namsewal",
  meaning: "a greeting in our mother tongue, offered with both hands joined",
  language: undefined as string | undefined,
  translation: undefined as string | undefined,
};

/**
 * Milestones, as given by the owner on 2026-12-17. Shown as "12+", "10K+",
 * "20K+". Update here when they grow; do not derive a founding year from them.
 */
export const MILESTONES = {
  years: 12,
  happyCustomers: 10_000,
  onlineCustomers: 20_000,
};

/** 12 → "12+", 10000 → "10K+". */
export const plus = (n: number) =>
  n >= 1000 ? `${Math.floor(n / 1000)}K+` : `${n}+`;
