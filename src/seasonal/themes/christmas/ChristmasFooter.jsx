import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function ChristmasFooter() {
  const [footer, setFooter] = useState(null);
  useEffect(() => {
    const resolve = () => setFooter(document.querySelector(".footer"));
    resolve();
    const observer = new MutationObserver(resolve);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  if (!footer) return null;
  return createPortal(
    <div className="christmas-footer-greeting">
      <div className="christmas-footer-stars" aria-hidden="true"><span/><span/><span/></div>
      <strong>¡Felices fiestas!</strong>
      <p>Que esta Navidad esté llena de bienestar, movimiento y momentos de equilibrio. Con cariño, el equipo de Equilibria.</p>
    </div>, footer
  );
}
