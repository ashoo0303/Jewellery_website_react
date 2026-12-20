import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ProductsProvider } from "./context/ProductsContext";
import { ToastProvider } from "./context/ToastContext";
import { IconSprite } from "./components/Icons";
import { ToastRegion } from "./components/Overlays";
import Admin from "./pages/Admin";

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ProductsProvider>
          <IconSprite />
          <Routes>
            <Route path="/" element={<Admin />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Admin />} />
          </Routes>
          <ToastRegion />
        </ProductsProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
