import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon } from "../components/Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { useProducts } from "../context/ProductsContext";
import { CATEGORIES, METALS } from "../lib/products";
import { formatPrice, resolveImage } from "../lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name A–Z" },
];

function adminToShopItem(item) {
  const image = resolveImage(item.image || item.imageUrl);
  return {
    id: String(item.id),
    title: item.name || "Store product",
    image,
    pricePkr: Number(item.price) || 0,
    category: item.category || "Jewellery",
    metal: item.metal || "",
    vendor: "Aurelia",
    description: String(
      item.notes || item.description || `${item.metal || "Jewellery"} · from our store inventory`,
    ),
    available: item.stock != null ? Number(item.stock) > 0 : true,
    stock: Number(item.stock) || 0,
    fromAdmin: true,
    createdAt: Number(item.createdAt) || 0,
  };
}

function ShopCard({ product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { notify } = useToast();
  const wished = has(product.id);
  const description =
    product.description.slice(0, 130) +
    (product.description.length > 130 ? "…" : "");

  return (
    <article className="card group overflow-hidden transition hover:-translate-y-1">
      <figure className="relative aspect-[4/5] overflow-hidden bg-sand">
        {product.image ? (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center p-6 text-ink-400">
            No image
          </div>
        )}
        {product.available ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-700">
            {product.category || "Jewellery"}
          </span>
        ) : (
          <span className="absolute left-3 top-3 rounded-full bg-ink-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            Sold out
          </span>
        )}
        <button
          type="button"
          className={`wishlist-btn absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 shadow-sm transition hover:text-red-500 ${
            wished ? "text-red-500" : "text-ink-700"
          }`}
          aria-pressed={wished}
          aria-label={`${wished ? "Remove" : "Add"} ${product.title} ${
            wished ? "from" : "to"
          } wishlist`}
          onClick={() => toggle(product.id, product.title)}
        >
          <Icon name={wished ? "heart-solid" : "heart"} className="size-5" />
        </button>
      </figure>

      <div className="p-5">
        <p className="text-xs uppercase tracking-widest text-ink-400">
          {product.vendor}
          {product.metal ? ` · ${product.metal}` : ""}
        </p>
        <h3 className="mt-2 font-serif text-lg leading-snug text-ink-900">
          {product.title}
        </h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-600">
          {description}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-semibold text-ink-900">
            {formatPrice(product.pricePkr)}
          </p>
          <button
            type="button"
            className="btn btn-dark !px-4 !py-2 !text-xs"
            disabled={!product.available}
            onClick={() => {
              add({
                id: product.id,
                name: product.title,
                price: product.pricePkr,
                img: product.image,
              });
              notify(`${product.title} added to your bag`);
            }}
          >
            {product.available ? "Add to bag" : "Unavailable"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Shop() {
  const { records } = useProducts();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [metal, setMetal] = useState("all");
  const [sort, setSort] = useState("newest");

  // Honour ?category=… links (e.g. footer "Rings").
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && ["all", ...CATEGORIES].includes(cat)) setCategory(cat);
  }, [searchParams]);

  const merged = useMemo(
    () => records.map(adminToShopItem),
    [records],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = merged.filter((item) => {
      const matchesCategory =
        category === "all" ||
        String(item.category || "").toLowerCase() === category;
      const matchesMetal =
        metal === "all" || String(item.metal || "") === metal;
      if (!matchesCategory || !matchesMetal) return false;
      if (!q) return true;
      return [
        item.title,
        item.category,
        item.metal,
        item.description,
        String(item.pricePkr),
      ].some((field) =>
        String(field || "")
          .toLowerCase()
          .includes(q),
      );
    });

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.pricePkr - b.pricePkr);
    else if (sort === "price-desc")
      sorted.sort((a, b) => b.pricePkr - a.pricePkr);
    else if (sort === "name")
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    else sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return sorted;
  }, [merged, query, category, metal, sort]);

  const inStockCount = filtered.filter((item) => item.available).length;
  const showEmpty = filtered.length === 0;

  const countText =
    merged.length === 0
      ? "No products yet — open Admin to add pieces."
      : `${filtered.length} of ${merged.length} piece${
          merged.length === 1 ? "" : "s"
        } · ${inStockCount} in stock`;

  return (
    <main id="main">
      <section className="relative overflow-hidden bg-ink-950" aria-labelledby="catalogue-title">
        <div
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-16 text-center sm:py-20 lg:py-24">
          <nav aria-label="Breadcrumb" className="flex justify-center">
            <ol className="flex items-center gap-2 text-sm text-ink-400">
              <li>
                <Link to="/" className="transition hover:text-gold-300">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <Icon name="chevron-right" className="size-3.5" />
              </li>
              <li className="text-gold-300" aria-current="page">
                Shop
              </li>
            </ol>
          </nav>
          <h1
            id="catalogue-title"
            className="mx-auto mt-8 max-w-3xl text-4xl leading-tight !text-white sm:text-5xl lg:text-6xl"
          >
            Shop jewellery
          </h1>
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
              <Icon name="bag" className="size-4 text-gold-400" /> Add to bag
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
              <Icon name="truck" className="size-4 text-gold-400" /> Insured
              delivery
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2">
              <Icon name="shield" className="size-4 text-gold-400" /> Hallmarked
              gold
            </span>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="shop-heading" id="trending">
        <div className="container-x">
          <div className="reveal">
            <p className="eyebrow">Shop collection</p>
            <h2 id="shop-heading" className="section-title mt-3">
              Jewellery for sale
            </h2>
          </div>

          <div className="reveal mt-8 flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex-1">
              <label htmlFor="shop-search" className="field-label">
                Search products
              </label>
              <input
                id="shop-search"
                type="search"
                className="field"
                placeholder="Search by name, category, metal…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-44">
              <label htmlFor="shop-category-filter" className="field-label">
                Category
              </label>
              <select
                id="shop-category-filter"
                className="field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full sm:w-40">
              <label htmlFor="shop-metal-filter" className="field-label">
                Metal
              </label>
              <select
                id="shop-metal-filter"
                className="field"
                value={metal}
                onChange={(e) => setMetal(e.target.value)}
              >
                <option value="all">All metals</option>
                {METALS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full sm:w-48">
              <label htmlFor="shop-sort" className="field-label">
                Sort by
              </label>
              <select
                id="shop-sort"
                className="field"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
            <p id="shop-count">{countText}</p>
          </div>

          <p
            id="api-empty"
            className={`mt-12 rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-10 text-center text-ink-500 ${
              showEmpty ? "" : "hidden"
            }`}
          >
            {merged.length === 0
              ? "No pieces are available right now. Please try refreshing the collection."
              : "No pieces match your filters. Try a different search or category."}
          </p>

          <div
            id="api-grid"
            className={`mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${
              filtered.length === 0 ? "hidden" : ""
            }`}
          >
            {filtered.map((product) => (
              <ShopCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
