"use client";

import { useEffect } from "react";

/**
 * Fades up every element marked with `data-reveal` as it scrolls into view.
 *
 * Uses the Web Animations API instead of toggling a class: page content can hydrate after this
 * effect runs, and changing `className` on not-yet-hydrated elements causes hydration mismatches.
 */
export default function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("js-reveal");
    const revealed = new WeakSet<Element>();

    const reveal = (el: Element) => {
      revealed.add(el);
      const delay = parseFloat(getComputedStyle(el).getPropertyValue("--reveal-delay")) || 0;
      el.animate(
        [
          { opacity: 0, transform: "translateY(28px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 700, delay, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "both" },
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            reveal(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const observe = () =>
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        if (!revealed.has(el)) io.observe(el);
      });
    observe();

    // Pick up elements added later (page navigations, gallery filter changes)
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      root.classList.remove("js-reveal");
    };
  }, []);

  return null;
}
