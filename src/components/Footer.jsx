import { Link, NavLink } from "react-router-dom";
import { Icon } from "./Icons";

const SOCIAL = [
  { label: "Aurelia Jewels on Instagram", icon: "instagram", href: "https://www.instagram.com/" },
  { label: "Aurelia Jewels on Facebook", icon: "facebook", href: "https://www.facebook.com/" },
  { label: "Aurelia Jewels on Pinterest", icon: "pinterest", href: "https://www.pinterest.com/" },
];

const EXPLORE = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/admin", label: "Admin" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
  { to: "/signin", label: "Sign In" },
  { to: "/signup", label: "Sign Up" },
];

const CATEGORIES = [
  { to: "/shop?category=rings", label: "Rings" },
  { to: "/shop?category=necklaces", label: "Necklaces" },
  { to: "/shop?category=earrings", label: "Earrings" },
  { to: "/shop?category=bracelets", label: "Bracelets" },
  { to: "/shop", label: "All products" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-ink-950 text-ink-300">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Aurelia Jewels home">
            <span className="grid size-10 place-items-center rounded-full bg-gold-500 text-ink-950">
              <Icon name="gem" className="size-5" />
            </span>
            <span className="font-serif text-xl font-semibold tracking-wide text-white">
              Aurelia<span className="text-gold-400"> Jewels</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Handcrafted gold, diamond and pearl jewellery, designed for the
            moments you will remember for a lifetime.
          </p>
          <ul className="mt-6 flex items-center gap-3">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid size-10 place-items-center rounded-full border border-ink-700 text-ink-200 transition hover:border-gold-400 hover:text-gold-300"
                  aria-label={s.label}
                >
                  <Icon name={s.icon} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav className="lg:col-span-2" aria-label="Pages">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] !text-white">
            Explore
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            {EXPLORE.map((item) => (
              <li key={item.to + item.label}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className="transition hover:text-gold-300"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="lg:col-span-2" aria-label="Shop categories">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] !text-white">
            Shop
          </h2>
          <ul className="mt-5 space-y-3 text-sm">
            {CATEGORIES.map((item) => (
              <li key={item.label}>
                <Link to={item.to} className="transition hover:text-gold-300">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic lg:col-span-4">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] !text-white">
            Visit &amp; contact
          </h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <Icon name="pin" className="size-5 shrink-0 text-gold-400" />
              <span>
                118 Heritage Arcade, Gulberg III,
                <br />
                Lahore 54660, Pakistan
              </span>
            </li>
            <li className="flex gap-3">
              <Icon name="phone" className="size-5 shrink-0 text-gold-400" />
              <a href="tel:+923001234567" className="transition hover:text-gold-300">
                +92 303 4427651
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="mail" className="size-5 shrink-0 text-gold-400" />
              <a
                href="mailto:ayeshababar941@gmail.com"
                className="transition hover:text-gold-300"
              >
                ayeshababar941@gmail.com
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="clock" className="size-5 shrink-0 text-gold-400" />
              <span>
                Mon–Sat: 11:00 – 20:00
                <br />
                Sunday: by appointment
              </span>
            </li>
          </ul>
        </address>
      </div>

      <div className="border-t border-ink-800">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs sm:flex-row">
          <p>&copy; {year} Aurelia Jewels. All rights reserved.</p>
          <p className="flex items-center gap-2">
            <Icon name="shield" className="size-4 text-gold-400" /> Hallmarked
            gold · Certified diamonds · Secure checkout
          </p>
        </div>
      </div>
    </footer>
  );
}
