import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import "@fontsource/grenze-gotisch/500.css";
import "@fontsource/grenze-gotisch/600.css";
import "@fontsource/grenze-gotisch/700.css";
import "@fontsource/lato/400.css";
import "@fontsource/lato/700.css";
import "./styles/global.css";
import { StoreProvider } from "./lib/store";
import { AnnouncementBar, BagDrawer, Footer, Header, WhatsAppButton } from "./components/Chrome";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductPage from "./pages/ProductPage";
import BlackEdition from "./pages/BlackEdition";
import { About, Lookbook, NotFound } from "./pages/Editorial";
import Contact from "./pages/Contact";
import PolicyPage from "./pages/Policies";

/** Black Edition gets its own black-dominant theme (guideline p.18); everything else is White/Obsidian. */
function Theme() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const black = pathname.startsWith("/black-edition");
    document.documentElement.dataset.theme = black ? "black" : "core";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", black ? "#0A0A0A" : "#FAFAF8");
  }, [pathname]);
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 60);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <StoreProvider>
        <Theme />
        <AnnouncementBar />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/black-edition" element={<BlackEdition />} />
            <Route path="/lookbook" element={<Lookbook />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            {["delivery", "returns", "privacy", "terms"].map((s) => (
              <Route key={s} path={`/${s}`} element={<PolicyPage slug={s} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <WhatsAppButton />
        <BagDrawer />
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
);
