import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import ChristmasScene from "./ChristmasScene.jsx";

const targets = [
  ["trust", ".trustbar-container"],
  ["ceo", ".ceo-header"],
  ["services", ".services-header"],
  ["technology", ".technology-header"],
  ["about", ".about-header"],
  ["events", ".event-header"],
  ["contact", ".contact-header"],
  ["promo", ".promo-header"],
];

export default function ChristmasSections() {
  const [nodes, setNodes] = useState([]);
  useEffect(() => {
    let frame = 0;
    const resolve = () => {
      frame = 0;
      const next = targets.map(([type, selector]) => ({ type, node: document.querySelector(selector) }));
      setNodes(prev => prev.length === next.length && prev.every((item, i) => item.node === next[i].node) ? prev : next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(resolve); };
    resolve();
    const observer = new MutationObserver(schedule);
    observer.observe(document.getElementById("root") || document.body, { childList: true, subtree: true });
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return nodes.map(({ type, node }) => node ? createPortal(<ChristmasScene type={type}/>, node, type) : null);
}
