import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { storage } from "../lib/utils";

const CART_KEY = "aurelia.cart.v1";

const CartContext = createContext(null);

function loadCart() {
  const items = storage.get(CART_KEY, []);
  return Array.isArray(items) ? items : [];
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    storage.set(CART_KEY, items);
  }, [items]);

  // Sync across tabs / other contexts writing to the same key.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === CART_KEY) setItems(loadCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, qty: Math.min(item.qty + 1, 10) }
            : item,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const change = useCallback((id, delta) => {
    setItems((prev) => {
      const item = prev.find((entry) => entry.id === id);
      if (!item) return prev;
      const qty = Math.min(item.qty + delta, 10);
      if (qty <= 0) return prev.filter((entry) => entry.id !== id);
      return prev.map((entry) => (entry.id === id ? { ...entry, qty } : entry));
    });
  }, []);

  const remove = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.qty * item.price, 0),
    [items],
  );

  const value = {
    items,
    count,
    subtotal,
    drawerOpen,
    add,
    change,
    remove,
    clear,
    openDrawer,
    closeDrawer,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
