// Procedural Web Audio API synthesizer for Thanksgiving sound effects and
// an upbeat country-banjo chase loop. Works 100% offline with zero external audio files.

import {
  EVENT_DASH,
  EVENT_ESCAPED_WIN,
  EVENT_FARMER_CAUGHT,
  EVENT_HIDDEN,
  EVENT_JUMP,
  EVENT_KNIFE_HIT,
  EVENT_NARROW_ESCAPE,
  EVENT_OVEN_HIT,
  EVENT_PICKUP,
} from './world.js';

export function createThanksgivingAudio() {
  let ctx = null;
  let muted = false;
  let beatTimer = 0;
  let beatStep = 0;

  const BANJO_NOTES = [293.66, 329.63, 392.0, 440.0, 587.33, 440.0, 392.0, 329.63];

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.12) {
    const audio = ensureContext();
    if (!audio) return;
    try {
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio policy restrictions before user gesture.
    }
  }

  function playGobbleJumpSound() {
    playTone(340, 620, 0.12, 'triangle', 0.12);
    setTimeout(() => playTone(580, 420, 0.09, 'sine', 0.1), 55);
  }

  function playFeatherDashSound() {
    playTone(220, 880, 0.18, 'sawtooth', 0.11);
  }

  function playNarrowEscapeChime() {
    playTone(587.33, 880, 0.14, 'sine', 0.12);
    setTimeout(() => playTone(880, 1174.66, 0.16, 'triangle', 0.11), 70);
  }

  function playPickupSound() {
    playTone(523.25, 783.99, 0.11, 'sine', 0.1);
  }

  function playHazardHitSound(isOven) {
    if (isOven) {
      playTone(150, 58, 0.28, 'sawtooth', 0.18);
    } else {
      playTone(920, 180, 0.22, 'square', 0.15);
    }
  }

  function playCaughtOrEscapedFanfare(escaped) {
    if (escaped) {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        setTimeout(() => playTone(freq, freq * 1.02, 0.18, 'triangle', 0.13), idx * 110);
      });
    } else {
      [311.13, 293.66, 277.18, 220.0].forEach((freq, idx) => {
        setTimeout(() => playTone(freq, freq * 0.94, 0.22, 'sawtooth', 0.12), idx * 140);
      });
    }
  }

  function handleWorldEvents(events) {
    if (events & EVENT_JUMP) playGobbleJumpSound();
    if (events & EVENT_DASH) playFeatherDashSound();
    if (events & EVENT_HIDDEN) playTone(420, 310, 0.11, 'sine', 0.08);
    if (events & EVENT_PICKUP) playPickupSound();
    if (events & EVENT_NARROW_ESCAPE) playNarrowEscapeChime();
    if (events & EVENT_OVEN_HIT) playHazardHitSound(true);
    if (events & EVENT_KNIFE_HIT) playHazardHitSound(false);
    if (events & EVENT_FARMER_CAUGHT) playCaughtOrEscapedFanfare(false);
    if (events & EVENT_ESCAPED_WIN) playCaughtOrEscapedFanfare(true);
  }

  function stepBackgroundBanjoLoop(dt, isPlaying) {
    if (!isPlaying || muted || !ctx || ctx.state !== 'running') return;
    beatTimer += dt;
    if (beatTimer >= 0.24) {
      beatTimer -= 0.24;
      const note = BANJO_NOTES[beatStep % BANJO_NOTES.length];
      beatStep += 1;
      playTone(note, note * 0.99, 0.08, 'triangle', 0.035);
    }
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    handleWorldEvents,
    stepBackgroundBanjoLoop,
    toggleMute,
    isMuted: () => muted,
  };
}
