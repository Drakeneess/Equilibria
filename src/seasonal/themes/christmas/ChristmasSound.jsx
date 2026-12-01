import { useEffect, useRef, useState } from "react";
import { NOTE, nextCarol } from "./christmasCarols.js";

// Original physical-model-style bell synthesis and traditional public-domain melodies.
// Each strike has a metallic transient and inharmonic resonances, rather than a UI beep.
const VOLUME = .24;
const ROOM_TAIL = .34;
const noiseCache = new WeakMap();
const beatSeconds = (bpm) => 60 / bpm;

function noiseBuffer(ctx) {
  if (noiseCache.has(ctx)) return noiseCache.get(ctx);
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .045), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 27391;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = (seed / 4294967296 * 2 - 1) * Math.exp(-i / (ctx.sampleRate * .008));
  }
  noiseCache.set(ctx, buffer);
  return buffer;
}

// Shared acoustic room and gentle peak compression for all sound effects.
function createAudioEngine(Audio) {
  const ctx = new Audio();
  const bus = ctx.createGain();
  const master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -18;
  limiter.knee.value = 12;
  limiter.ratio.value = 5;
  limiter.attack.value = .004;
  limiter.release.value = .16;
  const warmth = ctx.createBiquadFilter();
  warmth.type = "lowpass";
  warmth.frequency.value = 6400;
  bus.connect(warmth).connect(limiter);
  // Two quiet, filtered room reflections; no feedback or perpetual reverb.
  for (const [seconds, level] of [[.085, .10], [.19, .055]]) {
    const delay = ctx.createDelay(.3);
    delay.delayTime.value = seconds;
    const wet = ctx.createGain();
    wet.gain.value = level;
    warmth.connect(delay).connect(wet).connect(limiter);
  }
  limiter.connect(master).connect(ctx.destination);
  return { ctx, bus, master };
}

function strike(ctx, bus, at, frequency, duration, intensity = 1, kind = "bell") {
  // Equalize perceived loudness across the register, keeping high bells gentle.
  intensity *= Math.min(1.12, Math.max(.72, Math.pow(660 / frequency, .17)));
  const modes = kind === "sleigh"
    ? [[1, .17, .15], [1.27, .10, .085], [1.64, .08, .09], [2.12, .05, .07], [2.83, .025, .045]]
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
  gain.gain.value = intensity * (kind === "sleigh" ? .14 : .085);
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
  for (const [index, [note, length]] of notes.entries()) {
    const duration = .58 + length * beat * .85;
    const accent = index === 0 ? 1.06 : [1, .94, 1.02, .96][index % 4];
    if (note) {
      strike(ctx, bus, time, NOTE[note], duration, strength * accent);
      tail = Math.max(tail, time + duration * .78 + .02);
    }
    time += length * beat;
  }
  return { end: time, tail: Math.max(time, tail) };
}

function cooldown(ctx, end) {
  return Math.ceil((end - ctx.currentTime + ROOM_TAIL) * 1000);
}

function chime(ctx, bus, name, rotation) {
  const start = ctx.currentTime + .018;
  switch (name) {
    case "welcome":
    case "discovery": {
      const carol = nextCarol(rotation);
      const leadIn = name === "welcome" ? .48 : .05;
      if (name === "welcome") sleigh(ctx, bus, start, .55, 3);
      const phrase = melody(ctx, bus, start + leadIn, carol.notes, carol.bpm, .67);
      // A quiet sleigh flourish only after the phrase, never over its melody.
      if (name === "welcome") sleigh(ctx, bus, phrase.end + .05, .40, 2);
      return cooldown(ctx, Math.max(phrase.tail, phrase.end + (name === "welcome" ? .42 : 0)));
    }
    case "navigation":
      sleigh(ctx, bus, start, .62, 3);
      return cooldown(ctx, start + .55);
    case "sparkle":
      strike(ctx, bus, start, NOTE.C5, 1.35, .67);
      strike(ctx, bus, start + .22, NOTE.G5, 1.15, .60);
      sleigh(ctx, bus, start + .25, .36, 2);
      return cooldown(ctx, start + 1.13);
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
  const rotation = useRef({ remaining: [], last: -1 });

  const play = (name) => {
    const engine = audio.current;
    if (!active.current || !engine || engine.ctx.state !== "running" || document.hidden) return;
    const now = performance.now();
    if (now < nextSoundAt.current) return;
    nextSoundAt.current = now + chime(engine.ctx, engine.bus, name, rotation.current);
  };

  async function toggle() {
    if (active.current) {
      generation.current += 1;
      active.current = false;
      setEnabled(false);
      const engine = audio.current;
      if (engine && engine.ctx.state !== "closed") {
        engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
        engine.master.gain.setTargetAtTime(0, engine.ctx.currentTime, .015);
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
        audio.current = createAudioEngine(Audio);
      }
      const engine = audio.current;
      // Browser audio policies require an explicit user gesture.
      await engine.ctx.resume();
      if (token !== generation.current || audio.current !== engine) return;
      engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.master.gain.setTargetAtTime(VOLUME, engine.ctx.currentTime, .02);
      active.current = true;
      setEnabled(true);
      nextSoundAt.current = performance.now() + chime(engine.ctx, engine.bus, "welcome", rotation.current);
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
      engine.master.gain.cancelScheduledValues(engine.ctx.currentTime);
      engine.master.gain.setTargetAtTime(document.hidden || !active.current ? 0 : VOLUME, engine.ctx.currentTime, .015);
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
        engine.master.disconnect();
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
