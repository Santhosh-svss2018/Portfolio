/**
 * Procedural Web Audio API sound engine synchronized with AssemblyConfig.js timestamps.
 * Zero external audio assets, zero third-party dependencies, subtle & cinematic mixing.
 */

import { CPU_FAN_TIMING, TIMELINE_MARKERS } from './AssemblyConfig.js';

// Exact event timestamps aligned to AssemblyConfig.js (do not alter visual timeline for audio)
export const SOUND_EVENTS = [
  { id: 'cameraApproach', time: 0.08, play: (e) => e.playWhoosh(1.75, 190, 520, 140, 0.22) },
  { id: 'chassisPlace', time: 1.55, play: (e) => e.playHeavyPlace(118, 46, 0.34, 0.34) },
  { id: 'moboInstall', time: 2.15, play: (e) => e.playMechClick(440, 190, 0.13, 0.28) },
  { id: 'cpuInstall', time: 2.48, play: (e) => e.playPrecisionClick(2200, 920, 0.22) },
  { id: 'ramInstall', time: 3.15, play: (e) => e.playDualClick(1850, 1180, 0.2) },
  { id: 'cpuFanStartup', time: CPU_FAN_TIMING.startupStart, play: (e) => e.playFanMotorStart(0.95, 0.16) },
  { id: 'ssdInstall', time: 3.4, play: (e) => e.playPrecisionClick(1620, 760, 0.18) },
  { id: 'cpuFanWhoosh', time: CPU_FAN_TIMING.travelStart, play: (e) => e.playFanApproachWhoosh(1.02, 0.19) },
  { id: 'gpuInstall', time: 4.0, play: (e) => e.playGpuSlide(0.28, 0.32) },
  { id: 'psuInstall', time: 4.3, play: (e) => e.playHeavyPlace(210, 78, 0.22, 0.28) },
  { id: 'coolerInstall', time: 4.95, play: (e) => e.playMechClick(620, 260, 0.11, 0.22) },
  { id: 'cpuFanAlign', time: CPU_FAN_TIMING.alignSound, play: (e) => e.playMechClick(760, 340, 0.11, 0.17) },
  { id: 'fansFront', time: 5.22, play: (e) => e.playMechClick(1080, 480, 0.085, 0.18) },
  { id: 'fanRear', time: 5.38, play: (e) => e.playMechClick(1240, 620, 0.075, 0.16) },
  { id: 'cpuFanLock', time: CPU_FAN_TIMING.lockPeak, play: (e) => e.playFanLockClunk(0.28) },
  { id: 'cpuFanHum', time: CPU_FAN_TIMING.lockPeak + 0.06, play: (e) => e.playFanContinuousHum(CPU_FAN_TIMING.humEnd - (CPU_FAN_TIMING.lockPeak + 0.06), 0.11) },
  { id: 'glassSlide', time: 6.05, play: (e) => e.playGlassSlide(0.42, 0.16) },
  { id: 'glassLock', time: 6.84, play: (e) => e.playGlassLock(0.24) },
  { id: 'rgbPowerOn', time: TIMELINE_MARKERS.powerOnStart, play: (e) => e.playRgbPowerUp(0.68, 0.22) },
  { id: 'fanSpinUp', time: TIMELINE_MARKERS.powerOnStart + 0.4, play: (e) => e.playFanSpinUp(2.3, 0.22) },
  { id: 'pcStartup', time: TIMELINE_MARKERS.powerOnStart + 0.85, play: (e) => e.playStartupChord(1.65, 0.2) },
  { id: 'monitorWhoosh', time: TIMELINE_MARKERS.monitorStart, play: (e) => e.playWhoosh(1.25, 240, 660, 170, 0.22) },
  { id: 'portfolioChime', time: TIMELINE_MARKERS.monitorEnd - 0.18, play: (e) => e.playChime(0.2) },
];

export function createAssemblySoundEngine({ onStateChange } = {}) {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let enabled = true;
  let disposed = false;
  let lastTime = -0.01;
  let currentTimelineTime = 0;
  let fired = new Set();
  const activeNodes = new Set();

  const notifyState = () => {
    if (!onStateChange || disposed) return;
    const blocked = Boolean(enabled && (!ctx || ctx.state !== 'running'));
    onStateChange({ enabled, blocked });
  };

  function ensureContext() {
    if (disposed || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctx) {
      ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.15;

      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.42 : 0;

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      // Soft pink-ish noise buffer reused across whooshes, clicks, glass & airflow
      const sr = ctx.sampleRate;
      const len = sr * 2.5;
      noiseBuffer = ctx.createBuffer(1, len, sr);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 1.1;
      }

      ctx.onstatechange = notifyState;
    }
    return ctx;
  }

  function track(node) {
    activeNodes.add(node);
    const origEnded = node.onended;
    node.onended = () => {
      activeNodes.delete(node);
      if (typeof origEnded === 'function') origEnded();
    };
    return node;
  }

  function canPlay() {
    return Boolean(!disposed && enabled && ctx && ctx.state === 'running' && masterGain);
  }

  // --- Synthesized Foley & Cinematic SFX Primitives ---
  const synth = {
    playWhoosh(dur, fStart, fPeak, fEnd, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(fStart, now);
      filter.frequency.exponentialRampToValueAtTime(fPeak, now + dur * 0.42);
      filter.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + dur * 0.32);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter).connect(gain).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.04);
    },

    playHeavyPlace(fStart, fEnd, dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const osc = track(ctx.createOscillator());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, now);
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur * 0.72);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(vol, now + 0.012);
      og.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(og).connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.03);

      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.45, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      src.connect(filter).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + 0.16);
    },

    playMechClick(fStart, fEnd, dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const osc = track(ctx.createOscillator());
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(fStart, now);
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(vol * 0.7, now + 0.005);
      og.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(og).connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = fStart * 1.9;
      bp.Q.value = 2.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.55, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + 0.06);
    },

    playPrecisionClick(fStart, fEnd, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const osc = track(ctx.createOscillator());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fStart, now);
      osc.frequency.exponentialRampToValueAtTime(fEnd, now + 0.038);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
      osc.connect(g).connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    },

    playDualClick(f1, f2, vol) {
      synth.playPrecisionClick(f1, f1 * 0.52, vol);
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const osc = track(ctx.createOscillator());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f2, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(f2 * 0.45, now + 0.095);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + 0.055);
      g.gain.linearRampToValueAtTime(vol * 0.9, now + 0.058);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(g).connect(masterGain);
      osc.start(now + 0.055);
      osc.stop(now + 0.12);
    },

    playGpuSlide(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(620, now);
      bp.frequency.exponentialRampToValueAtTime(280, now + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(vol * 0.6, now + 0.04);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.03);

      // Firm PCIe latch click at end of slide
      const osc = track(ctx.createOscillator());
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now + dur * 0.78);
      osc.frequency.exponentialRampToValueAtTime(110, now + dur * 0.78 + 0.09);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now + dur * 0.78);
      og.gain.linearRampToValueAtTime(vol * 0.85, now + dur * 0.78 + 0.006);
      og.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.78 + 0.1);
      osc.connect(og).connect(masterGain);
      osc.start(now + dur * 0.78);
      osc.stop(now + dur * 0.78 + 0.12);
    },

    playGlassSlide(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.Q.value = 3.2;
      hp.frequency.setValueAtTime(1850, now);
      hp.frequency.exponentialRampToValueAtTime(1250, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(hp).connect(g).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.03);
    },

    playGlassLock(vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      [1480, 2220].forEach((freq, i) => {
        const osc = track(ctx.createOscillator());
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.012);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.012);
        g.gain.linearRampToValueAtTime(vol * (i === 0 ? 0.55 : 0.3), now + i * 0.012 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.012 + 0.22);
        osc.connect(g).connect(masterGain);
        osc.start(now + i * 0.012);
        osc.stop(now + i * 0.012 + 0.24);
      });
    },

    playRgbPowerUp(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      [220, 440].forEach((base, idx) => {
        const osc = track(ctx.createOscillator());
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + dur);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(600, now);
        lp.frequency.exponentialRampToValueAtTime(2200, now + dur);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(vol * (idx === 0 ? 0.65 : 0.35), now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(lp).connect(g).connect(masterGain);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });
    },

    playFanMotorStart(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(320, now);
      lp.frequency.exponentialRampToValueAtTime(1180, now + dur * 0.78);
      lp.frequency.exponentialRampToValueAtTime(760, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(vol, now + 0.2);
      g.gain.setValueAtTime(vol * 0.82, now + dur * 0.72);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      lp.connect(g).connect(masterGain);

      // Dual harmonic electric brushless-fan spin-up pitch ramp
      [
        { type: 'triangle', f0: 92, f1: 245, w: 0.7 },
        { type: 'sine', f0: 184, f1: 490, w: 0.35 },
      ].forEach(({ type, f0, f1, w }) => {
        const osc = track(ctx.createOscillator());
        osc.type = type;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + dur * 0.88);
        const og = ctx.createGain();
        og.gain.value = w;
        osc.connect(og).connect(lp);
        osc.start(now);
        osc.stop(now + dur + 0.04);
      });

      // Soft blade-start air rustle
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.0;
      bp.frequency.setValueAtTime(280, now);
      bp.frequency.exponentialRampToValueAtTime(720, now + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(vol * 0.55, now + dur * 0.5);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.04);
    },

    playFanApproachWhoosh(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      // Right-to-left passing air rush peaking mid-arc near the camera
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.9;
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(690, now + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(290, now + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.exponentialRampToValueAtTime(vol, now + dur * 0.42);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);

      // Subtle passing Doppler motor hum
      const osc = track(ctx.createOscillator());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(242, now);
      osc.frequency.exponentialRampToValueAtTime(268, now + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(218, now + dur);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(vol * 0.34, now + dur * 0.4);
      og.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(og).connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    },

    playFanLockClunk(vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      // Low damped seating clunk
      const thud = track(ctx.createOscillator());
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(420, now);
      thud.frequency.exponentialRampToValueAtTime(102, now + 0.11);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0001, now);
      tg.gain.linearRampToValueAtTime(vol * 0.9, now + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      thud.connect(tg).connect(masterGain);
      thud.start(now);
      thud.stop(now + 0.15);

      // Crisp metallic mounting-clip snap
      const snap = track(ctx.createOscillator());
      snap.type = 'sine';
      snap.frequency.setValueAtTime(1960, now + 0.008);
      snap.frequency.exponentialRampToValueAtTime(860, now + 0.052);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now + 0.008);
      sg.gain.linearRampToValueAtTime(vol * 0.55, now + 0.011);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
      snap.connect(sg).connect(masterGain);
      snap.start(now + 0.008);
      snap.stop(now + 0.08);

      // Tight mechanical impact transient
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1450;
      bp.Q.value = 2.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.5, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + 0.06);
    },

    playFanContinuousHum(dur, vol) {
      if (!canPlay() || dur <= 0.15) return;
      const now = ctx.currentTime;
      // Gentle post-install airflow bed blending smoothly into power-on fanSpinUp
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.2;
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.linearRampToValueAtTime(480, now + dur * 0.65);
      bp.frequency.linearRampToValueAtTime(620, now + dur);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(vol, now + 0.22);
      ng.gain.setValueAtTime(vol * 0.9, now + Math.max(0.25, dur - 0.58));
      ng.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp).connect(ng).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);

      // Subtle steady brushless motor undertone
      const osc = track(ctx.createOscillator());
      osc.type = 'sine';
      osc.frequency.setValueAtTime(178, now);
      osc.frequency.linearRampToValueAtTime(192, now + dur);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, now);
      og.gain.linearRampToValueAtTime(vol * 0.22, now + 0.22);
      og.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(og).connect(masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    },

    playFanSpinUp(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      const src = track(ctx.createBufferSource());
      src.buffer = noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(190, now);
      bp.frequency.exponentialRampToValueAtTime(760, now + dur * 0.55);
      bp.frequency.exponentialRampToValueAtTime(520, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + dur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp).connect(g).connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.05);
    },

    playStartupChord(dur, vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      // Warm subtle workstation power-on pad (C4 - G4 - B4 - D5)
      const freqs = [261.63, 392.0, 493.88, 587.33];
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(1800, now + 0.45);
      lp.frequency.exponentialRampToValueAtTime(700, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      lp.connect(g).connect(masterGain);

      freqs.forEach((f, idx) => {
        const osc = track(ctx.createOscillator());
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4, now);
        osc.connect(lp);
        osc.start(now);
        osc.stop(now + dur + 0.06);
      });
    },

    playChime(vol) {
      if (!canPlay()) return;
      const now = ctx.currentTime;
      [523.25, 783.99, 1046.5].forEach((f, idx) => {
        const start = now + idx * 0.055;
        const osc = track(ctx.createOscillator());
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, start);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(vol * (idx === 2 ? 0.55 : 0.75), start + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
        osc.connect(g).connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.8);
      });
    },
  };

  function skipMissedEvents(upToTime) {
    for (const evt of SOUND_EVENTS) {
      if (evt.time < upToTime) fired.add(evt.id);
    }
  }

  function stopActiveVoices() {
    activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    });
    activeNodes.clear();
  }

  let listenersAttached = false;
  const unlockEvents = ['pointerdown', 'mousedown', 'click', 'touchstart', 'touchend', 'keydown'];

  const removeUnlockListeners = () => {
    if (!listenersAttached || typeof window === 'undefined') return;
    unlockEvents.forEach((ev) => window.removeEventListener(ev, handleUnlockGesture, true));
    listenersAttached = false;
  };

  function syncMasterGain() {
    if (!masterGain || !ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(enabled ? 0.42 : 0, now, 0.02);
  }

  function playSilentUnlockBuffer(c) {
    // Unlocks Web Audio output pipeline cleanly on iOS Safari / strict Chromium policies
    try {
      const buf = c.createBuffer(1, 1, 22050);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      src.start(0);
    } catch {
      // ignore if browser rejects before resume completes
    }
  }

  function markUnlocked(c) {
    if (!c || c.state !== 'running') return;
    skipMissedEvents(currentTimelineTime);
    syncMasterGain();
    removeUnlockListeners();
    notifyState();
  }

  function tryResume() {
    if (disposed) return Promise.resolve(false);
    const c = ensureContext();
    if (!c) return Promise.resolve(false);

    if (c.state === 'running') {
      markUnlocked(c);
      return Promise.resolve(true);
    }

    if (c.state === 'suspended' || c.state === 'interrupted') {
      playSilentUnlockBuffer(c);
      return c
        .resume()
        .then(() => {
          if (c.state === 'running') {
            markUnlocked(c);
            return true;
          }
          notifyState();
          return false;
        })
        .catch(() => {
          notifyState();
          return false;
        });
    }

    notifyState();
    return Promise.resolve(false);
  }

  // Global capture-phase autoplay unlock: runs on first genuine interaction even if child handlers stop propagation
  function handleUnlockGesture(event) {
    if (disposed || !enabled) return;
    // Let the dedicated Sound button handle its own single-click unlock cleanly without racing onClick
    if (event?.target?.closest?.('[data-sound-toggle="true"]')) return;
    tryResume();
  }

  if (typeof window !== 'undefined') {
    unlockEvents.forEach((ev) =>
      window.addEventListener(ev, handleUnlockGesture, { capture: true, passive: true })
    );
    listenersAttached = true;
  }

  // Attempt immediate initialization without delaying visual animation
  const initialCtx = ensureContext();
  if (initialCtx && initialCtx.state === 'running') {
    removeUnlockListeners();
    notifyState();
  } else if (initialCtx) {
    initialCtx.resume().then(() => {
      if (initialCtx.state === 'running') {
        markUnlocked(initialCtx);
      } else {
        notifyState();
      }
    }).catch(() => notifyState());
  } else {
    notifyState();
  }

  return {
    unlock() {
      return tryResume();
    },

    isBlocked() {
      return Boolean(enabled && (!ctx || ctx.state !== 'running'));
    },

    setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        tryResume();
      } else {
        stopActiveVoices();
      }
      syncMasterGain();
      notifyState();
    },

    onTimelineTick(time) {
      currentTimelineTime = time;
      const dt = time - lastTime;
      lastTime = time;

      // Ignore backwards movement or large seek jumps so scrubbing never triggers unwanted sounds
      if (dt <= 0 || dt > 0.35) return;

      for (const evt of SOUND_EVENTS) {
        if (fired.has(evt.id)) continue;
        if (time >= evt.time) {
          fired.add(evt.id);
          if (canPlay()) evt.play(synth);
        }
      }
    },

    onSeek(time) {
      stopActiveVoices();
      currentTimelineTime = time;
      lastTime = time;
      fired = new Set();
      skipMissedEvents(time);
    },

    onReset() {
      stopActiveVoices();
      currentTimelineTime = 0;
      lastTime = -0.01;
      fired = new Set();
    },

    onPause() {
      stopActiveVoices();
    },

    dispose({ graceful = false } = {}) {
      if (disposed) return;
      disposed = true;
      removeUnlockListeners();
      const closeCtx = () => {
        stopActiveVoices();
        if (ctx) {
          ctx.onstatechange = null;
          if (ctx.state !== 'closed') {
            ctx.close().catch(() => {});
          }
        }
        ctx = null;
        masterGain = null;
      };
      if (graceful && ctx && ctx.state === 'running') {
        setTimeout(closeCtx, 950);
      } else {
        closeCtx();
      }
    },
  };
}
