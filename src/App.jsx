import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "flag-icons/css/flag-icons.min.css";

import Home from "./pages/Home";
const EventoDetalle = lazy(() => import("./pages/EventoDetalle"));
const Legal = lazy(() => import("./pages/Legal"));
const Privacidad = lazy(() => import("./pages/Privacidad"));
const Terminos = lazy(() => import("./pages/Terminos"));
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
      <Suspense fallback={<p role="status" style={{padding:"2rem"}}>Cargando página…</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/eventos/:slug" element={<EventoDetalle />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />
      </Routes>
      </Suspense>

      <SeasonalLayer />
    </>
  );
}

export default App;
