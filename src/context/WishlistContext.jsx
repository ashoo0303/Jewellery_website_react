import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { storage } from "../lib/utils";
import { useToast } from "./ToastContext";

const WISHLIST_KEY = "aurelia.wishlist.v1";

const WishlistContext = createContext(null);

function loadWishlist() {
  const ids = storage.get(WISHLIST_KEY, []);
  return Array.isArray(ids) ? ids : [];
}

export function WishlistProvider({ children }) {
  const { notify } = useToast();
  const [ids, setIds] = useState(loadWishlist);

  useEffect(() => {
    storage.set(WISHLIST_KEY, ids);
  }, [ids]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === WISHLIST_KEY) setIds(loadWishlist());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback(
    (id, name) => {
      let added = false;
      setIds((prev) => {
        added = !prev.includes(id);
        return added ? [...prev, id] : prev.filter((entry) => entry !== id);
      });
      notify(
        added ? "Saved to your wishlist" : "Removed from your wishlist",
      );
      return added;
    },
    [notify],
  );

  const has = useCallback((id) => ids.includes(id), [ids]);

  const value = useMemo(() => ({ ids, has, toggle }), [ids, has, toggle]);

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
