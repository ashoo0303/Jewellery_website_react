import { useEffect } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import SiteHeader from "./components/SiteHeader";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import { BackToTop, ToastRegion } from "./components/Overlays";
import { IconSprite } from "./components/Icons";
import { CounterObserver, RevealObserver } from "./components/Reveal";
import { ToastProvider } from "./context/ToastContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ProductsProvider } from "./context/ProductsContext";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Admin from "./pages/Admin";

const TITLES = {
  "/": "Aurelia Jewels | Handcrafted Gold, Diamond & Pearl Jewellery",
  "/shop": "Shop Jewellery | Aurelia Jewels",
  "/about": "About Us | Aurelia Jewels",
  "/contact": "Contact | Aurelia Jewels",
  "/signin": "Sign In | Aurelia Jewels",
  "/signup": "Create Account | Aurelia Jewels",
  "/admin": "Admin Panel | Aurelia Jewels",
};

function ScrollAndTitle() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      TITLES[location.pathname] || "Aurelia Jewels | Handcrafted Jewellery";
  }, [location.pathname, location.key]);
  return null;
}

function Shell() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-20 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-gold-500 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
      <CartDrawer />
      <ToastRegion />
      <BackToTop />
      <RevealObserver />
      <CounterObserver />
      <ScrollAndTitle />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <CartProvider>
          <WishlistProvider>
            <ProductsProvider>
              <IconSprite />
              <Shell />
            </ProductsProvider>
          </WishlistProvider>
        </CartProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
