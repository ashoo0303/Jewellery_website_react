import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Observes every `.reveal` element on the page (re-run on route change)
 * and adds `.is-visible` when it enters the viewport.
 */
export function RevealObserver() {
  const location = useLocation();

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll(".reveal:not(.is-visible)"),
    );
    if (!targets.length) return;
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname, location.key]);

  return null;
}

/**
 * Animates every `[data-count]` element once it enters the viewport.
 */
export function CounterObserver() {
  const location = useLocation();

  useEffect(() => {
    const counters = Array.from(
      document.querySelectorAll("[data-count]:not([data-counted])"),
    );
    if (!counters.length) return;

    const render = (el, val) => {
      el.textContent = `${Math.round(val).toLocaleString("en-US")}${
        el.dataset.suffix || ""
      }`;
    };

    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      counters.forEach((el) => {
        el.setAttribute("data-counted", "1");
        render(el, Number(el.dataset.count));
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          const el = entry.target;
          el.setAttribute("data-counted", "1");
          const target = Number(el.dataset.count);
          const duration = 1400;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            render(el, target * (1 - Math.pow(1 - progress, 3)));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.6 },
    );
    counters.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname, location.key]);

  return null;
}
