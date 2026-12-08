import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  writeBatch,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import {
  SEED_PRODUCTS,
  loadProducts,
  saveProducts,
  withDefaults,
} from "../lib/products";
import { useToast } from "./ToastContext";

const ProductsContext = createContext(null);
const productsCol = collection(db, "products");

// Deterministic ids keep first-run seeding idempotent.
const SEED_RECORDS = SEED_PRODUCTS.map((item, index) => ({
  ...item,
  id: `seed-${index + 1}`,
  createdAt: Date.now(),
}));

const byCreatedDesc = (a, b) =>
  (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);

/** Replace the whole `products` collection to match `next`. */
async function syncAll(next) {
  const snap = await getDocs(productsCol);
  const nextIds = new Set(next.map((item) => String(item.id)));
  const batch = writeBatch(db);
  snap.docs.forEach((d) => {
    if (!nextIds.has(d.id)) batch.delete(d.ref);
  });
  next.forEach((item) => {
    batch.set(doc(productsCol, String(item.id)), { ...item });
  });
  await batch.commit();
}

export function ProductsProvider({ children }) {
  const { notify } = useToast();
  // Instant paint from the localStorage cache; Firestore snapshot replaces it.
  const [records, setRecords] = useState(loadProducts);
  const [syncState, setSyncState] = useState("connecting"); // connecting | synced | offline
  const queueRef = useRef(Promise.resolve());
  const seededRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      productsCol,
      (snap) => {
        setSyncState("synced");
        if (snap.empty) {
          if (seededRef.current) {
            setRecords([]);
            return;
          }
          seededRef.current = true;
          // First run: push the starter catalogue into Firestore.
          queueRef.current = queueRef.current
            .then(() => syncAll(SEED_RECORDS))
            .then(() => setRecords([...SEED_RECORDS].sort(byCreatedDesc)))
            .catch((err) => {
              console.error("Seed sync failed", err);
              setRecords([...SEED_RECORDS].sort(byCreatedDesc));
            });
          return;
        }
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setRecords(withDefaults(docs).sort(byCreatedDesc));
      },
      (err) => {
        console.error("Firestore products listener failed", err);
        setSyncState("offline");
        notify(
          "Live catalogue unavailable — showing locally cached products.",
        );
      },
    );
    return unsubscribe;
  }, [notify]);

  const persist = useCallback(
    (next) => {
      setRecords(next);
      saveProducts(next); // best-effort offline cache
      queueRef.current = queueRef.current
        .then(() => syncAll(next))
        .catch((err) => {
          console.error("Firestore sync failed", err);
          notify(
            "Saved locally — cloud sync failed. The document may be too large or Firestore rules may be blocking writes.",
          );
        });
      return true;
    },
    [notify],
  );

  const upsert = useCallback(
    (payload) => {
      const editingId = payload.id || null;
      if (editingId) {
        const next = records.map((item) =>
          item.id === editingId
            ? { ...item, ...payload, updatedAt: Date.now() }
            : item,
        );
        return persist(next);
      }
      const next = [
        { ...payload, id: crypto.randomUUID(), createdAt: Date.now() },
        ...records,
      ];
      return persist(next);
    },
    [records, persist],
  );

  const remove = useCallback(
    (id) => {
      persist(records.filter((item) => item.id !== id));
    },
    [records, persist],
  );

  const clearAll = useCallback(() => persist([]), [persist]);

  const resetSeed = useCallback(() => {
    persist([...SEED_RECORDS].sort(byCreatedDesc));
  }, [persist]);

  const value = useMemo(
    () => ({
      records,
      upsert,
      remove,
      clearAll,
      resetSeed,
      persist,
      syncState,
    }),
    [records, upsert, remove, clearAll, resetSeed, persist, syncState],
  );

  return (
    <ProductsContext.Provider value={value}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used inside ProductsProvider");
  return ctx;
}
