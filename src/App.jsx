import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "flag-icons/css/flag-icons.min.css";

import Home from "./pages/Home";
import EventoDetalle from "./pages/EventoDetalle";
import Legal from "./pages/Legal";
import Privacidad from "./pages/Privacidad";
import Terminos from "./pages/Terminos";
import SeasonalLayer from "./seasonal/SeasonalLayer";

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    const url = new URL(pathname.replace(/\/$/, "") || "/", "https://www.equilibria.cloud").href;
    canonical?.setAttribute("href", url);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
  }, [pathname]);
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/eventos/:slug" element={<EventoDetalle />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />
      </Routes>

      <SeasonalLayer />
    </>
  );
}

export default App;
