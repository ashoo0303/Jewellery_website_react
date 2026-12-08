import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "../components/Icons";
import { FormStatus, FieldError, fieldA11y } from "../components/Forms";
import { EMAIL_PATTERN } from "../lib/utils";

const EMPTY = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  password: "",
  confirm_password: "",
  terms: false,
  newsletter: true,
};

const RULES = {
  length: (v) => v.length >= 8,
  case: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  number: (v) => /\d/.test(v),
  symbol: (v) => /[^A-Za-z0-9]/.test(v),
};

const LEVELS = [
  { text: "Too weak", bar: "bg-red-500", color: "text-red-600" },
  { text: "Fair", bar: "bg-orange-400", color: "text-orange-600" },
  { text: "Good", bar: "bg-amber-400", color: "text-amber-600" },
  { text: "Strong", bar: "bg-emerald-500", color: "text-emerald-600" },
];
const ALL_BAR_COLORS = LEVELS.map((l) => l.bar);
const ALL_TEXT_COLORS = LEVELS.map((l) => l.color);

function isStrong(v) {
  return (
    v.length >= 8 && /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v)
  );
}

function validateField(name, values) {
  const v = values[name];
  switch (name) {
    case "first_name":
    case "last_name":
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
    case "password":
      if (!v) return "This field is required.";
      if (v && !isStrong(v))
        return "Use 8+ characters with upper & lower case letters and a number.";
      return "";
    case "confirm_password":
      if (!v) return "This field is required.";
      if (v && v !== values.password) return "Passwords do not match.";
      return "";
    case "terms":
      if (!v) return "Please tick this box to continue.";
      return "";
    default:
      return "";
  }
}

export default function SignUp() {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const rules = useMemo(() => {
    const passed = Object.entries(RULES).map(([name, test]) => [
      name,
      test(values.password),
    ]);
    return passed;
  }, [values.password]);

  const score = rules.filter(([, ok]) => ok).length;
  const levelIndex = Math.max(score - 1, 0);
  const activeLevel = LEVELS[levelIndex];

  const set = (name) => (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Live revalidation only for fields already showing an error.
    setErrors((prev) => {
      const next = { ...prev };
      const names = [name];
      if (name === "password") names.push("confirm_password");
      names.forEach((n) => {
        if (!prev[n]) return;
        const msg = validateField(n, { ...values, [name]: value });
        if (msg) next[n] = msg;
        else delete next[n];
      });
      return next;
    });
  };

  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (new FormData(form).get("_gotcha")) {
      form.reset();
      return;
    }
    const nextErrors = {};
    [
      "first_name",
      "last_name",
      "email",
      "phone",
      "password",
      "confirm_password",
      "terms",
    ].forEach((name) => {
      const msg = validateField(name, values);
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

  const RULE_LABELS = {
    length: "8+ characters",
    case: "Upper & lower case",
    number: "A number",
    symbol: "A symbol",
  };

  return (
    <main id="main" className="bg-sand">
      <section
        className="relative overflow-hidden py-10 sm:py-14 lg:py-16"
        aria-labelledby="signup-title"
      >
        <div
          className="pointer-events-none absolute -right-32 top-0 size-96 rounded-full bg-gold-200/50 blur-3xl"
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
                Sign Up
              </li>
            </ol>
          </nav>

          <div className="reveal card mx-auto grid max-w-6xl overflow-hidden lg:grid-cols-12">
            <aside
              className="relative hidden bg-ink-950 lg:order-first lg:col-span-5 lg:block"
              aria-label="Account benefits"
            >
              <figure className="absolute inset-0">
                <img
                  src="/images/jewelry-set-green-2.jpg"
                  alt="Gold jewellery set displayed on velvet stands"
                  className="absolute inset-0 size-full object-cover opacity-50"
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/20" />
              </figure>
              <div className="relative flex h-full flex-col justify-end p-10">
                <span className="badge self-start border border-gold-400/40 bg-gold-400/10 text-gold-300">
                  <Icon name="sparkles" className="size-3.5" /> Join the Aurelia
                  circle
                </span>
                <h2 className="mt-4 font-serif text-3xl leading-tight !text-white">
                  Your account, your private jewellery box
                </h2>
                <ul className="mt-8 space-y-4 text-sm text-ink-200">
                  {[
                    "Welcome gift on your first order",
                    "Save favourites and build wishlists",
                    "Birthday and anniversary reminders",
                    "Free lifetime cleaning and care",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold-500 text-white">
                        <Icon name="check" className="size-3.5" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                  <div className="flex -space-x-2">
                    <span className="grid size-9 place-items-center rounded-full border-2 border-ink-950 bg-gold-500 text-xs font-semibold text-ink-950">
                      AK
                    </span>
                    <span className="grid size-9 place-items-center rounded-full border-2 border-ink-950 bg-gold-300 text-xs font-semibold text-ink-950">
                      HR
                    </span>
                    <span className="grid size-9 place-items-center rounded-full border-2 border-ink-950 bg-gold-200 text-xs font-semibold text-ink-950">
                      SM
                    </span>
                  </div>
                  <p className="text-xs text-ink-300">
                    Join 48,000+ happy clients
                  </p>
                </div>
              </div>
            </aside>

            <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
              <span className="grid size-12 place-items-center rounded-full bg-ink-950 text-gold-400">
                <Icon name="user" className="size-6" />
              </span>
              <h1 id="signup-title" className="mt-6 text-3xl sm:text-4xl">
                Create your account
              </h1>
              <p className="mt-2 text-ink-600">
                It takes less than a minute. No payment details required.
              </p>

              <form
                className="mt-8 space-y-5"
                data-auth-form="signup"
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
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-first" className="field-label">
                      First name
                    </label>
                    <input
                      id="signup-first"
                      name="first_name"
                      type="text"
                      className="field"
                      placeholder="Ayesha"
                      autoComplete="given-name"
                      minLength={2}
                      required
                      value={values.first_name}
                      onChange={set("first_name")}
                      {...fieldA11y("first_name", errors)}
                    />
                    <FieldError name="first_name" errors={errors} />
                  </div>
                  <div>
                    <label htmlFor="signup-last" className="field-label">
                      Last name
                    </label>
                    <input
                      id="signup-last"
                      name="last_name"
                      type="text"
                      className="field"
                      placeholder="Babar"
                      autoComplete="family-name"
                      minLength={2}
                      required
                      value={values.last_name}
                      onChange={set("last_name")}
                      {...fieldA11y("last_name", errors)}
                    />
                    <FieldError name="last_name" errors={errors} />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="signup-email" className="field-label">
                      Email address
                    </label>
                    <input
                      id="signup-email"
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
                  <div>
                    <label htmlFor="signup-phone" className="field-label">
                      Phone{" "}
                      <span className="font-normal text-ink-400">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="signup-phone"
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
                </div>

                <div>
                  <label htmlFor="signup-password" className="field-label">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="field !pr-12"
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={values.password}
                      onChange={set("password")}
                      {...fieldA11y("password", errors)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-3 grid w-9 place-items-center rounded-full text-ink-400 transition hover:text-ink-900"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? (
                        <Icon name="eye-off" className="size-5" />
                      ) : (
                        <Icon name="eye" className="size-5" />
                      )}
                    </button>
                  </div>
                  <FieldError name="password" errors={errors} />

                  <div className="mt-3" data-strength-meter>
                    <div className="flex gap-1.5" aria-hidden="true">
                      {Array.from({ length: 4 }, (_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            values.password && i < score
                              ? activeLevel.bar
                              : "bg-ink-100"
                          }`}
                        />
                      ))}
                    </div>
                    <p
                      className={`mt-2 text-xs font-medium ${
                        values.password ? activeLevel.color : "text-ink-500"
                      }`}
                      aria-live="polite"
                    >
                      Password strength:{" "}
                      {values.password
                        ? activeLevel.text
                        : "enter a password"}
                    </p>
                    <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                      {rules.map(([name, passed]) => (
                        <li
                          key={name}
                          className={`flex items-center gap-1.5 ${
                            passed ? "text-emerald-600" : "text-ink-500"
                          }`}
                        >
                          <Icon
                            name="check"
                            className={`size-3.5 ${passed ? "" : "opacity-30"}`}
                          />
                          {RULE_LABELS[name]}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="field-label">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-confirm"
                      name="confirm_password"
                      type={showConfirm ? "text" : "password"}
                      className="field !pr-12"
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      required
                      value={values.confirm_password}
                      onChange={set("confirm_password")}
                      {...fieldA11y("confirm_password", errors)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-3 grid w-9 place-items-center rounded-full text-ink-400 transition hover:text-ink-900"
                      aria-label={
                        showConfirm ? "Hide password" : "Show password"
                      }
                      aria-pressed={showConfirm}
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? (
                        <Icon name="eye-off" className="size-5" />
                      ) : (
                        <Icon name="eye" className="size-5" />
                      )}
                    </button>
                  </div>
                  <FieldError name="confirm_password" errors={errors} />
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-600">
                    <input
                      type="checkbox"
                      name="terms"
                      className="mt-0.5 size-4 rounded border-ink-300 accent-gold-600"
                      required
                      checked={values.terms}
                      onChange={set("terms")}
                      {...fieldA11y("terms", errors)}
                    />
                    <span>
                      I agree to the Terms of Service and acknowledge the
                      Privacy Policy.
                    </span>
                  </label>
                  <FieldError name="terms" errors={errors} />
                  <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-600">
                    <input
                      type="checkbox"
                      name="newsletter"
                      className="mt-0.5 size-4 rounded border-ink-300 accent-gold-600"
                      checked={values.newsletter}
                      onChange={set("newsletter")}
                    />
                    <span>
                      Send me news about new collections and private offers.
                    </span>
                  </label>
                </div>

                <FormStatus status={status} />

                <button type="submit" className="btn btn-gold w-full !py-3.5">
                  Create account{" "}
                  <Icon name="arrow-right" className="size-4" />
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-ink-600">
                Already have an account?{" "}
                <Link
                  to="/signin"
                  className="font-semibold text-gold-700 hover:text-gold-800 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
