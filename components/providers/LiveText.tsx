"use client";

import { useEffect } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const DURATION = 750;

/**
 * Brings every `.eyebrow` label to life: when one scrolls into view its
 * letters "decode" from random glyphs into the real text, left to right.
 * Only the existing text nodes' values are touched (React keeps owning
 * them); if React changes a node mid-effect the effect stops for it.
 */
function decode(el: HTMLElement) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; final: string; last: string }[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.nodeValue?.trim())
      nodes.push({ node, final: node.nodeValue, last: node.nodeValue });
  }
  const total = nodes.reduce((n, t) => n + t.final.length, 0);
  if (!total) return;
  const start = performance.now();
  let lastTick = 0;
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / DURATION);
    if (now - lastTick > 40 || p === 1) {
      lastTick = now;
      let offset = 0;
      for (const t of nodes) {
        if (t.node.nodeValue !== t.last) {
          offset += t.final.length;
          continue; // React updated it: leave it alone
        }
        let out = "";
        for (let i = 0; i < t.final.length; i++) {
          const ch = t.final[i];
          const resolved = p >= (offset + i + 1) / total;
          out +=
            resolved || /[\s·.,:&'’-]/.test(ch)
              ? ch
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        offset += t.final.length;
        t.node.nodeValue = out;
        t.last = out;
      }
    }
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export default function LiveText() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          decode(e.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll(".eyebrow").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    scan();
    let t = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(scan, 150);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  return null;
}
