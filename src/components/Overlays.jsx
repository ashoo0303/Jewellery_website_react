import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { useToast } from "../context/ToastContext";

export function ToastRegion() {
  const { toasts, dismiss } = useToast();
  return (
    <div
      id="toast-region"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
      role="status"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDone={() => dismiss(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDone }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    const timer = window.setTimeout(() => {
      setVisible(false);
      window.setTimeout(onDone, 350);
    }, 2800);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <div
      className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm text-white shadow-soft transition duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <Icon name="check" className="size-4 shrink-0 text-gold-300" />
      <span>{toast.message}</span>
    </div>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const update = () => setShow(window.scrollY > 600);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <button
      type="button"
      id="back-to-top"
      ref={ref}
      className={`fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-full bg-ink-900 text-white shadow-soft transition hover:bg-gold-600 ${
        show ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }
    >
      <Icon name="arrow-up" className="size-5" />
    </button>
  );
}
