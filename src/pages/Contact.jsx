import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon } from "../components/Icons";
import { FormStatus, FieldError, fieldA11y } from "../components/Forms";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { EMAIL_PATTERN, FORMSPREE_CONTACT, formatPrice } from "../lib/utils";

const TOPICS = [
  "Private viewing / appointment",
  "Bridal & engagement",
  "Custom design",
  "Order or delivery support",
  "Repairs & resizing",
  "Something else",
];

const HOURS = [
  ["Monday – Thursday", "11:00 – 20:00"],
  ["Friday", "14:00 – 21:00"],
  ["Saturday", "11:00 – 21:00"],
  ["Sunday", "By appointment", true],
];

const CONTACT_FAQS = [
  {
    q: "How quickly will I get a reply?",
    a: "We respond to every enquiry within one working day, and usually within a few hours during showroom opening times.",
  },
  {
    q: "Can I see a piece before I buy it?",
    a: "Yes book a private viewing and we will have your selected pieces ready, or arrange a video consultation if you are out of town.",
  },
  {
    q: "Do you offer repairs for jewellery bought elsewhere?",
    a: "We service most fine jewellery. Send us a photo through the form and we will give you an estimate before any work begins.",
  },
];

const EMPTY = { name: "", email: "", phone: "", topic: "", message: "", consent: false };

function validateField(name, values) {
  const v = values[name];
  switch (name) {
    case "name":
      if (!v.trim()) return "This field is required.";
      if (v.trim().length < 2) return "Please use at least 2 characters.";
      return "";
    case "email":
      if (!v.trim()) return "This field is required.";
      if (!EMAIL_PATTERN.test(v.trim()))
        return "Please enter a valid email address.";
      return "";
    case "phone":
      if (v && !/^[0-9+ \-()]{7,20}$/.test(v.trim()))
        return "Please enter a valid phone number.";
      return "";
    case "topic":
      if (!v) return "Please choose an option.";
      return "";
    case "message":
      if (!v.trim()) return "This field is required.";
      if (v.trim().length < 10) return "Please use at least 10 characters.";
      return "";
    case "consent":
      if (!v) return "Please tick this box to continue.";
      return "";
    default:
      return "";
  }
}

export default function Contact() {
  const { items } = useCart();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [sending, setSending] = useState(false);
  const formRef = useRef(null);
  const prefilledRef = useRef(false);

  const set = (name) => (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Live revalidation only for fields already showing an error.
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      const msg = validateField(name, { ...values, [name]: value });
      if (msg) next[name] = msg;
      else delete next[name];
      return next;
    });
  };

  // ?order=1 → prefill the message with cart contents.
  useEffect(() => {
    if (prefilledRef.current) return;
    if (searchParams.get("order") !== "1") return;
    if (!items.length) return;
    prefilledRef.current = true;

    const total = items.reduce((sum, item) => sum + item.qty * item.price, 0);
    const lines = items.map(
      (item) =>
        `- ${item.name} x ${item.qty} (${formatPrice(item.price * item.qty)})`,
    );
    const message = [
      "Hello Aurelia team, I would like to place an order for the following pieces:",
      "",
      ...lines,
      "",
      `Estimated total: ${formatPrice(total)}`,
    ].join("\n");

    setValues((prev) => ({
      ...prev,
      message,
      topic: "Order or delivery support",
    }));
    setStatus({
      type: "info",
      message:
        "We have added the items from your bag to your message. Fill in your details and send it to complete your order request.",
    });
    document.getElementById("contact-form")?.scrollIntoView({ block: "start" });
  }, [searchParams, items]);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) {
      form.reset();
      setValues(EMPTY);
      return;
    }

    const nextErrors = {};
    ["name", "email", "phone", "topic", "message", "consent"].forEach((name) => {
      const msg = validateField(name, values);
      if (msg) nextErrors[name] = msg;
    });
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      const el = form.elements[firstInvalid];
      el?.focus();
      return;
    }

    setSending(true);
    setStatus({ type: "info", message: "" });
    try {
      const response = await fetch(FORMSPREE_CONTACT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        form.reset();
        setValues(EMPTY);
        setErrors({});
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
      <section className="relative overflow-hidden bg-ink-950" aria-labelledby="contact-title">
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
                Contact
              </li>
            </ol>
          </nav>
          <p className="eyebrow mt-8 !text-gold-300">We’d love to hear from you</p>
          <h1
            id="contact-title"
            className="mx-auto mt-3 max-w-3xl text-4xl leading-tight !text-white sm:text-5xl lg:text-6xl"
          >
            Let’s talk jewellery
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-300 sm:text-lg">
            Whether you are planning a proposal, a wedding or a thoughtful gift,
            our concierge team will reply within one working day.
          </p>
        </div>
      </section>

      <section className="relative z-10 -mt-10 sm:-mt-12" aria-label="Ways to reach us">
        <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <article className="reveal card flex items-start gap-4 p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-50 text-gold-600">
              <Icon name="pin" className="size-6" />
            </span>
            <div>
              <h2 className="text-lg">Visit the showroom</h2>
              <address className="mt-1 text-sm not-italic leading-relaxed text-ink-600">
                118 Heritage Arcade, Gulberg III,
                <br />
                Lahore 54660, Pakistan
              </address>
            </div>
          </article>
          <article className="reveal card flex items-start gap-4 p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-50 text-gold-600">
              <Icon name="phone" className="size-6" />
            </span>
            <div>
              <h2 className="text-lg">Call us</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                <a
                  href="tel:+923001234567"
                  className="font-medium text-ink-900 hover:text-gold-700"
                >
                  +92 303 4427651
                </a>
                <br />
                <time dateTime="11:00">11:00</time> –{" "}
                <time dateTime="20:00">20:00</time>, Mon–Sat
              </p>
            </div>
          </article>
          <article className="reveal card flex items-start gap-4 p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-50 text-gold-600">
              <Icon name="mail" className="size-6" />
            </span>
            <div>
              <h2 className="text-lg">Email us</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                <a
                  href="mailto:ayeshababar941@gmail.com"
                  className="font-medium text-ink-900 hover:text-gold-700"
                >
                  ayeshababar941@gmail.com
                </a>
                <br />
                Replies within 24 hours
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="form-title">
        <div className="container-x grid gap-10 lg:grid-cols-5">
          <div className="reveal card p-6 sm:p-10 lg:col-span-3">
            <p className="eyebrow">Send a message</p>
            <h2 id="form-title" className="mt-2 text-3xl">
              How can we help?
            </h2>
            <p className="mt-2 text-ink-600">
              Fill in the form and a member of our team will get back to you
              personally.
            </p>

            <form
              id="contact-form"
              ref={formRef}
              className="mt-8 space-y-5"
              action={FORMSPREE_CONTACT}
              method="POST"
              data-ajax-form
              data-contact-form
              noValidate
              onSubmit={submit}
            >
              <input
                type="hidden"
                name="_subject"
                value="New enquiry from the Aurelia Jewels website"
              />
              <input
                type="text"
                name="_gotcha"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    className="field"
                    placeholder="e.g. Ayesha Babar"
                    autoComplete="name"
                    minLength={2}
                    required
                    value={values.name}
                    onChange={set("name")}
                    {...fieldA11y("name", errors)}
                  />
                  <FieldError name="name" errors={errors} />
                </div>
                <div>
                  <label htmlFor="contact-email" className="field-label">
                    Email address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    className="field"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={set("email")}
                    {...fieldA11y("email", errors)}
                  />
                  <FieldError name="email" errors={errors} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-phone" className="field-label">
                    Phone{" "}
                    <span className="font-normal text-ink-400">(optional)</span>
                  </label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    className="field"
                    placeholder="+92 300 0000000"
                    autoComplete="tel"
                    pattern="[0-9+ \-()]{7,20}"
                    value={values.phone}
                    onChange={set("phone")}
                    {...fieldA11y("phone", errors)}
                  />
                  <FieldError name="phone" errors={errors} />
                </div>
                <div>
                  <label htmlFor="contact-topic" className="field-label">
                    Enquiry type <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    className="field"
                    required
                    value={values.topic}
                    onChange={set("topic")}
                    {...fieldA11y("topic", errors)}
                  >
                    <option value="">Select a topic</option>
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <FieldError name="topic" errors={errors} />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="field-label">
                  Your message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={6}
                  maxLength={1000}
                  minLength={10}
                  className="field resize-y"
                  placeholder="Tell us about the piece, occasion or question you have in mind..."
                  required
                  value={values.message}
                  onChange={set("message")}
                  {...fieldA11y("message", errors)}
                />
                <div className="mt-1.5 flex items-start justify-between gap-4">
                  <FieldError name="message" errors={errors} />
                  <p className="ml-auto text-xs text-ink-400">
                    <span id="message-count">{values.message.length}</span>/1000
                  </p>
                </div>
              </div>

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-600">
                  <input
                    type="checkbox"
                    name="consent"
                    value="yes"
                    className="mt-0.5 size-4 rounded border-ink-300 accent-gold-600"
                    required
                    checked={values.consent}
                    onChange={set("consent")}
                    {...fieldA11y("consent", errors)}
                  />
                  <span>
                    I agree to be contacted by Aurelia Jewels about my enquiry.{" "}
                    <span className="text-red-500">*</span>
                  </span>
                </label>
                <FieldError name="consent" errors={errors} />
              </div>

              <FormStatus status={status} />

              <button
                type="submit"
                className="btn btn-gold w-full sm:w-auto"
                disabled={sending}
              >
                {sending ? "Sending…" : "Send message"}{" "}
                <Icon name="arrow-right" className="size-4" />
              </button>
            </form>
          </div>

          <aside className="space-y-6 lg:col-span-2" aria-label="Showroom information">
            <div className="reveal card p-7">
              <h2 className="flex items-center gap-2 text-xl">
                <Icon name="clock" className="size-5 text-gold-600" /> Opening
                hours
              </h2>
              <table className="mt-4 w-full text-sm">
                <tbody className="divide-y divide-ink-100">
                  {HOURS.map(([day, time, gold]) => (
                    <tr key={day}>
                      <th
                        scope="row"
                        className="py-2.5 text-left font-medium text-ink-800"
                      >
                        {day}
                      </th>
                      <td
                        className={`py-2.5 text-right ${
                          gold ? "text-gold-700" : "text-ink-600"
                        }`}
                      >
                        {time}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="reveal flex items-start gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-5 text-sm text-ink-700">
              <Icon name="info" className="size-5 shrink-0 text-gold-700" />
              <p>
                <strong className="text-ink-900">Planning a bridal visit?</strong>{" "}
                Book at least 3 days ahead so we can reserve a private lounge
                and prepare pieces for you.
              </p>
            </div>

            <div className="reveal card p-7">
              <h2 className="text-xl">Prefer chat?</h2>
              <p className="mt-2 text-sm text-ink-600">
                Message our concierge on WhatsApp for quick questions and
                photos of pieces.
              </p>
              <a
                href="https://wa.me/923001234567"
                target="_blank"
                rel="noopener noreferrer"
                className="btn mt-5 w-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Icon name="whatsapp" className="size-5" /> Chat on WhatsApp
              </a>
              <div className="mt-6 border-t border-ink-100 pt-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">
                  Follow us
                </p>
                <ul className="mt-3 flex gap-3">
                  {[
                    ["instagram", "Instagram", "https://www.instagram.com/"],
                    ["facebook", "Facebook", "https://www.facebook.com/"],
                    ["pinterest", "Pinterest", "https://www.pinterest.com/"],
                  ].map(([icon, label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid size-10 place-items-center rounded-full border border-ink-200 text-ink-700 transition hover:border-gold-500 hover:text-gold-700"
                        aria-label={label}
                      >
                        <Icon name={icon} className="size-4" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="pb-16 sm:pb-20" aria-label="Showroom location">
        <div className="container-x">
          <figure className="reveal overflow-hidden rounded-[2rem] border border-ink-100 shadow-soft">
            <iframe
              title="Map showing the Aurelia Jewels showroom in Gulberg III, Lahore"
              src="https://www.google.com/maps?q=Gulberg+III+Lahore+Pakistan&output=embed"
              className="h-80 w-full sm:h-96"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <figcaption className="sr-only">
              Aurelia Jewels showroom location in Gulberg III, Lahore
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section bg-sand" aria-labelledby="contact-faq-title">
        <div className="container-x mx-auto max-w-3xl">
          <div className="reveal text-center">
            <p className="eyebrow">Quick answers</p>
            <h2 id="contact-faq-title" className="section-title mt-3">
              Before you write to us
            </h2>
          </div>
          <div className="reveal mt-10 space-y-4">
            {CONTACT_FAQS.map((f) => (
              <details key={f.q} className="faq-item">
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
    </main>
  );
}
