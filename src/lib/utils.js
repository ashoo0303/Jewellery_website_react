export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const FORMSPREE_NEWSLETTER = "https://formspree.io/f/xyezrlrq";
export const FORMSPREE_CONTACT = "https://formspree.io/f/xyezrlrq";

export const formatPrice = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-US")}`;

export const storage = {
  get(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
};

/** Resolve a stored image path to a public URL in this app. */
export function resolveImage(src) {
  if (!src) return "";
  // Handle Firebase Storage URLs, data URLs, blob URLs, and local paths
  if (/^(data:|https?:|blob:)/i.test(src) || src.startsWith("../") || src.startsWith("/")) {
    return src;
  }
  // Legacy paths like "assets/images/foo.jpg" now live in /public/images
  return src.replace(/^assets\/images\//, "/images/");
}
