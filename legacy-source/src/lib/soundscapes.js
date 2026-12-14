// Ambient soundscapes: real field recordings, looped seamlessly through the Web
// Audio API so they play without a seam, with a synthesised fallback for any
// browser that cannot decode the files. The engine is a singleton: a sound keeps
// playing while the site changes page.

import { buildSynthSound } from "@/lib/ambience-synth";

const RECORDINGS = {
  // A steady, gentle rainfall. The filter rolls off the top end so it sits back
  // like rain outside a spa window rather than hissing.
  rain: {
    url: "https://changegrowsinc.com/media?path=files%2Fpublic%2F6aec669d28bff0517c66ecdb%2F720af82ea_rain.mp3",
    gain: 0.7,
    filter: { type: "lowpass", frequency: 7800 },
  },
  // Waves built from slow swells of filtered noise. The field recordings we
  // tried read as static rather than surf, so the synthesised surf stays.
  ocean: { synth: true },
  // A small stream trickling over stones.
  river: {
    url: "https://changegrowsinc.com/media?path=files%2Fpublic%2F6aec669d28bff0517c66ecdb%2F189a6ed5b_river.mp3",
    gain: 0.7,
  },
  // Close-up wood crackles, with no synthetic noise or added pops.
  // jmehlferber, CC0: https://freesound.org/people/jmehlferber/sounds/370938/
  fire: {
    url: "https://cdn.freesound.org/previews/370/370938_6621799-hq.mp3",
    gain: 0.85,
    filter: { type: "lowpass", frequency: 4800 },
    recordingOnly: true,
  },
  // Birds in the garden with the air around them.
  forest: {
    url: "https://changegrowsinc.com/media?path=files%2Fpublic%2F6aec669d28bff0517c66ecdb%2F26e2bbdd1_forest.mp3",
    gain: 0.75,
  },
  wind: { synth: true },
  night: { synth: true },
  white: { synth: true },
  brown: { synth: true },
  binauralFocus: { synth: true },
  binauralRelax: { synth: true },
  binauralMeditation: { synth: true },
  binauralSleep: { synth: true },
};

export const SOUNDSCAPE_OPTIONS = [
  { id: "rain", label: "Rain",category:"Nature",detail:"Soft rainfall, steady and familiar" },
  { id: "ocean", label: "Ocean",category:"Sleep",detail:"Gentle, rolling surf" },
  { id: "river", label: "River",category:"Nature",detail:"Water moving over smooth stones" },
  { id: "fire", label: "Fire",category:"Sleep",detail:"Warm crackling sounds" },
  { id: "forest", label: "Forest",category:"Nature",detail:"Birdsong and open air" },
  { id: "wind", label: "Gentle wind",category:"Nature",detail:"Soft, drifting air" },
  { id: "night", label: "Night sounds",category:"Sleep",detail:"A quiet nighttime atmosphere" },
  { id: "white", label: "Soft white noise",category:"Focus",detail:"An even background sound" },
  { id: "brown", label: "Brown noise",category:"Sleep",detail:"Low, warm background texture" },
  { id: "binauralMeditation", label: "Binaural Beat",category:"Focus",detail:"A soft rhythmic stereo tone" }
];

let ctx = null;
let master = null;
let session = null;
let unlocked = false;
let generation = 0;
let soundscapeVolume = 0.65;
let soundscapeDucked = false;
const decoded = new Map();

export function isSoundscapeSupported() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.AudioContext || window.webkitAudioContext)
  );
}

function audioContext() {
  if (!isSoundscapeSupported()) return null;
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.8 * 0.65;
    master.connect(ctx.destination);
  }
  // Browsers start the context suspended; it has to be resumed inside the
  // person's tap, and one silent buffer makes the unlock stick on iOS.
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  if (!unlocked) {
    try {
      const silent = ctx.createBufferSource();
      silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      silent.connect(ctx.destination);
      silent.start(0);
      unlocked = true;
    } catch {
      /* nothing to unlock */
    }
  }
  return ctx;
}

export function unlockSoundscapeAudio() {
  return Boolean(audioContext());
}

export function soundscapeState() {
  return { state: ctx?.state ?? "closed", playing: session?.name ?? null };
}

export function currentSoundscape() {
  return session?.name ?? null;
}

function load(audio, url) {
  if (!decoded.has(url)) {
    const pending = fetch(url, { mode: "cors" })
      .then((response) => {
        if (!response.ok) throw new Error(`audio ${response.status}`);
        return response.arrayBuffer();
      })
      .then((bytes) => audio.decodeAudioData(bytes));
    decoded.set(url, pending);
    pending.catch(() => decoded.delete(url));
  }
  return decoded.get(url);
}

export function preloadSoundscape(name) {
  const spec = RECORDINGS[name];
  if (!spec?.url) return;
  const audio = audioContext();
  if (!audio) return;
  load(audio, spec.url).catch(() => {});
}

export function setSoundscapeVolume(volume) {
  soundscapeVolume = Math.max(0, Math.min(1, Number(volume) || 0));
  applySoundscapeVolume();
}

const SINGING_BOWLS = {
  bronze: { frequency: 220, partials: [1, 2.01, 3.92], gains: [0.075, 0.025, 0.012] },
  crystal: { frequency: 440, partials: [1, 2.76, 4.08], gains: [0.055, 0.018, 0.009] },
  deep: { frequency: 174.6, partials: [1, 2.4, 3.1], gains: [0.085, 0.022, 0.01] },
  clear: { frequency: 329.6, partials: [1, 2.02, 3.01], gains: [0.065, 0.02, 0.01] },
};

export function playSingingBowl(name) {
  const bowl = SINGING_BOWLS[name];
  const audio = audioContext();
  if (!bowl || !audio || !master) return false;
  bowl.partials.forEach((partial, index) => {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const peak = bowl.gains[index];
    const now = audio.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.value = bowl.frequency * partial;
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(peak, now + 0.08);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
    oscillator.connect(envelope).connect(master);
    oscillator.start(now);
    oscillator.stop(now + 5.6);
  });
  return true;
}

export function setSoundscapeDucked(ducked) {
  soundscapeDucked = Boolean(ducked);
  applySoundscapeVolume();
}

function applySoundscapeVolume() {
  if (!ctx || !master) return;
  const factor = soundscapeDucked ? 0.16 : 1;
  master.gain.setTargetAtTime(soundscapeVolume * factor * 0.8, ctx.currentTime, 0.18);
}

export function stopSoundscape(fade = 0.5) {
  generation += 1;
  if (!session) return;
  const old = session;
  session = null;
  old.cleanup?.();
  if (!ctx) return;

  const now = ctx.currentTime;
  old.out.gain.cancelScheduledValues(now);
  old.out.gain.setValueAtTime(old.out.gain.value, now);
  old.out.gain.linearRampToValueAtTime(0.0001, now + fade);
  const stopAt = now + fade + 0.05;
  [...old.sources, ...old.oscillators].forEach((node) => {
    try {
      node.stop(stopAt);
    } catch {
      /* already stopped */
    }
  });
  window.setTimeout(() => {
    try {
      old.out.disconnect();
    } catch {
      /* already gone */
    }
  }, (fade + 0.3) * 1000);
}

export async function playSoundscape(name, volume = 0.6) {
  const audio = audioContext();
  const spec = RECORDINGS[name];
  if (!audio || !spec) return false;

  stopSoundscape(0.3);

  const out = audio.createGain();
  const now = audio.currentTime;
  out.gain.setValueAtTime(0.0001, now);
  out.gain.linearRampToValueAtTime(1, now + 0.45);
  out.connect(master);

  const id = generation + 1;
  generation = id;
  session = { name, out, sources: [], oscillators: [], cleanup: null };
  setSoundscapeVolume(volume);

  // Start decoding immediately, still unlocking audio inside the person's tap.
  const started = startRecording(audio, name, spec, out, id);
  if (audio.state !== "running") audio.resume().catch(() => {});
  return started;
}

function startSynth(audio, name, out, id) {
  if (id !== generation || !session || session.out !== out) return;
  const synth = buildSynthSound(audio, out, name);
  session.sources = synth.sources;
  session.oscillators = synth.oscillators;
  session.cleanup = synth.cleanup;
}

async function startRecording(audio, name, spec, out, id) {
  if (!spec.url) {
    startSynth(audio, name, out, id);
    return true;
  }
  try {
    const buffer = await load(audio, spec.url);
    if (id !== generation || !session || session.out !== out) return false;

    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = buffer.duration;

    let node = source;
    if (spec.filter) {
      const filter = audio.createBiquadFilter();
      filter.type = spec.filter.type;
      filter.frequency.value = spec.filter.frequency;
      if (spec.filter.q) filter.Q.value = spec.filter.q;
      source.connect(filter);
      node = filter;
    }

    const trim = audio.createGain();
    trim.gain.value = spec.gain ?? 1;
    node.connect(trim).connect(out);
    source.start();
    session.sources.push(source);

    // The file can land after the opening fade has already run, so bring it in
    // from silence now that there is something to hear.
    const at = audio.currentTime;
    out.gain.cancelScheduledValues(at);
    out.gain.setValueAtTime(0.0001, at);
    out.gain.linearRampToValueAtTime(1, at + 0.7);

    return true;
  } catch {
    if (id !== generation || !session || session.out !== out) return false;
    // Fire must never silently turn back into the noise-based substitute.
    if (spec.recordingOnly) {
      stopSoundscape(0.1);
      return false;
    }
    startSynth(audio, name, out, id);
    return true;
  }
}