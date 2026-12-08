import { storage } from "./utils";

export const PRODUCTS_KEY = "aurelia.products.v1";
export const LEGACY_KEY = "aurelia.catalogue.v1";
export const CATEGORIES = ["rings", "necklaces", "earrings", "bracelets", "sets"];
export const METALS = [
  "22K gold",
  "18K gold",
  "14K gold",
  "white gold",
  "rose gold",
  "pearl",
  "diamond",
];
export const MAX_IMAGE_BYTES = 800 * 1024;

export const CATEGORY_IMAGES = {
  rings: "/images/ring-teal.jpg",
  earrings: "/images/earrings-white-box.jpg",
  sets: "/images/jewelry-set-green.jpg",
  necklaces: "/images/necklace-pastel.jpg",
  bracelets: "/images/bracelet-white.jpg",
};

export const SEED_PRODUCTS = [
  {
    name: "Aurora Solitaire Ring",
    category: "rings",
    metal: "white gold",
    price: 148000,
    stock: 4,
    notes: "Certified diamond, bridal favourite",
    image: "/images/ring-teal.jpg",
    createdAt: Date.now(),
  },
  {
    name: "Perle Drop Earrings",
    category: "earrings",
    metal: "pearl",
    price: 38000,
    stock: 8,
    notes: "Freshwater pearls with gold posts",
    image: "/images/earrings-white-box.jpg",
    createdAt: Date.now(),
  },
  {
    name: "Blush Clover Set",
    category: "sets",
    metal: "18K gold",
    price: 124000,
    stock: 3,
    notes: "Necklace, earrings and ring set",
    image: "/images/jewelry-set-green.jpg",
    createdAt: Date.now(),
  },
];

function seedRecords() {
  return SEED_PRODUCTS.map((item) => ({ ...item, id: crypto.randomUUID() }));
}

function readRaw(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const seedByName = Object.fromEntries(
  SEED_PRODUCTS.map((item) => [item.name.toLowerCase(), item]),
);

export function withDefaults(list) {
  return list.map((item) => {
    const fallback = seedByName[String(item.name || "").toLowerCase()];
    return {
      ...item,
      stock: Number.isFinite(Number(item.stock))
        ? Number(item.stock)
        : fallback?.stock ?? 5,
      image:
        item.image ||
        fallback?.image ||
        CATEGORY_IMAGES[item.category] ||
        "",
    };
  });
}

/** Load products from localStorage, migrating legacy keys and seeding defaults. */
export function loadProducts() {
  const current = readRaw(PRODUCTS_KEY);
  if (current) return withDefaults(current);
  const legacy = readRaw(LEGACY_KEY);
  if (legacy) {
    const hydrated = withDefaults(legacy);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(hydrated));
    return hydrated;
  }
  const seeded = seedRecords();
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(seeded));
  return seeded;
}

/** Persist products; returns false when storage is full. */
export function saveProducts(records) {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}
