import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../components/Icons";
import { FormStatus, FieldError, fieldA11y } from "../components/Forms";
import { EMAIL_PATTERN } from "../lib/utils";

export default function SignIn() {
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: "", password: "", remember: false });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [showPassword, setShowPassword] = useState(false);

  const set = (name) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      const msg = validate(name, { ...values, [name]: value });
      if (msg) next[name] = msg;
      else delete next[name];
      return next;
    });
  };

  const validate = (name, vals) => {
    if (name === "email") {
      if (!vals.email.trim()) return "This field is required.";
      if (!EMAIL_PATTERN.test(vals.email.trim()))
        return "Please enter a valid email address.";
      return "";
    }
    if (name === "password") {
      if (!vals.password) return "This field is required.";
      if (vals.password.length < 8) return "Please use at least 8 characters.";
      return "";
    }
    return "";
  };

  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (new FormData(form).get("_gotcha")) {
      form.reset();
      return;
    }
    const nextErrors = {};
    ["email", "password"].forEach((name) => {
      const msg = validate(name, values);
      if (msg) nextErrors[name] = msg;
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = form.elements[Object.keys(nextErrors)[0]];
      first?.focus();
      return;
    }
    setStatus({ type: "info", message: "" });
    navigate("/");
  };

  return (
    <main id="main" className="bg-sand">
      <section className="relative overflow-hidden py-10 sm:py-14 lg:py-16" aria-labelledby="signin-title">
        <div
          className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-gold-200/50 blur-3xl"
          aria-hidden="true"
        />

        <div className="container-x relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 text-sm text-ink-500">
              <li>
                <Link to="/" className="transition hover:text-gold-700">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <Icon name="chevron-right" className="size-3.5" />
              </li>
              <li className="font-medium text-ink-900" aria-current="page">
                Sign In
              </li>
            </ol>
          </nav>

          <div className="reveal card mx-auto grid max-w-5xl overflow-hidden lg:grid-cols-2">
            <div className="p-6 sm:p-10 lg:p-12">
              <span className="grid size-12 place-items-center rounded-full bg-ink-950 text-gold-400">
                <Icon name="lock" className="size-6" />
              </span>
              <h1 id="signin-title" className="mt-6 text-3xl sm:text-4xl">
                Welcome back
              </h1>
              <p className="mt-2 text-ink-600">
                Sign in to view your orders, wishlist and private offers.
              </p>

              <form
                className="mt-8 space-y-5"
                data-auth-form="signin"
                noValidate
                onSubmit={submit}
              >
                <input
                  type="text"
                  name="_gotcha"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <div>
                  <label htmlFor="signin-email" className="field-label">
                    Email address
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-ink-400">
                      <Icon name="mail" className="size-5" />
                    </span>
                    <input
                      id="signin-email"
                      name="email"
                      type="email"
                      className="field !pl-12"
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      value={values.email}
                      onChange={set("email")}
                      {...fieldA11y("email", errors)}
                    />
                  </div>
                  <FieldError name="email" errors={errors} />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="signin-password" className="field-label !mb-1.5">
                      Password
                    </label>
                    <Link
                      to="/contact"
                      className="mb-1.5 text-sm font-medium text-gold-700 hover:text-gold-800 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <span className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-ink-400">
                      <Icon name="lock" className="size-5" />
                    </span>
                    <input
                      id="signin-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="field !px-12"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      minLength={8}
                      required
                      value={values.password}
                      onChange={set("password")}
                      {...fieldA11y("password", errors)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-3 grid w-9 place-items-center rounded-full text-ink-400 transition hover:text-ink-900"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      <span className={showPassword ? "hidden" : ""} data-icon-show>
                        <Icon name="eye" className="size-5" />
                      </span>
                      <span className={showPassword ? "" : "hidden"} data-icon-hide>
                        <Icon name="eye-off" className="size-5" />
                      </span>
                    </button>
                  </div>
                  <FieldError name="password" errors={errors} />
                </div>

                <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-600">
                  <input
                    type="checkbox"
                    name="remember"
                    className="size-4 rounded border-ink-300 accent-gold-600"
                    checked={values.remember}
                    onChange={set("remember")}
                  />
                  Keep me signed in on this device
                </label>

                <FormStatus status={status} />

                <button type="submit" className="btn btn-gold w-full !py-3.5">
                  Sign in <Icon name="arrow-right" className="size-4" />
                </button>
              </form>

              <div className="my-7 flex items-center gap-4 text-xs uppercase tracking-widest text-ink-400">
                <span className="h-px flex-1 bg-ink-100" /> or{" "}
                <span className="h-px flex-1 bg-ink-100" />
              </div>

              <Link to="/" className="btn btn-outline w-full">
                Continue shopping as a guest
              </Link>

              <p className="mt-8 text-center text-sm text-ink-600">
                New to Aurelia?{" "}
                <Link
                  to="/signup"
                  className="font-semibold text-gold-700 hover:text-gold-800 hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <aside
              className="relative hidden min-h-[34rem] lg:block"
              aria-label="Client testimonial"
            >
              <figure className="absolute inset-0">
                <img
                  src="/images/ring-flowers.jpg"
                  alt="Diamond ring in an open box surrounded by magenta flowers"
                  className="absolute inset-0 size-full object-cover"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/30 to-ink-950/10" />
                <figcaption className="absolute inset-x-0 bottom-0 p-10">
                  <span className="badge border border-gold-400/40 bg-gold-400/10 text-gold-300">
                    <Icon name="sparkles" className="size-3.5" /> Member benefits
                  </span>
                  <blockquote className="mt-4 font-serif text-2xl leading-snug text-white">
                    “Every piece arrived exactly as promised and the aftercare
                    has been wonderful.”
                  </blockquote>
                  <p className="mt-3 text-sm text-ink-300">
                    Ayesha B., client since <time dateTime="2021">2021</time>
                  </p>
                </figcaption>
              </figure>
            </aside>
          </div>

          <ul className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-3">
            {[
              {
                icon: "truck",
                title: "Track every order",
                text: "Live status from workshop to doorstep.",
              },
              {
                icon: "heart",
                title: "Save your wishlist",
                text: "Keep favourites across all devices.",
              },
              {
                icon: "gift",
                title: "Private previews",
                text: "Early access to new collections.",
              },
            ].map((b) => (
              <li
                key={b.title}
                className="reveal flex items-center gap-4 rounded-2xl border border-ink-100 bg-white/70 p-5"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-600">
                  <Icon name={b.icon} className="size-5" />
                </span>
                <p className="text-sm text-ink-700">
                  <strong className="block text-ink-900">{b.title}</strong>
                  {b.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
