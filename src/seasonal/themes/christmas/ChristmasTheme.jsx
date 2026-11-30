import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const lights = Array.from({ length: 18 }, (_, i) => ({
  x: 3 + i * 5.5, y: 6 + Math.sin(i * 0.65) * 3,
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
  { x: 10, length: 115, size: 55, tone: "gold", delay: -1 },
  { x: 19, length: 71, size: 34, tone: "wine", delay: -3 },
  { x: 82, length: 85, size: 41, tone: "wine", delay: -2 },
  { x: 91, length: 140, size: 66, tone: "gold", delay: -4 },
];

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
            <path d="M0 25 Q125 92 250 33 T500 33 T750 33 T1000 25" />
          </svg>
          {lights.map((light, i) => (
            <span key={i} className="christmas-light" style={{
              left: light.x + "%", top: (3.3 + 3.2 * Math.sin(light.x * Math.PI / 25) ** 2) + "%",
              animationDelay: light.delay + "s",
            }} />
          ))}
          {ornaments.map((item, i) => (
            <span key={i} className={"christmas-ornament christmas-ornament--" + item.tone}
              style={{ left: item.x + "%", "--length": item.length + "px",
                "--size": item.size + "px", animationDelay: item.delay + "s" }}>
              <span />
            </span>
          ))}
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
    </>
  );
}
