import { useSyncExternalStore } from "react";
import { ScrollTrigger } from "./scroll";

/*
 * Site sound: an optional background track and a few short effects.
 *
 * Sound is off until the visitor turns it on with the toggle in the header
 * (browsers block audio before a gesture anyway); the choice is remembered.
 *
 * The effects are synthesised with the Web Audio API from filtered noise and
 * a few oscillators, so there are no effect files to license or download.
 *
 * The background music is a short playlist from client/public/audio, played
 * one track after another on repeat. If a file is missing it is skipped, and
 * the toggle still works for the effects.
 */

export const PLAYLIST = [
  "/audio/Underwater Secrets.mp3",
  "/audio/Twisted Jukebox - Angels Will Rise.mp3",
].map(encodeURI);
const KEY = "sound";
const MUSIC_VOLUME = 0.32;

let enabled = typeof window !== "undefined" && window.localStorage.getItem(KEY) === "on";
const listeners = new Set<() => void>();

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;
let pink: AudioBuffer | null = null;
let music: HTMLAudioElement | null = null;
let fade = 0;
let track = 0;
let failures = 0;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    // One second of white noise, reused by every effect.
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Pink noise (softer, less hiss): the airy body of paper and card sounds.
    pink = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const p = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < p.length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function fadeMusic(to: number, ms: number, then?: () => void) {
  if (!music) return;
  cancelAnimationFrame(fade);
  const el = music;
  const from = el.volume;
  const t0 = performance.now();
  const step = () => {
    // performance.now(), not the frame timestamp: that can be earlier than t0,
    // and a negative volume throws.
    const p = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
    el.volume = Math.min(1, Math.max(0, from + (to - from) * p));
    if (p < 1) fade = requestAnimationFrame(step);
    else then?.();
  };
  fade = requestAnimationFrame(step);
}

function startMusic() {
  if (!music) {
    music = new Audio(PLAYLIST[track]);
    music.preload = "auto";
    music.volume = 0;
    // At the end of a track, go on to the next one, round and round.
    music.addEventListener("ended", () => nextTrack(true));
    // A missing or broken file: skip it; if none will play, keep the effects only.
    music.addEventListener("error", () => {
      if (++failures >= PLAYLIST.length) {
        music = null;
        return;
      }
      nextTrack(false);
    });
  }
  music
    .play()
    .then(() => {
      failures = 0;
      fadeMusic(MUSIC_VOLUME, 2500);
    })
    .catch(() => {
      /* Playback refused or file missing: the error handler moves on. */
    });
}

function nextTrack(played: boolean) {
  if (!music) return;
  track = (track + 1) % PLAYLIST.length;
  music.src = PLAYLIST[track];
  if (!enabled) return;
  // After a finished track the volume is already up; after a failed one, fade in.
  music.play().then(() => !played && fadeMusic(MUSIC_VOLUME, 2500)).catch(() => {});
}

function stopMusic() {
  fadeMusic(0, 700, () => music?.pause());
}

export function setSound(on: boolean) {
  enabled = on;
  window.localStorage.setItem(KEY, on ? "on" : "off");
  if (on) {
    audio();
    startMusic();
  } else {
    stopMusic();
  }
  listeners.forEach((l) => l());
}

export function useSoundEnabled() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => enabled,
    () => false,
  );
}

/**
 * A remembered "on" can only resume after the visitor's first gesture:
 * wait for one, then start the track again.
 */
if (typeof window !== "undefined" && enabled) {
  const resume = () => {
    window.removeEventListener("pointerdown", resume);
    window.removeEventListener("keydown", resume);
    if (enabled) {
      audio();
      startMusic();
    }
  };
  window.addEventListener("pointerdown", resume);
  window.addEventListener("keydown", resume);
}

// --- Building blocks ------------------------------------------------------

/** Filtered noise with a gain envelope given as [time, level] points. */
function noiseBurst(
  c: AudioContext,
  at: number,
  env: [number, number][],
  filter: { type: BiquadFilterType; freq: [number, number][]; q?: number },
) {
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = filter.type;
  f.Q.value = filter.q ?? 1;
  filter.freq.forEach(([t, v], i) => (i === 0 ? f.frequency.setValueAtTime(v, at + t) : f.frequency.exponentialRampToValueAtTime(v, at + t)));
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  env.forEach(([t, v]) => g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), at + t));
  src.connect(f).connect(g).connect(master!);
  src.start(at, Math.random() * 0.5);
  src.stop(at + env[env.length - 1][0] + 0.05);
}

/**
 * Smooth, airy noise: pink noise through a filter, with the gain and the
 * filter frequency both moving in straight lines between [time, value]
 * points. Used for paper and card, where stepped envelopes sound crackly.
 */
function swish(
  c: AudioContext,
  at: number,
  gain: [number, number][],
  type: BiquadFilterType,
  freq: [number, number][],
  q = 0.6,
) {
  const src = c.createBufferSource();
  src.buffer = pink;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq[0][1], at);
  freq.slice(1).forEach(([t, v]) => f.frequency.linearRampToValueAtTime(v, at + t));
  const g = c.createGain();
  g.gain.setValueAtTime(0, at);
  gain.forEach(([t, v]) => g.gain.linearRampToValueAtTime(v, at + t));
  src.connect(f).connect(g).connect(master!);
  src.start(at, Math.random());
  src.stop(at + gain[gain.length - 1][0] + 0.05);
}

/** A decaying sine partial. */
function tone(c: AudioContext, at: number, freq: number, level: number, decay: number, type: OscillatorType = "sine", glideTo?: number) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, at + decay);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(level, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  o.connect(g).connect(master!);
  o.start(at);
  o.stop(at + decay + 0.05);
}

const last = new Map<string, number>();
/** Runs an effect if sound is on, at most once per `gap` ms. */
function play(name: string, fn: (c: AudioContext, t: number) => void, gap = 150) {
  if (!enabled) return;
  const now = performance.now();
  if (now - (last.get(name) ?? 0) < gap) return;
  last.set(name, now);
  const c = audio();
  if (!c || !master) return;
  fn(c, c.currentTime + 0.01);
}

// --- Effects --------------------------------------------------------------

export const sfx = {
  /** A blade cutting the air, then a faint ring of steel. */
  slash: () =>
    play("slash", (c, t) => {
      noiseBurst(c, t, [[0.05, 0.5], [0.16, 0.9], [0.38, 0.0001]], {
        type: "bandpass",
        freq: [[0, 500], [0.16, 3800], [0.38, 1400]],
        q: 1.4,
      });
      [2870, 4310, 6020].forEach((f, i) => tone(c, t + 0.14, f * (1 + (Math.random() - 0.5) * 0.004), 0.05 / (i + 1), 0.9 - i * 0.2));
    }, 400),

  /** A card turned over in the hand: a soft whoosh of air, then a light tap as it lands. */
  card: () =>
    play("card", (c, t) => {
      swish(c, t, [[0.11, 0.5], [0.28, 0]], "lowpass", [[0, 900], [0.11, 2400], [0.28, 1200]], 0.5);
      swish(c, t + 0.27, [[0.008, 0.35], [0.07, 0]], "bandpass", [[0, 1700], [0.07, 1300]], 0.9);
    }),

  /**
   * A page turning: it lifts with a soft rising rustle, sweeps over, and
   * lands with a gentle flap. Smooth ramps, no stepping.
   */
  page: () =>
    play("page", (c, t) => {
      // The sweep of the leaf through the air.
      swish(c, t, [[0.16, 0.45], [0.3, 0.7], [0.5, 0.25], [0.62, 0]], "bandpass", [[0, 900], [0.3, 2300], [0.62, 1300]], 0.55);
      // Its crisp edge: a faint high whisper on the same arc.
      swish(c, t + 0.05, [[0.2, 0.12], [0.45, 0]], "highpass", [[0, 3800]], 0.5);
      // Landing on the pages beneath.
      swish(c, t + 0.52, [[0.015, 0.55], [0.14, 0]], "lowpass", [[0, 700], [0.14, 400]], 0.7);
    }, 250),

  /** The cover opening: a slower, deeper turn and a soft thud as the board lies flat. */
  cover: () =>
    play("cover", (c, t) => {
      swish(c, t, [[0.3, 0.45], [0.6, 0.2], [0.75, 0]], "lowpass", [[0, 500], [0.3, 1400], [0.75, 700]], 0.5);
      tone(c, t + 0.66, 85, 0.14, 0.28, "sine", 50);
      swish(c, t + 0.66, [[0.02, 0.4], [0.18, 0]], "lowpass", [[0, 500]], 0.7);
    }, 600),

  /** Old cabinet doors: a quiet wooden groan. */
  creak: () =>
    play("creak", (c, t) => {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(68, t);
      for (let i = 1; i <= 10; i++) o.frequency.linearRampToValueAtTime(64 + Math.random() * 38, t + i * 0.11);
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 700;
      f.Q.value = 3;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.2);
      g.gain.exponentialRampToValueAtTime(0.06, t + 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      o.connect(f).connect(g).connect(master!);
      o.start(t);
      o.stop(t + 1.2);
    }, 1500),

  /** A wax seal pressed down onto paper. */
  seal: () =>
    play("seal", (c, t) => {
      tone(c, t, 150, 0.4, 0.22, "sine", 60);
      noiseBurst(c, t, [[0.004, 0.3], [0.06, 0.0001]], { type: "lowpass", freq: [[0, 2200]] });
    }, 120),
};

/**
 * For scrubbed scroll timelines (by ScrollTrigger id): wraps an effect so it
 * only sounds when the visitor scrolls forward past the moment, not back.
 */
export function forward(triggerId: string, fn: () => void) {
  return () => {
    if ((ScrollTrigger.getById(triggerId)?.direction ?? 1) > 0) fn();
  };
}
