import { useEffect, useRef, useState } from "react";

// Original physical-model-style bell synthesis and traditional public-domain melodies.
// Each strike has a metallic transient and inharmonic resonances, rather than a UI beep.
const NOTE = { C5: 523.251, D5: 587.330, E5: 659.255, F5: 698.456, G5: 783.991, A4: 440, B4: 493.883, G4: 391.995 };
const VOLUME = .24;
const TEMPO = { welcome: 110, discovery: 104 };
const beatSeconds = (bpm) => 60 / bpm;

function noiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .045), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 27391;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = (seed / 4294967296 * 2 - 1) * Math.exp(-i / (ctx.sampleRate * .008));
  }
  return buffer;
}

function strike(ctx, bus, at, frequency, duration, intensity = 1, kind = "bell") {
  const modes = kind === "sleigh"
    ? [[1, .16, .13], [1.27, .12, .075], [1.64, .10, .085], [2.12, .08, .06], [2.83, .045, .042]]
    : [[1, .30, .78], [2, .065, .42], [2.39, .10, .32], [3.01, .075, .28], [4.18, .032, .15], [5.43, .022, .09]];
  for (const [ratio, amplitude, ring] of modes) {
    const end = at + Math.max(.045, duration * ring);
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency * ratio;
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(amplitude * intensity, at + .003);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(gain).connect(bus);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(at);
    oscillator.stop(end + .005);
  }
  const impact = ctx.createBufferSource();
  impact.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = kind === "sleigh" ? 4100 : 3200;
  filter.Q.value = .8;
  const gain = ctx.createGain();
  gain.gain.value = intensity * (kind === "sleigh" ? .21 : .10);
  impact.connect(filter).connect(gain).connect(bus);
  impact.onended = () => { impact.disconnect(); filter.disconnect(); gain.disconnect(); };
  impact.start(at);
}

// A small handful of bells on a moving sleigh, with uneven mechanical strikes.
function sleigh(ctx, bus, start, strength = .75, count = 3) {
  for (let i = 0; i < count; i++) {
    const at = start + i * .19;
    strike(ctx, bus, at, [1540, 1825, 1680, 1940][i % 4], .85, strength, "sleigh");
    strike(ctx, bus, at + .024, [2130, 1950, 2370][i % 3], .55, strength * .55, "sleigh");
  }
}

function melody(ctx, bus, start, notes, bpm, strength) {
  const beat = beatSeconds(bpm);
  let time = start;
  let tail = start;
  for (const [note, length] of notes) {
    const duration = .58 + length * beat * .85;
    if (note) {
      strike(ctx, bus, time, NOTE[note], duration, strength);
      tail = Math.max(tail, time + duration * .78 + .02);
    }
    time += length * beat;
  }
  return { end: time, tail: Math.max(time, tail) };
}

function cooldown(ctx, end) {
  return Math.ceil((end - ctx.currentTime + .12) * 1000);
}

function chime(ctx, bus, name) {
  const start = ctx.currentTime + .018;
  switch (name) {
    case "welcome": {
      // Opening phrase of the chorus of Jingle Bells (1857, public domain).
      sleigh(ctx, bus, start, .7, 3);
      const phrase = melody(ctx, bus, start + .48, [
        ["E5", 1], ["E5", 1], ["E5", 2],
        ["E5", 1], ["E5", 1], ["E5", 2],
        ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", .5], ["E5", 2],
      ], TEMPO.welcome, .67);
      sleigh(ctx, bus, phrase.end + .05, .48, 2);
      return cooldown(ctx, Math.max(phrase.tail, phrase.end + .42));
    }
    case "navigation":
      sleigh(ctx, bus, start, .72, 3);
      return 820;
    case "discovery": {
      // Traditional We Wish You a Merry Christmas opening phrase.
      const phrase = melody(ctx, bus, start, [["G4", 1], ["C5", 1], ["C5", .5], ["D5", .5], ["C5", .5], ["B4", .5], ["A4", 1.5]], TEMPO.discovery, .65);
      return cooldown(ctx, phrase.tail);
    }
    case "sparkle":
      strike(ctx, bus, start, NOTE.C5, 1.35, .8);
      strike(ctx, bus, start + .22, NOTE.G5, 1.15, .65);
      sleigh(ctx, bus, start + .25, .48, 2);
      return 1350;
    default:
      return 650;
  }
}

export default function ChristmasSound() {
  const [enabled, setEnabled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const audio = useRef(null);
  const active = useRef(false);
  const generation = useRef(0);
  const nextSoundAt = useRef(0);

  const play = (name) => {
    const engine = audio.current;
    if (!active.current || !engine || engine.ctx.state !== "running" || document.hidden) return;
    const now = performance.now();
    if (now < nextSoundAt.current) return;
    nextSoundAt.current = now + chime(engine.ctx, engine.bus, name);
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
      audio.current = null;
      if (engine && engine.ctx.state !== "closed") engine.ctx.close().catch(() => {});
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
      engine.bus.gain.setTargetAtTime(VOLUME, engine.ctx.currentTime, .02);
      active.current = true;
      setEnabled(true);
      nextSoundAt.current = performance.now() + chime(engine.ctx, engine.bus, "welcome");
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
      engine.bus.gain.setTargetAtTime(document.hidden || !active.current ? 0 : VOLUME, engine.ctx.currentTime, .015);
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
