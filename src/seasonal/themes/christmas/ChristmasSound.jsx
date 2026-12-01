import { useEffect, useRef, useState } from "react";

// Original, synthesized festive effects. No music tracks, network requests or autoplay.
const cues = {
  welcome: [[659.25, 0, .55], [783.99, .13, .55], [1046.5, .28, .72]],
  navigation: [[880, 0, .38], [1174.66, .08, .42]],
  discovery: [[587.33, 0, .4], [880, .1, .48], [1174.66, .19, .54]],
  sparkle: [[1046.5, 0, .35], [1567.98, .09, .42]],
};

function chime(ctx, bus, name) {
  const start = ctx.currentTime + .015;
  for (const [frequency, offset, duration] of cues[name]) {
    const at = start + offset;
    // A restrained, bell-like fundamental with two quickly decaying overtones.
    for (const [ratio, level, decay] of [[1, .24, 1], [2.01, .045, .55], [3.02, .018, .32]]) {
      const oscillator = ctx.createOscillator();
      const envelope = ctx.createGain();
      const end = at + duration * decay;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(.0001, at);
      envelope.gain.exponentialRampToValueAtTime(level, at + .012);
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      oscillator.connect(envelope);
      envelope.connect(bus);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(at);
      oscillator.stop(end + .02);
    }
  }
}

export default function ChristmasSound() {
  const [enabled, setEnabled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audio = useRef(null);
  const active = useRef(false);
  const generation = useRef(0);
  const lastSound = useRef(0);

  const play = (name) => {
    const engine = audio.current;
    if (!active.current || !engine || engine.ctx.state !== "running" || document.hidden) return;
    const now = performance.now();
    if (now - lastSound.current < 650) return;
    lastSound.current = now;
    chime(engine.ctx, engine.bus, name);
  };

  async function toggle() {
    if (active.current) {
      generation.current += 1;
      active.current = false;
      setEnabled(false);
      const engine = audio.current;
      if (engine && engine.ctx.state !== "closed") {
        engine.bus.gain.cancelScheduledValues(engine.ctx.currentTime);
        engine.bus.gain.setTargetAtTime(0, engine.ctx.currentTime, .015);
      }
      return;
    }
    const token = ++generation.current;
    try {
      if (!audio.current) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) { setUnavailable(true); return; }
        const ctx = new Audio();
        const bus = ctx.createGain();
        bus.gain.value = 0;
        bus.connect(ctx.destination);
        audio.current = { ctx, bus };
      }
      const engine = audio.current;
      // Browser audio policies require an explicit user gesture.
      await engine.ctx.resume();
      if (token !== generation.current || audio.current !== engine) return;
      engine.bus.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.bus.gain.setTargetAtTime(.075, engine.ctx.currentTime, .02);
      active.current = true;
      setEnabled(true);
      lastSound.current = performance.now();
      chime(engine.ctx, engine.bus, "welcome");
    } catch {
      if (token === generation.current) {
        active.current = false;
        setEnabled(false);
        setUnavailable(true);
      }
    }
  }

  useEffect(() => {
    const onClick = (event) => {
      if (!event.isTrusted || !(event.target instanceof Element) || !active.current) return;
      const target = event.target;
      if (target.closest(".christmas-sound-control, input, textarea, select, [contenteditable], .whatsapp-form, .leaflet-container")) return;
      if (target.closest(".brand-panel")) play("sparkle");
      else if (target.closest(".nav-link, .nav-brand, .hero-btn-primary, .hero-btn-secondary")) play("navigation");
      else if (target.closest(".service-tab, .service-card, .mag-card, .about-card, .event-card, .ceo-exp-btn")) play("discovery");
    };
    const onVisibility = () => {
      const engine = audio.current;
      if (!engine || engine.ctx.state === "closed") return;
      engine.bus.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.bus.gain.setTargetAtTime(document.hidden || !active.current ? 0 : .075, engine.ctx.currentTime, .015);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      generation.current += 1;
      active.current = false;
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisibility);
      const engine = audio.current;
      audio.current = null;
      if (engine && engine.ctx.state !== "closed") {
        engine.bus.disconnect();
        engine.ctx.close().catch(() => {});
      }
    };
  }, []);

  if (unavailable) return null;
  return (
    <button type="button" className="christmas-sound-control" aria-pressed={enabled}
      aria-label={enabled ? "Silenciar sonidos navideños" : "Activar sonidos navideños"}
      onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3z"/>
        {enabled ? <><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/></> : <path d="m16 9 5 6m0-6-5 6"/>}
      </svg>
      <span>{enabled ? "Sonidos activos" : "Sonidos navideños"}</span>
    </button>
  );
}
