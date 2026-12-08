import { Link } from "react-router-dom";
import { Icon } from "../components/Icons";

const VALUES = [
  {
    icon: "shield",
    title: "Honest materials",
    text: "Every gram of gold is hallmarked and every diamond comes with an independent grading report. What we say is in the box is in the box.",
  },
  {
    icon: "sparkles",
    title: "Considered design",
    text: "We design pieces that feel timeless clean lines, comfortable settings and details that reward a closer look.",
  },
  {
    icon: "refresh",
    title: "Responsible sourcing",
    text: "We favour recycled gold, conflict free stones and suppliers who treat their people fairly, and we publish who they are.",
  },
];

const TIMELINE = [
  {
    year: "2009",
    title: "The first workbench",
    text: "Imran and Sadia open a 200 sq ft studio in Gulberg, making custom engagement rings for friends and family.",
  },
  {
    year: "2014",
    title: "The Heritage Arcade showroom",
    text: "Our flagship showroom opens, with a private viewing lounge and an in house certified gemmologist.",
  },
  {
    year: "2019",
    title: "Nationwide insured delivery",
    text: "We launch fully insured doorstep delivery, bringing Aurelia pieces to clients in every major city.",
  },
  {
    year: "2025",
    title: "Recycled gold commitment",
    text: "More than 70% of our gold now comes from recycled sources, with a goal of 100% by 2028.",
  },
];

const PROCESS = [
  { step: "1", title: "Design", text: "Sketches become 3D models you can approve before anything is cast." },
  { step: "2", title: "Source", text: "Gold and stones are selected, tested and logged to a traceable batch." },
  { step: "3", title: "Craft", text: "Artisans cast, set and hand finish each piece, checking every prong and joint." },
  { step: "4", title: "Certify", text: "Final hallmarking, certification and gift packaging before delivery." },
];

const TEAM = [
  { initials: "IQ", name: "Imran Qureshi", role: "Co-founder & master goldsmith", text: "Three decades at the bench, specialising in bridal sets." },
  { initials: "SQ", name: "Sadia Qureshi", role: "Co-founder & head designer", text: "Shapes every collection from first sketch to final polish." },
  { initials: "MA", name: "Dr. Maryam Ali", role: "Certified gemmologist", text: "Grades every diamond and gemstone before it reaches you." },
  { initials: "BS", name: "Bilal Sheikh", role: "Client concierge lead", text: "Your point of contact for consultations, orders and aftercare." },
];

const FAQS = [
  {
    q: "Is your gold hallmarked?",
    a: "Yes. Every gold piece is tested and hallmarked for purity, and your certificate lists the karat and weight.",
    open: true,
  },
  {
    q: "Do diamonds come with a certificate?",
    a: "All centre stones above 0.30ct ship with an independent grading report, and smaller stones with our own assurance card.",
  },
  {
    q: "Can you create a custom design?",
    a: "Absolutely. Bring an idea or a reference photo and our designers will prepare a 3D preview. Most commissions take 3–5 weeks.",
  },
  {
    q: "What is your return policy?",
    a: "Ready to ship pieces can be returned or exchanged within 30 days in original condition. Custom orders are non refundable but covered by our lifetime care.",
  },
];

const STATS = [
  { count: "17", suffix: "", label: "Years of craft" },
  { count: "48000", suffix: "+", label: "Happy clients" },
  { count: "1200", suffix: "+", label: "Original designs" },
  { count: "35", suffix: "", label: "Master artisans" },
];

const CHECK_ITEMS = [
  "In-house design studio",
  "Hallmarked & certified",
  "Made to order commissions",
  "Lifetime cleaning & resizing",
];

export default function About() {
  return (
    <main id="main">
      <section className="relative overflow-hidden bg-ink-950" aria-labelledby="about-title">
        <div
          className="pointer-events-none absolute -right-32 -top-32 size-[30rem] rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:py-24">
          <div className="reveal">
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
                  About
                </li>
              </ol>
            </nav>
            <p className="eyebrow mt-8 !text-gold-300">Our story</p>
            <h1
              id="about-title"
              className="mt-3 text-4xl leading-tight !text-white sm:text-5xl lg:text-6xl"
            >
              Seventeen years of making beautiful things last
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-300 sm:text-lg">
              Aurelia began as a single workbench in Lahore’s Gulberg. Today,
              our atelier serves families across Pakistan with the same obsession
              for detail we started with.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="btn btn-gold">
                Visit our showroom <Icon name="arrow-right" className="size-4" />
              </Link>
              <Link to="/shop" className="btn btn-outline-light">
                Browse the shop
              </Link>
            </div>
          </div>
          <figure className="reveal relative">
            <img
              src="/images/necklaces-display.jpg"
              alt="Ornate gold necklace sets displayed in the Aurelia showroom"
              className="aspect-[4/3] w-full rounded-[2rem] border border-white/10 object-cover shadow-2xl"
              width="1200"
              height="900"
              fetchPriority="high"
            />
            <figcaption className="absolute -bottom-5 left-4 rounded-2xl bg-white px-5 py-4 shadow-soft sm:-left-6">
              <p className="font-serif text-3xl text-ink-900">
                <time dateTime="2009">2009</time>
              </p>
              <p className="text-xs uppercase tracking-wider text-ink-500">
                Year we opened
              </p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="story-title">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <figure className="reveal grid grid-cols-2 gap-4">
            <img
              src="/images/ring-hand.jpg"
              alt="Hand holding a diamond ring"
              className="aspect-[3/4] w-full rounded-3xl object-cover"
              loading="lazy"
            />
            <img
              src="/images/pearls-yellow.jpg"
              alt="Pearl bracelet and earrings with yellow blossoms"
              className="mt-10 aspect-[3/4] w-full rounded-3xl object-cover"
              loading="lazy"
            />
            <figcaption className="sr-only">
              Craftsmanship and pearl jewellery from the Aurelia atelier
            </figcaption>
          </figure>
          <div className="reveal">
            <p className="eyebrow">Who we are</p>
            <h2 id="story-title" className="section-title mt-3">
              A family atelier with a modern outlook
            </h2>
            <p className="section-lead">
              We believe jewellery should be personal, honest and made to be worn
              not locked away. Every design starts as a sketch, is cast in our
              workshop and finished by hand.
            </p>
            <p className="mt-4 leading-relaxed text-ink-600">
              Our founders, Imran and Sadia Qureshi, built Aurelia around
              transparent pricing, certified materials and relationships that
              last longer than a single purchase. Many of our clients now bring
              their children to choose their first pieces.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {CHECK_ITEMS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-medium text-ink-800"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-gold-500 text-white">
                    <Icon name="check" className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <figure className="mt-10 border-l-4 border-gold-500 bg-gold-50 py-5 pl-6 pr-4">
              <blockquote className="font-serif text-xl italic leading-snug text-ink-900">
                “A piece of jewellery is only finished when someone loves
                wearing it.”
              </blockquote>
              <figcaption className="mt-3 text-sm font-medium text-ink-600">
                Sadia Qureshi, co-founder &amp; head designer
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="bg-ink-950 py-14" aria-label="Aurelia in numbers">
        <dl className="container-x grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="reveal">
              <dd className="font-serif text-4xl text-gold-300 sm:text-5xl">
                <span data-count={s.count} data-suffix={s.suffix}>
                  {Number(s.count).toLocaleString("en-US")}
                  {s.suffix}
                </span>
              </dd>
              <dt className="mt-2 text-sm uppercase tracking-wider text-ink-400">
                {s.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="section" aria-labelledby="values-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">What we stand for</p>
            <h2 id="values-title" className="section-title mt-3">
              Our promises, in writing
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((v) => (
              <article key={v.title} className="reveal card p-8">
                <span className="grid size-14 place-items-center rounded-2xl bg-gold-50 text-gold-600">
                  <Icon name={v.icon} className="size-7" />
                </span>
                <h3 className="mt-6 text-2xl">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-600">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="timeline-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">Our journey</p>
            <h2 id="timeline-title" className="section-title mt-3">
              Milestones along the way
            </h2>
          </div>
          <ol className="relative mx-auto mt-14 max-w-3xl space-y-10 border-l-2 border-gold-300 pl-8 sm:pl-10">
            {TIMELINE.map((t) => (
              <li key={t.year} className="reveal relative">
                <span className="absolute -left-[2.6rem] top-1 grid size-5 place-items-center rounded-full border-4 border-sand bg-gold-500 sm:-left-[3.1rem]" />
                <time className="badge bg-gold-700 text-white" dateTime={t.year}>
                  {t.year}
                </time>
                <h3 className="mt-3 text-xl">{t.title}</h3>
                <p className="mt-2 text-ink-600">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">How it’s made</p>
            <h2 id="process-title" className="section-title mt-3">
              From sketch to your jewellery box
            </h2>
          </div>
          <ol className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p) => (
              <li key={p.step} className="reveal relative text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-ink-950 font-serif text-2xl text-gold-300">
                  {p.step}
                </span>
                <h3 className="mt-5 text-xl">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="team-title">
        <div className="container-x">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">The people</p>
            <h2 id="team-title" className="section-title mt-3">
              Meet the Aurelia team
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m) => (
              <article
                key={m.name}
                className="reveal card p-7 text-center transition hover:-translate-y-1"
              >
                <span className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 font-serif text-3xl text-white">
                  {m.initials}
                </span>
                <h3 className="mt-5 text-xl">{m.name}</h3>
                <p className="text-sm text-gold-700">{m.role}</p>
                <p className="mt-3 text-sm text-ink-600">{m.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="reveal lg:col-span-4">
            <p className="eyebrow">Good to know</p>
            <h2 id="faq-title" className="section-title mt-3">
              Frequently asked questions
            </h2>
            <p className="section-lead">
              Can’t find your answer? Our concierge team replies within one
              working day.
            </p>
            <Link to="/contact" className="btn btn-dark mt-8">
              Ask a question <Icon name="arrow-right" className="size-4" />
            </Link>
          </div>
          <div className="reveal space-y-4 lg:col-span-8">
            {FAQS.map((f) => (
              <details key={f.q} className="faq-item" open={f.open}>
                <summary>
                  {f.q}
                  <Icon name="chevron-down" />
                </summary>
                <p className="mt-3 leading-relaxed text-ink-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-20 lg:pb-24" aria-labelledby="cta-title">
        <div className="container-x">
          <div className="reveal relative overflow-hidden rounded-[2rem] bg-ink-950 px-6 py-14 text-center sm:px-12">
            <div
              className="pointer-events-none absolute -left-20 -top-20 size-64 rounded-full bg-gold-500/25 blur-3xl"
              aria-hidden="true"
            />
            <h2 id="cta-title" className="relative font-serif text-3xl !text-white sm:text-4xl">
              Let’s design something unforgettable
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-ink-300">
              Book a private viewing or start a custom commission with our team.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/contact" className="btn btn-gold">
                Contact us
              </Link>
              <Link to="/signup" className="btn btn-outline-light">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
