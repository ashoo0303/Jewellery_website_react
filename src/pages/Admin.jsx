import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";
import { useProducts } from "../context/ProductsContext";
import { useToast } from "../context/ToastContext";

const CATEGORIES = ["rings", "necklaces", "earrings", "bracelets", "sets"];
const METALS = [
  "22K gold",
  "18K gold",
  "14K gold",
  "white gold",
  "rose gold",
  "pearl",
  "diamond",
];
const MAX_IMAGE_BYTES = 800 * 1024;

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString("en-US")}`;

function resolveImage(src) {
  if (!src) return "";
  if (/^(data:|https?:|blob:)/i.test(src) || src.startsWith("../") || src.startsWith("/")) {
    return src;
  }
  return src.replace(/^assets\/images\//, "/images/");
}

const EMPTY_FORM = {
  name: "",
  category: "",
  metal: "",
  price: "",
  stock: "5",
  notes: "",
};

// Firestore documents are capped at 1 MiB; base64 inflates ~33%, so keep the
// stored data URL well under that. Inputs larger than this are rejected early.
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_STORED_CHARS = 900_000;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image."));
    img.src = src;
  });
}

/**
 * Returns a storable image URL. Small files keep their original encoding;
 * larger ones are downscaled to JPEG so the Firestore document stays < 1 MiB.
 */
async function toStorableImage(file) {
  const original = await readFileAsDataUrl(file);
  const base64Len = original.length - original.indexOf(",") - 1;
  const byteLen = Math.floor(base64Len * 0.75);
  if (byteLen <= MAX_IMAGE_BYTES) return original;

  const img = await loadImage(original);
  const maxDim = 1400;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

  for (const quality of [0.85, 0.75, 0.65, 0.5]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= MAX_STORED_CHARS) return url;
  }
  return canvas.toDataURL("image/jpeg", 0.4);
}

export default function Admin() {
  const { records, upsert, remove, syncState } = useProducts();
  const { notify } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [pendingImage, setPendingImage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  const set = (name) => (e) =>
    setForm((prev) => ({ ...prev, [name]: e.target.value }));

  const editing = editingId
    ? records.find((item) => item.id === editingId)
    : null;
  const formTitle = editingId ? "Update product" : "Add product";
  const submitLabel = editingId ? "Save changes" : "Add product";

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter)
        return false;
      if (!query) return true;
      return [item.name, item.category, item.metal, item.notes, String(item.price)]
        .some((field) =>
          String(field || "")
            .toLowerCase()
            .includes(query),
        );
    });
  }, [records, search, categoryFilter]);

  const inventoryValue = records.reduce(
    (sum, item) => sum + Number(item.price || 0),
    0,
  );

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId("");
    setPendingImage("");
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please choose an image file.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      notify("Image is too large. Please use a file under 5 MB.");
      e.target.value = "";
      return;
    }
    try {
      const dataUrl = await toStorableImage(file);
      if (dataUrl.length > MAX_STORED_CHARS) {
        notify("Image is still too large after compression. Try a smaller file.");
        e.target.value = "";
        return;
      }
      setImageUrl("");
      setPendingImage(dataUrl);
      notify("Image ready to save with the product.");
    } catch {
      notify("Could not read that image. Try another file.");
      e.target.value = "";
    }
  };

  const onImageUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    if (url.trim()) {
      if (fileInputRef.current) fileInputRef.current.value = "";
      setPendingImage(url.trim());
    } else if (!fileInputRef.current?.files?.length) {
      setPendingImage("");
    }
  };

  const clearImage = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setImageUrl("");
    setPendingImage("");
  };

  const validatePayload = (payload) => {
    const requiredFilled = [
      payload.name,
      payload.category,
      payload.metal,
      payload.price,
    ].every((value) => value !== "" && value !== null && value !== undefined);
    if (!requiredFilled) {
      notify("Please fill in name, category, metal and price.");
      return false;
    }
    if (!Number.isFinite(payload.price) || payload.price <= 0) {
      notify("Price must be a positive number.");
      return false;
    }
    if (!Number.isFinite(payload.stock) || payload.stock < 0) {
      notify("Stock must be zero or a positive number.");
      return false;
    }
    if (!CATEGORIES.includes(payload.category)) {
      notify("Please choose a valid category.");
      return false;
    }
    const duplicate = records.some(
      (item) =>
        item.id !== payload.id &&
        item.name.trim().toLowerCase() === payload.name.trim().toLowerCase(),
    );
    if (duplicate) {
      notify("A product with this name already exists.");
      return false;
    }
    return true;
  };

  const submit = (e) => {
    e.preventDefault();
    const image = pendingImage || imageUrl.trim() || "";
    const payload = {
      id: editingId || null,
      name: form.name.trim(),
      category: form.category,
      metal: form.metal,
      price: Number(form.price),
      stock: Number(form.stock),
      notes: form.notes.trim(),
      description: form.notes.trim(),
      image,
    };

    if (!validatePayload(payload)) return;

    if (editingId && !editing) {
      notify("Product not found.");
      resetForm();
      return;
    }

    const ok = upsert(payload);
    if (!ok) return;
    notify(editingId ? "Product updated." : "Product added.");
    resetForm();
  };

  const startEdit = (record) => {
    setEditingId(record.id);
    setForm({
      name: record.name,
      category: record.category,
      metal: record.metal || "",
      price: record.price,
      stock: Number.isFinite(Number(record.stock)) ? record.stock : 0,
      notes: record.notes || record.description || "",
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
    const imageUrlValue = (record.image || record.imageUrl) && /^(https?:)/i.test(record.image || record.imageUrl)
      ? (record.image || record.imageUrl)
      : "";
    setImageUrl(imageUrlValue);
    setPendingImage(record.image || record.imageUrl || "");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const onDelete = (record) => {
    if (!window.confirm(`Delete "${record.name}" from the store?`)) return;
    remove(record.id);
    if (editingId === record.id) resetForm();
    notify("Product deleted.");
  };

  const previewSrc = resolveImage(pendingImage || imageUrl.trim());

  return (
    <main id="main">
      <section
        className="relative overflow-hidden bg-ink-950"
        aria-labelledby="admin-title"
      >
        <div
          className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-14 sm:py-16 lg:py-20">
          <nav aria-label="Breadcrumb">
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
                Admin
              </li>
            </ol>
          </nav>
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow !text-gold-300">Ecommerce inventory</p>
              <h1
                id="admin-title"
                className="mt-3 text-4xl leading-tight !text-white sm:text-5xl"
              >
                Product admin
              </h1>
              <p
                className={`mt-2 inline-flex items-center gap-1.5 text-xs ${
                  syncState === "synced"
                    ? "text-emerald-300"
                    : syncState === "offline"
                    ? "text-red-300"
                    : "text-ink-400"
                }`}
                role="status"
              >
                <span
                  className={`size-2 rounded-full ${
                    syncState === "synced"
                      ? "bg-emerald-400"
                      : syncState === "offline"
                      ? "bg-red-400"
                      : "bg-ink-500"
                  }`}
                  aria-hidden="true"
                />
                {syncState === "synced"
                  ? "Cloud sync connected"
                  : syncState === "offline"
                  ? "Cloud sync offline — changes save locally only"
                  : "Connecting to cloud…"}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:min-w-[20rem]">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                <p className="text-xs uppercase tracking-wider text-ink-400">
                  Products
                </p>
                <p className="mt-1 font-serif text-3xl text-white">
                  {records.length}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                <p className="text-xs uppercase tracking-wider text-ink-400">
                  Inventory value
                </p>
                <p className="mt-1 font-serif text-2xl text-white">
                  {formatPrice(inventoryValue)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="admin-form-heading">
        <div className="container-x grid gap-10 lg:grid-cols-5">
          <div className="card p-6 sm:p-10 lg:col-span-2">
            <p className="eyebrow">Product form</p>
            <h2 id="admin-form-heading" className="mt-2 text-3xl">
              <span ref={formRef} id="admin-form-title">
                {formTitle}
              </span>
            </h2>
            <p className="mt-2 text-sm text-ink-600">
              Create or update a jewellery product for the online store.
            </p>

            <form className="mt-8 space-y-5" noValidate onSubmit={submit}>
              <div>
                <label htmlFor="admin-name" className="field-label">
                  Product name <span className="text-red-500">*</span>
                </label>
                <input
                  id="admin-name"
                  name="name"
                  type="text"
                  className="field"
                  placeholder="e.g. Aurora Solitaire Ring"
                  required
                  value={form.name}
                  onChange={set("name")}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="admin-category" className="field-label">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="admin-category"
                    name="category"
                    className="field"
                    required
                    value={form.category}
                    onChange={set("category")}
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c[0].toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="admin-metal" className="field-label">
                    Metal / material <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="admin-metal"
                    name="metal"
                    className="field"
                    required
                    value={form.metal}
                    onChange={set("metal")}
                  >
                    <option value="">Select metal</option>
                    {METALS.map((m) => (
                      <option key={m} value={m}>
                        {m[0].toUpperCase() + m.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="admin-price" className="field-label">
                    Price (Rs.) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="admin-price"
                    name="price"
                    type="number"
                    min="1"
                    step="1"
                    className="field"
                    placeholder="e.g. 148000"
                    required
                    value={form.price}
                    onChange={set("price")}
                  />
                </div>
                <div>
                  <label htmlFor="admin-stock" className="field-label">
                    Stock qty <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="admin-stock"
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    className="field"
                    placeholder="e.g. 5"
                    required
                    value={form.stock}
                    onChange={set("stock")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-image-file" className="field-label">
                  Product image
                </label>
                <input
                  id="admin-image-file"
                  name="imageFile"
                  type="file"
                  accept="image/*"
                  className="field !py-2.5"
                  ref={fileInputRef}
                  onChange={onFileChange}
                />
                <p className="mt-1.5 text-xs text-ink-500">
                  Upload JPG/PNG/WebP — large images are compressed automatically
                  to fit cloud storage.
                </p>
              </div>

              <div>
                <label htmlFor="admin-image-url" className="field-label">
                  Image URL{" "}
                  <span className="font-normal text-ink-400">(optional)</span>
                </label>
                <input
                  id="admin-image-url"
                  name="imageUrl"
                  type="url"
                  className="field"
                  placeholder="https://example.com/jewellery.jpg"
                  value={imageUrl}
                  onChange={onImageUrlChange}
                />
              </div>

              {previewSrc && (
                <div>
                  <p className="field-label">Preview</p>
                  <img
                    src={previewSrc}
                    alt="Product preview"
                    className="mt-1 aspect-[4/5] w-full max-w-[12rem] rounded-2xl border border-ink-100 bg-sand object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="mt-2 text-xs font-medium text-ink-500 underline-offset-2 hover:text-ink-900 hover:underline"
                  >
                    Remove image
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="admin-notes" className="field-label">
                  Description
                </label>
                <textarea
                  id="admin-notes"
                  name="notes"
                  rows={3}
                  className="field resize-y"
                  placeholder="Short product description"
                  value={form.notes}
                  onChange={set("notes")}
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button type="submit" className="btn btn-gold">
                  {submitLabel}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn btn-outline"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-3">
            <div>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow">Inventory</p>
                  <h2 className="mt-2 text-3xl">All products</h2>
                  <p className="mt-1 text-sm text-ink-500">
                    {filtered.length} of {records.length} product
                    {records.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="admin-search" className="field-label">
                    Search products
                  </label>
                  <input
                    id="admin-search"
                    type="search"
                    className="field"
                    placeholder="Search by name, category, metal…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="admin-category-filter" className="field-label">
                    Filter by category
                  </label>
                  <select
                    id="admin-category-filter"
                    className="field"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="all">All categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c[0].toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filtered.length === 0 ? (
                <p className="mt-10 rounded-2xl border border-dashed border-ink-200 bg-white px-6 py-10 text-center text-ink-500">
                  No products found. Add a product or restore sample inventory.
                </p>
              ) : (
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  {filtered.map((item) => {
                    const imageSrc = resolveImage(item.image);
                    const stockQty = Number.isFinite(Number(item.stock))
                      ? Number(item.stock)
                      : 0;
                    return (
                      <article
                        key={item.id}
                        className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-soft"
                      >
                        <figure className="relative aspect-[4/5] overflow-hidden bg-sand">
                          {imageSrc ? (
                            <img
                              src={imageSrc}
                              alt=""
                              className="size-full object-cover transition duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                          ) : (
                            <div className="grid size-full place-items-center text-sm text-ink-400">
                              <span className="flex flex-col items-center gap-2">
                                <Icon
                                  name="sparkles"
                                  className="size-8 text-ink-300"
                                />
                                Add an image
                              </span>
                            </div>
                          )}
                        </figure>
                        <div className="p-5">
                          <p className="text-xs uppercase tracking-widest text-ink-400">
                            {item.category} · {item.metal}
                          </p>
                          <div className="mt-2 flex items-start justify-between gap-3">
                            <h3 className="font-serif text-xl leading-snug text-ink-900">
                              {item.name}
                            </h3>
                            <p className="shrink-0 pt-1 text-sm font-semibold text-ink-900">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                          <p className="mt-1 text-xs font-medium text-ink-500">
                            {stockQty > 0
                              ? `Stock: ${stockQty}`
                              : "Out of stock"}
                          </p>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-600">
                            {item.notes || "No description added."}
                          </p>
                          <div className="mt-5 flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="btn btn-outline !flex-1 !px-4 !py-2.5 !text-xs"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(item)}
                              className="btn btn-dark !flex-1 !px-4 !py-2.5 !text-xs"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
