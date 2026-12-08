import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icons";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice, resolveImage } from "../lib/utils";

export default function CartDrawer() {
  const { items, subtotal, count, drawerOpen, closeDrawer, change, remove, clear } =
    useCart();
  const { notify } = useToast();
  const drawerRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    drawer.inert = !drawerOpen;
    if (drawerOpen) {
      lastFocus.current = document.activeElement;
      drawer.focus();
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus();
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  return (
    <>
      <div
        id="cart-overlay"
        className={`fixed inset-0 z-[60] bg-ink-950/60 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
        onClick={closeDrawer}
      />

      <aside
        id="cart-drawer"
        ref={drawerRef}
        className={`fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Shopping bag"
        aria-hidden={!drawerOpen}
        tabIndex={-1}
      >
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-5">
          <h2 className="font-serif text-2xl text-ink-900">Your bag</h2>
          <button
            type="button"
            id="cart-close"
            className="grid size-10 place-items-center rounded-full text-ink-600 transition hover:bg-ink-100"
            aria-label="Close shopping bag"
            onClick={closeDrawer}
          >
            <Icon name="x" className="size-5" />
          </button>
        </div>

        <div
          id="cart-empty"
          className={`flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center ${
            count === 0 ? "" : "hidden"
          }`}
        >
          <span className="grid size-16 place-items-center rounded-full bg-gold-50 text-gold-600">
            <Icon name="bag" className="size-8" />
          </span>
          <p className="font-serif text-xl text-ink-900">Your bag is empty</p>
          <p className="text-sm text-ink-500">
            Discover handcrafted pieces and add your favourites here.
          </p>
          <Link to="/shop" className="btn btn-dark" onClick={closeDrawer}>
            Browse the shop
          </Link>
        </div>

        <ul
          id="cart-items"
          className={`flex-1 space-y-4 overflow-y-auto px-6 py-5 ${
            items.length === 0 ? "hidden" : ""
          }`}
        >
          {items.map((item) => (
            <li
              key={item.id}
              className="flex gap-4 rounded-2xl border border-ink-100 bg-white p-3"
            >
              <img
                src={resolveImage(item.img)}
                alt=""
                className="size-20 shrink-0 rounded-xl object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif text-base leading-snug text-ink-900">
                    {item.name}
                  </p>
                  <button
                    type="button"
                    className="text-ink-400 transition hover:text-red-600"
                    aria-label={`Remove ${item.name} from bag`}
                    onClick={() => {
                      remove(item.id);
                      notify(`${item.name} removed from your bag`);
                    }}
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-ink-200 text-sm">
                    <button
                      type="button"
                      className="grid size-8 place-items-center text-ink-700 hover:text-gold-700"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => change(item.id, -1)}
                    >
                      −
                    </button>
                    <span className="min-w-6 text-center font-medium">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      className="grid size-8 place-items-center text-ink-700 hover:text-gold-700"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => change(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-ink-900">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div
          id="cart-footer"
          className={`border-t border-ink-100 bg-white px-6 py-5 ${
            items.length === 0 ? "hidden" : ""
          }`}
        >
          <div className="flex items-center justify-between text-sm text-ink-600">
            <span>Subtotal</span>
            <strong id="cart-total" className="text-lg font-semibold text-ink-900">
              {formatPrice(subtotal)}
            </strong>
          </div>
          <p className="mt-1 text-xs text-ink-500">
            Insured delivery is free above Rs. 50,000. Orders are confirmed with
            our concierge.
          </p>
          <Link
            to="/contact?order=1"
            className="btn btn-gold mt-4 w-full"
            onClick={closeDrawer}
          >
            Request this order{" "}
            <Icon name="arrow-right" className="size-4" />
          </Link>
          <button
            type="button"
            id="cart-clear"
            className="mt-2 w-full text-center text-xs font-medium text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline"
            onClick={() => {
              clear();
              notify("Your bag has been cleared");
            }}
          >
            Clear bag
          </button>
        </div>
      </aside>
    </>
  );
}
