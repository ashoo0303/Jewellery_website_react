import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { EMAIL_PATTERN, FORMSPREE_NEWSLETTER, formatPrice } from "../lib/utils";
import { FormStatus, FieldError, fieldA11y } from "../components/Forms";

const BESTSELLERS = [
  {
    id: "aurora-ring",
    name: "Aurora Solitaire Ring",
    category: "rings",
    meta: "Rings · White gold",
    img: "/images/ring-teal.jpg",
    alt: "Aurora solitaire ring with a round brilliant diamond",
    rating: 5,
    reviews: 214,
    price: 148000,
    badge: { text: "Bestseller", cls: "bg-ink-900 text-white" },
  },
  {
    id: "rope-bracelet",
    name: "Rope Chain Bracelet",
    category: "bracelets",
    meta: "Bracelets · 22K gold",
    img: "/images/bracelet-white.jpg",
    alt: "22 karat gold rope chain bracelet",
    rating: 5,
    reviews: 86,
    price: 96500,
    badge: { text: "New", cls: "bg-gold-700 text-white" },
  },
  {
    id: "perle-earrings",
    name: "Perle Drop Earrings",
    category: "earrings",
    meta: "Earrings · Freshwater pearl",
    img: "/images/earrings-white-box.jpg",
    alt: "Pair of pearl earrings resting on a white box",
    rating: 4.8,
    reviews: 142,
    price: 38000,
  },
  {
    id: "clover-set",
    name: "Blush Clover Set",
    category: "necklaces",
    meta: "Sets · Gold & enamel",
    img: "/images/jewelry-set-green.jpg",
    alt: "Blush clover necklace, earrings, bangle and ring set",
    rating: 4.9,
    reviews: 97,
    price: 124000,
    oldPrice: 141000,
    badge: { text: "-12%", cls: "bg-red-600 text-white" },
  },
  {
    id: "pearl-bracelet",
    name: "Pearl & Gold Bracelet",
    category: "bracelets",
    meta: "Bracelets · Pearl & gold",
    img: "/images/bracelet-pearl.jpg",
    alt: "Gold and pearl bracelet",
    rating: 4.7,
    reviews: 63,
    price: 52500,
  },
  {
    id: "rose-ring",
    name: "Rose Bloom Ring",
    category: "rings",
    meta: "Rings · Rose gold",
    img: "/images/ring-flowers.jpg",
    alt: "Rose bloom diamond ring in an open ring box",
    rating: 5,
    reviews: 171,
    price: 186000,
    badge: { text: "Bridal", cls: "bg-ink-900 text-white" },
  },
  {
    id: "petal-necklace",
    name: "Petal Chain Necklace",
    category: "necklaces",
    meta: "Necklaces · 18K gold",
    img: "/images/necklace-pastel.jpg",
    alt: "Delicate gold necklace and hoop earrings on a pastel background",
    rating: 4.8,
    reviews: 118,
    price: 74000,
  },
  {
    id: "pearl-cuff",
    name: "Lumière Pearl Ear Cuff",
    category: "earrings",
    meta: "Earrings · 14K gold",
    img: "/images/earrings-shell.jpg",
    alt: "Gold pearl ear cuff beside a seashell",
    rating: 4.9,
    reviews: 54,
    price: 29500,
    badge: { text: "New", cls: "bg-gold-700 text-white" },
  },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "rings", label: "Rings" },
  { key: "necklaces", label: "Necklaces" },
  { key: "earrings", label: "Earrings" },
  { key: "bracelets", label: "Bracelets" },
];

function Stars({ rating, reviews }) {
  return (
    <div
      className="mt-2 flex items-center gap-0.5 text-gold-500"
      role="img"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Icon key={i} name="star" className="size-4" />
      ))}
      <span className="ml-1.5 text-xs text-ink-500">({reviews})</span>
    </div>
  );
}

function ProductCard({ product }) {
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { notify } = useToast();
  const wished = has(product.id);

  return (
    <article className="product-card card group overflow-hidden" data-category={product.category}>
      <figure className="relative aspect-[4/5] overflow-hidden bg-sand">
        <img
          src={product.img}
          alt={product.alt}
          className="size-full object-cover transition duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {product.badge && (
          <span className={`badge absolute left-3 top-3 ${product.badge.cls}`}>
            {product.badge.text}
          </span>
        )}
        <button
          type="button"
          className={`wishlist-btn absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 shadow-sm transition hover:text-red-500 ${
            wished ? "text-red-500" : "text-ink-700"
          }`}
          aria-pressed={wished}
          aria-label={`${wished ? "Remove" : "Add"} ${product.name} ${wished ? "from" : "to"} wishlist`}
          onClick={() => toggle(product.id, product.name)}
        >
          <Icon name={wished ? "heart-solid" : "heart"} className="size-5" />
        </button>
      </figure>
      <div className="p-5">
        <p className="text-xs uppercase tracking-widest text-ink-400">{product.meta}</p>
        <h3 className="mt-1 text-lg">{product.name}</h3>
        <Stars rating={product.rating} reviews={product.reviews} />
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-semibold text-ink-900">
            {formatPrice(product.price)}
            {product.oldPrice && (
              <span className="ml-1 text-xs font-normal text-ink-400 line-through">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </p>
          <button
            type="button"
            className="btn btn-dark !px-4 !py-2 !text-xs"
            onClick={() => {
              add({ id: product.id, name: product.name, price: product.price, img: product.img });
              notify(`${product.name} added to your bag`);
            }}
          >
            Add to bag
          </button>
        </div>
      </div>
    </article>
  );
}

const PROMISES = [
  { icon: "check-badge", title: "Certified diamonds", text: "Graded and laser inscribed" },
  { icon: "shield", title: "Hallmarked gold", text: "Purity you can verify" },
  { icon: "truck", title: "Insured delivery", text: "Free above Rs. 50,000" },
  { icon: "refresh", title: "30 day returns", text: "Easy, no questions exchange" },
];

const WHY = [
  { icon: "gem", title: "Ethically sourced", text: "Conflict free diamonds and recycled gold from vetted, traceable partners." },
  { icon: "sparkles", title: "Made by hand", text: "Every piece is cast, set and polished by artisans with decades of experience." },
  { icon: "gift", title: "Gift ready", text: "Signature velvet box, care card and handwritten note at no extra cost." },
  { icon: "chat", title: "Lifetime care", text: "Free cleaning, polishing and size adjustments for as long as you own it." },
];

const REVIEWS = [
  {
    initials: "AK",
    name: "Ayesha Babar",
    place: "Lahore · Bridal set",
    quote:
      "The team guided us through every detail of my bridal set. The finish is flawless and it arrived beautifully packaged days before the nikkah.",
  },
  {
    initials: "HR",
    name: "Hamza Raza",
    place: "Islamabad · Engagement ring",
    quote:
      "I proposed with the Aurora solitaire and the sparkle is unreal. The certificate, the engraving, the service everything felt truly premium.",
  },
  {
    initials: "SM",
    name: "Sana Malik",
    place: "Karachi · Pearl earrings",
    quote:
      "Ordered pearl earrings for my mother’s birthday. The gift box and handwritten note made her cry happy tears. We will be back for sure.",
  },
];

export default function Home() {
  const { notify } = useToast();
  const [filter, setFilter] = useState("all");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [sending, setSending] = useState(false);

  const visible = BESTSELLERS.filter(
    (p) => filter === "all" || p.category === filter,
  );

  const submitNewsletter = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = String(data.get("email") || "").trim();
    const nextErrors = {};
    if (!value) nextErrors.email = "This field is required.";
    else if (!EMAIL_PATTERN.test(value))
      nextErrors.email = "Please enter a valid email address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      document.getElementById("newsletter-email")?.focus();
      return;
    }
    if (data.get("_gotcha")) {
      form.reset();
      setEmail("");
      return;
    }
    setSending(true);
    setStatus({ type: "info", message: "" });
    try {
      const response = await fetch(FORMSPREE_NEWSLETTER, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        form.reset();
        setEmail("");
        setStatus({
          type: "success",
          message:
            "Thank you! Your message has been sent and our team will reply shortly.",
        });
        notify("Message sent successfully");
      } else {
        const body = await response.json().catch(() => ({}));
        const detail = Array.isArray(body.errors)
          ? body.errors.map((e) => e.message).join(" ")
          : "";
        setStatus({
          type: "error",
          message:
            detail ||
            "Sorry, we could not send your message. Please try again or call us.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <main id="main">
      <section className="relative overflow-hidden bg-ink-950" aria-labelledby="hero-title">
        <div
          className="pointer-events-none absolute -left-40 top-0 size-[32rem] rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 right-0 size-[28rem] rounded-full bg-gold-700/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-x relative grid items-center gap-12 py-1 pr-4 sm:py-2 lg:grid-cols-2 lg:gap-8 lg:py-3">
          <div className="reveal hero-child-1">
            <span className="badge border border-gold-400/40 bg-gold-400/10 text-gold-300">
              <Icon name="sparkles" className="size-3.5" /> New season collection
            </span>
            <h1
              id="hero-title"
              className="hero-child-2 mt-6 text-4xl leading-[1.1] !text-white sm:text-5xl lg:text-6xl"
            >
              Jewellery that tells <span className="italic text-gold-300">your story</span>
            </h1>
            <p className="hero-child-3 mt-6 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
              Hallmarked gold, certified diamonds and lustrous pearls handcrafted by
              master artisans and delivered to your door, fully insured.
            </p>
            <div className="hero-child-4 mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/shop" className="btn btn-gold">
                Shop the collection <Icon name="arrow-right" className="size-4" />
              </Link>
              <Link to="/contact" className="btn btn-outline-light">
                Book a private viewing
              </Link>
            </div>
            <dl className="hero-child-5 mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <div>
                <dt className="text-xs uppercase tracking-wider text-ink-400">Designs</dt>
                <dd className="mt-1 font-serif text-2xl text-white">1,200+</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-ink-400">Happy clients</dt>
                <dd className="mt-1 font-serif text-2xl text-white">48k</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-ink-400">Heritage</dt>
                <dd className="mt-1 font-serif text-2xl text-white">17 yrs</dd>
              </div>
            </dl>
          </div>

          <figure className="hero-child-6 reveal relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl">
              <img
                src="/images/hero-necklace.jpg"
                alt="Hallmarked yellow gold lattice necklace with matching drop earrings on a black display"
                className="aspect-[4/5] w-full object-cover"
                width="1200"
                height="1500"
                fetchPriority="high"
              />
              <div className="animate-gradient-overlay absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-soft sm:-left-6">
              <span className="grid size-10 place-items-center rounded-full bg-gold-50 text-gold-600">
                <Icon name="check-badge" className="size-6" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">22K hallmarked</p>
                <p className="text-xs text-ink-500">Certificate with every piece</p>
              </div>
            </div>
            <div className="absolute -top-4 right-4 rounded-2xl bg-white px-4 py-3 shadow-soft sm:-right-4">
              <div className="flex items-center gap-0.5 text-gold-500" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Icon key={i} name="star" className="size-4" />
                ))}
              </div>
              <p className="mt-1 text-sm font-semibold text-ink-900">4.9 / 5 rating</p>
              <p className="text-xs text-ink-500">2,300+ verified reviews</p>
            </div>
            <figcaption className="sr-only">
              Featured hallmarked yellow gold necklace from the new season collection
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-b border-ink-100 bg-sand" aria-label="Our promises">
        <ul className="container-x grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <li key={p.title} className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-gold-600 shadow-sm">
                <Icon name={p.icon} className="size-6" />
              </span>
              <div>
                <p className="font-semibold text-ink-900">{p.title}</p>
                <p className="text-sm text-ink-500">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="bestsellers" className="section bg-white" aria-labelledby="bestsellers-title">
        <div className="container-x">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="reveal max-w-xl">
              <p className="eyebrow">Customer favourites</p>
              <h2 id="bestsellers-title" className="section-title mt-3">
                This season’s bestsellers
              </h2>
              <p className="mt-3 text-sm text-ink-500">
                Add favourites to your bag, or{" "}
                <Link to="/shop" className="font-medium text-gold-700 underline-offset-2 hover:underline">
                  browse the full shop
                </Link>
                .
              </p>
            </div>
            <div
              className="reveal flex flex-wrap gap-2"
              role="tablist"
              aria-label="Filter products by category"
              id="product-tabs"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  className="tab-btn"
                  aria-selected={filter === f.key}
                  data-filter={f.key}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div id="product-grid" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <p
            id="product-empty"
            className={`mt-10 text-center text-ink-500 ${visible.length ? "hidden" : ""}`}
          >
            No pieces in this category yet — check back soon.
          </p>
        </div>
      </section>

      <section className="section bg-ivory" aria-labelledby="bridal-title">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <figure className="reveal relative">
            <img
              src="/images/jewelry-set-green-2.jpg"
              alt="Gold bridal jewellery set displayed on velvet stands"
              className="aspect-[5/6] w-full rounded-[2rem] object-cover shadow-soft"
              loading="lazy"
            />
            <figcaption className="absolute -bottom-6 right-4 max-w-[15rem] rounded-2xl bg-ink-950 p-5 text-white shadow-soft sm:-right-6">
              <p className="eyebrow !text-gold-300">Limited offer</p>
              <p className="mt-1 font-serif text-3xl">15% off</p>
              <p className="mt-1 text-sm text-ink-300">
                on complete bridal sets this wedding season.
              </p>
            </figcaption>
          </figure>
          <div className="reveal">
            <p className="eyebrow">The bridal edit</p>
            <h2 id="bridal-title" className="section-title mt-3">
              Crafted for the most important day
            </h2>
            <p className="section-lead">
              Our bridal consultants help you build a matching set necklace,
              earrings, tikka and bangles tailored to your outfit, budget and
              timeline.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Complimentary one to one styling session in our showroom",
                "Custom engraving and resizing included with every ring",
                "Secure, insured storage until your wedding week",
              ].map((text) => (
                <li key={text} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold-500 text-white">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn btn-dark">
                Book a consultation
              </Link>
              <Link to="/about" className="btn btn-outline">
                Our craftsmanship
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">Why Aurelia</p>
            <h2 id="why-title" className="section-title mt-3">
              Luxury you can trust, service you will love
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <article key={w.title} className="reveal card p-7 transition hover:-translate-y-1">
                <span className="grid size-12 place-items-center rounded-2xl bg-gold-50 text-gold-600">
                  <Icon name={w.icon} className="size-6" />
                </span>
                <h3 className="mt-5 text-xl">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{w.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-ink-950" aria-labelledby="reviews-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow !text-gold-300">Client stories</p>
            <h2 id="reviews-title" className="section-title mt-3 !text-white">
              Loved by thousands of families
            </h2>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {REVIEWS.map((r) => (
              <figure
                key={r.name}
                className="reveal rounded-3xl border border-white/10 bg-white/5 p-8"
              >
                <div className="flex gap-0.5 text-gold-400" role="img" aria-label="Rated 5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon key={i} name="star" className="size-5" />
                  ))}
                </div>
                <blockquote className="mt-5 text-base leading-relaxed text-ink-200">
                  “{r.quote}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-gold-500 font-semibold text-ink-950">
                    {r.initials}
                  </span>
                  <span>
                    <span className="block font-semibold text-white">{r.name}</span>
                    <span className="text-sm text-ink-400">{r.place}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="newsletter-title">
        <div className="container-x">
          <div className="reveal relative overflow-hidden rounded-[2rem] bg-gold-50 px-6 py-14 text-center sm:px-12">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold-200/60 blur-2xl"
              aria-hidden="true"
            />
            <span className="relative mx-auto grid size-14 place-items-center rounded-full bg-gold-500 text-white">
              <Icon name="mail" className="size-6" />
            </span>
            <h2 id="newsletter-title" className="section-title relative mt-5">
              Be first to see new collections
            </h2>
            <p className="section-lead relative mx-auto max-w-xl">
              Join our private list for early access, styling notes and an
              exclusive welcome gift on your first order.
            </p>

            <form
              className="relative mx-auto mt-8 max-w-xl"
              action={FORMSPREE_NEWSLETTER}
              method="POST"
              data-ajax-form
              noValidate
              onSubmit={submitNewsletter}
            >
              <input type="hidden" name="_subject" value="Aurelia Jewels newsletter signup" />
              <input
                type="text"
                name="_gotcha"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1 text-left">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    name="email"
                    className="field !rounded-full !px-5 !py-3.5"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    {...fieldA11y("email", errors)}
                  />
                  <FieldError name="email" errors={errors} />
                </div>
                <button type="submit" className="btn btn-dark" disabled={sending}>
                  {sending ? "Sending…" : "Subscribe"}
                </button>
              </div>
              <div className="mt-4">
                <FormStatus status={status} />
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

