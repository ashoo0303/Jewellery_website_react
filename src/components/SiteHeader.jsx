import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./Icons";
import { useCart } from "../context/CartContext";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/admin", label: "Admin" },
];

const iconBtn =
  "grid size-10 place-items-center rounded-full text-ink-700 transition hover:bg-gold-50 hover:text-gold-700 lg:size-11";

export default function SiteHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { count, openDrawer } = useCart();
  const headerRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerClass, setHeaderClass] = useState("");

  const onDarkPage = location.pathname === "/";

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const measure = () => {
      const hero = document.querySelector("#main > section");
      const darkLimit =
        onDarkPage && hero
          ? hero.offsetTop + hero.offsetHeight - header.offsetHeight
          : 8;
      return darkLimit;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const solid = y > measure();
      const classes = [];
      if (solid) classes.push("is-scrolled");
      if (!solid && onDarkPage) classes.push("is-on-dark");
      setHeaderClass(classes.join(" "));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [location.pathname, onDarkPage]);

  // Close mobile menu on navigation, Escape, or desktop breakpoint.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

  return (
    <>
      <aside className="bg-ink-950 text-xs text-ink-200" aria-label="Store announcements">
        <div className="container-x flex items-center justify-between gap-4 py-2">
          <p className="mx-auto flex items-center gap-2 sm:mx-0">
            <Icon name="truck" className="size-4 text-gold-400" />
            <span>Complimentary insured delivery on orders above Rs. 50,000</span>
          </p>
          <p className="hidden items-center gap-4 sm:flex">
            <a
              href="tel:+923001234567"
              className="flex items-center gap-1.5 hover:text-gold-300"
            >
              <Icon name="phone" className="size-3.5" /> +92 303 4427651
            </a>
            <span className="h-3 w-px bg-ink-700" aria-hidden="true" />
            <Link to="/contact" className="hover:text-gold-300">
              Book a private viewing
            </Link>
          </p>
        </div>
      </aside>

      <header
        id="site-header"
        ref={headerRef}
        className={`site-header sticky top-0 z-50 border-b border-transparent transition-[background-color,border-color,box-shadow] duration-300 ${headerClass}`}
      >
        <nav
          className="container-x flex h-16 items-center justify-between gap-3 lg:h-[4.5rem]"
          aria-label="Primary"
        >
          <NavLink
            to="/"
            end
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Aurelia Jewels home"
          >
            <span className="grid size-10 place-items-center rounded-full bg-gold-500 text-ink-950">
              <Icon name="gem" className="size-5" />
            </span>
            <span className="hidden font-serif text-xl font-semibold tracking-wide text-ink-900 sm:block">
              Aurelia<span className="text-gold-500"> Jewels</span>
            </span>
          </NavLink>

          <ul className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " is-active" : ""}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              className={`${iconBtn} hidden sm:grid`}
              aria-label="Search"
              onClick={() => navigate("/shop")}
            >
              <Icon name="search" className="size-5" />
            </button>
            <button
              type="button"
              id="cart-open"
              className={`${iconBtn} relative`}
              aria-label="Open shopping bag"
              onClick={openDrawer}
            >
              <Icon name="bag" className="size-5" />
              <span
                className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-gold-700 px-1 text-[11px] font-bold leading-5 text-white"
                hidden={count === 0}
              >
                {count}
              </span>
            </button>
            <NavLink
              to="/signin"
              className={iconBtn}
              aria-label="Sign in"
            >
              <Icon name="user" className="size-5" />
            </NavLink>
            <NavLink
              to="/contact"
              className={`${iconBtn} hidden sm:grid`}
              aria-label="Help"
            >
              <Icon name="help" className="size-5" />
            </NavLink>
            <button
              type="button"
              id="menu-toggle"
              className="grid size-11 place-items-center rounded-full border border-ink-200 bg-white text-ink-800 lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle navigation menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className={menuOpen ? "hidden" : "menu-open"}>
                <Icon name="menu" className="size-5" />
              </span>
              <span className={menuOpen ? "menu-close" : "menu-close hidden"}>
                <Icon name="x" className="size-5" />
              </span>
            </button>
          </div>
        </nav>

        <nav
          id="mobile-menu"
          className={`${menuOpen ? "" : "hidden "}border-t border-ink-100 bg-ivory lg:hidden`}
          aria-label="Mobile"
        >
          <ul className="container-x space-y-1 py-4">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `mobile-link${isActive ? " is-active" : ""}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="grid grid-cols-2 gap-3 pt-3">
              <Link to="/signin" className="btn btn-outline">
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-gold">
                Sign Up
              </Link>
            </li>
            <li className="mt-3 flex items-center justify-around border-t border-ink-100 pt-3">
              <button
                type="button"
                className={iconBtn}
                aria-label="Search"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/shop");
                }}
              >
                <Icon name="search" className="size-5" />
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label="Open shopping bag"
                onClick={() => {
                  setMenuOpen(false);
                  openDrawer();
                }}
              >
                <Icon name="bag" className="size-5" />
              </button>
              <Link
                to="/contact"
                className={iconBtn}
                aria-label="Help"
              >
                <Icon name="help" className="size-5" />
              </Link>
            </li>
          </ul>
        </nav>
      </header>
    </>
  );
}
