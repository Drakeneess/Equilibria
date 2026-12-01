import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import ChristmasFooter from "./ChristmasFooter.jsx";
import ChristmasSections from "./ChristmasSections.jsx";
import ChristmasSound from "./ChristmasSound.jsx";

const lights = Array.from({ length: 18 }, (_, i) => ({
  x: 3 + i * 5.5,
  delay: -(i % 7) * 0.8,
}));
const particles = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37 + 9) % 96 + 2,
  y: (i * 19 + 13) % 85 + 5,
  delay: -(i % 9) * 1.3,
  duration: 8 + i % 7,
  size: 2 + i % 4,
}));
const ornaments = [
  { x: 11, length: 112, size: 55, tone: "gold", delay: -1 },
  { x: 21, length: 72, size: 34, tone: "wine", delay: -3, inner: true },
  { x: 79, length: 72, size: 34, tone: "wine", delay: -2, inner: true },
  { x: 89, length: 112, size: 55, tone: "gold", delay: -4 },
];

const snowflakes = Array.from({ length: 48 }, (_, i) => {
  const duration = 8 + (i * 7 % 11);
  return {
    x: (i * 37 + 11) % 97 + 1,
    duration,
    delay: -duration * ((i * 19 % 49) / 49),
    drift: (i % 2 ? 1 : -1) * (14 + i * 11 % 44),
    size: 2 + i * 7 % 5,
    opacity: 0.35 + (i * 3 % 7) * 0.09,
  };
});

// Match the quadratic wire path in the 1000 x 100 viewBox.
function wireY(x) {
  const t = (x % 25) / 25;
  return (25 + 2 * (70 - 25) * t * (1 - t)) / 10;
}

export default function ChristmasTheme() {
  const [hero, setHero] = useState(null);
  const [navbar, setNavbar] = useState(null);

  useEffect(() => {
    const resolveNodes = () => {
      setHero(document.querySelector(".stage-hero"));
      setNavbar(document.querySelector(".navbar-container"));
    };
    resolveNodes();
    const observer = new MutationObserver(resolveNodes);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hero || !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      hero.style.removeProperty("--christmas-x");
      hero.style.removeProperty("--christmas-y");
    };
    const move = (event) => {
      cancelAnimationFrame(frame);
      const { clientX, clientY } = event;
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        hero.style.setProperty("--christmas-x", Math.max(0, Math.min(100, (clientX - bounds.left) / bounds.width * 100)) + "%");
        hero.style.setProperty("--christmas-y", Math.max(0, Math.min(100, (clientY - bounds.top) / bounds.height * 100)) + "%");
      });
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [hero]);

  return (
    <>
      {hero && createPortal(
        <div className="christmas-hero-decor" aria-hidden="true">
          <div className="christmas-glow" />
          <svg className="christmas-light-wire" viewBox="0 0 1000 100" preserveAspectRatio="none">
            <path d="M0 25 Q125 70 250 25 Q375 70 500 25 Q625 70 750 25 Q875 70 1000 25" />
          </svg>
          {lights.map((light, i) => (
            <span key={i} className="christmas-light" style={{
              left: light.x + "%", top: wireY(light.x) + "%",
              animationDelay: light.delay + "s",
            }} />
          ))}
          {ornaments.map((item, i) => (
            <span key={i} className={"christmas-ornament christmas-ornament--" + item.tone + (item.inner ? " christmas-ornament--inner" : "")}
              style={{ left: item.x + "%", "--length": item.length + "px",
                "--size": item.size + "px", animationDelay: item.delay + "s" }}>
              <span />
            </span>
          ))}
          <div className="christmas-snow">
            {snowflakes.map((flake, i) => (
              <span key={i} className="christmas-snow-track" style={{
                left: flake.x + "%",
                "--snow-size": flake.size + "px",
                "--snow-drift": flake.drift + "px",
                "--snow-opacity": flake.opacity,
                animationDuration: flake.duration + "s",
                animationDelay: flake.delay + "s",
              }}><span className="christmas-snowflake" /></span>
            ))}
          </div>
          {particles.map((p, i) => (
            <span key={i} className="christmas-particle" style={{
              left: p.x + "%", top: p.y + "%", "--particle-size": p.size + "px",
              animationDelay: p.delay + "s", animationDuration: p.duration + "s",
            }} />
          ))}
        </div>, hero)}
      {navbar && createPortal(
        <div className="christmas-nav-decor" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} style={{ left: (5 + i * 8.2) + "%", animationDelay: -(i % 5) * 0.9 + "s" }} />
          ))}
        </div>, navbar)}
      <ChristmasSections />
      <ChristmasFooter />
      <ChristmasSound />
    </>
  );
}
