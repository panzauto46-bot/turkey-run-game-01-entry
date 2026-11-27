// Main boot and 60 FPS fixed-timestep game loop for
// "Pardon Me! — The Great Thanksgiving Turkey Escape".
// Supports ?seed=N for deterministic runs and ?shot=title|farmyard|kitchen|end for screenshots.

import { createThanksgivingAudio } from './audio.js';
import { FIXED_STEP, STORAGE_KEY } from './config.js';
import {
  ACTION_MODE_1,
  ACTION_MODE_2,
  ACTION_MODE_3,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_START_OR_CONFIRM,
  createEscapeInput,
} from './input.js';
import { createSeededRandom } from './random.js';
import {
  createGameRenderer,
  SCREEN_END,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageScreenshotScene } from './shots.js';
import {
  createTurkeyEscapeWorld,
  EVENT_ESCAPED_WIN,
  EVENT_FARMER_CAUGHT,
  EVENT_KNIFE_HIT,
  EVENT_OVEN_HIT,
} from './world.js';

const MAX_ACCUMULATED_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedRaw = Number.parseInt(params.get('seed') ?? '', 10);
const initialSeed = Number.isInteger(seedRaw) ? seedRaw : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const random = createSeededRandom(initialSeed);
const world = createTurkeyEscapeWorld(random);
const renderer = createGameRenderer(canvas);
const audio = createThanksgivingAudio();

function loadRecords() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}');
    return {
      bestScore: Number(parsed.bestScore) || 0,
      escapesCount: Number(parsed.escapesCount) || 0,
    };
  } catch {
    return { bestScore: 0, escapesCount: 0 };
  }
}

function saveRecords(records) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage limits in private tabs.
  }
}

function announceStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function runScreenshotMode(name) {
  const staged = stageScreenshotScene(name, world);
  let framesPainted = 0;
  function paintShotFrame() {
    renderer.renderFrame(world.state, staged.screen, staged.records, false);
    framesPainted += 1;
    if (framesPainted < 2) {
      window.requestAnimationFrame(paintShotFrame);
    } else {
      window.__shotReady = true;
    }
  }
  window.requestAnimationFrame(paintShotFrame);
}

function runTurkeyEscapeGame() {
  const input = createEscapeInput(canvas);
  const records = loadRecords();
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let lastTimestamp = performance.now();

  // Stage an attractive initial background scene on the Title Screen
  stageScreenshotScene('title', world);

  function startEscapeRun() {
    world.resetEscapeRun(world.state.modeIndex);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announceStatus(`Escape run started in ${world.state.mode.label}. 3 lives. Outrun Farmer Barnaby!`);
  }

  function finishEscapeRun() {
    screen = SCREEN_END;
    if (world.state.score > records.bestScore) {
      records.bestScore = world.state.score;
    }
    if (world.state.outcome === 'escaped') {
      records.escapesCount += 1;
      announceStatus(`Escaped Thanksgiving dinner! Final score ${world.state.score}. Press Space to play again.`);
    } else {
      announceStatus(`Caught for Thanksgiving dinner! Final score ${world.state.score}. Press Space to restart.`);
    }
    saveRecords(records);
  }

  function processMenuAndGlobalActions(flags) {
    if (flags & ACTION_MUTE) {
      const nowMuted = audio.toggleMute();
      announceStatus(nowMuted ? 'Audio muted.' : 'Audio unmuted.');
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_END) {
      if (flags & ACTION_MODE_1) world.setEscapeMode(0);
      if (flags & ACTION_MODE_2) world.setEscapeMode(1);
      if (flags & ACTION_MODE_3) world.setEscapeMode(2);
      if (flags & ACTION_START_OR_CONFIRM) {
        startEscapeRun();
        return 0;
      }
    } else if (screen === SCREEN_PLAY) {
      if (flags & ACTION_PAUSE) {
        screen = SCREEN_PAUSED;
        announceStatus('Game paused. Press P or Space to resume.');
        return 0;
      }
    } else if (screen === SCREEN_PAUSED) {
      if (flags & (ACTION_PAUSE | ACTION_START_OR_CONFIRM)) {
        screen = SCREEN_PLAY;
        announceStatus('Resumed escape run.');
        return 0;
      }
    }
    return flags;
  }

  function frame(now) {
    window.requestAnimationFrame(frame);
    const elapsed = Math.min((now - lastTimestamp) / 1000, MAX_ACCUMULATED_FRAME);
    lastTimestamp = now;
    accumulator += elapsed;

    const rawFlags = input.consumeActionFlags();
    let gameplayFlags = processMenuAndGlobalActions(rawFlags);

    if (screen === SCREEN_TITLE) {
      while (accumulator >= FIXED_STEP) {
        world.stepEscapeWorld(FIXED_STEP, { moveX: 0, jumpHeld: false, duckHeld: false }, 0, true);
        accumulator -= FIXED_STEP;
      }
    } else if (screen === SCREEN_PLAY) {
      while (accumulator >= FIXED_STEP && screen === SCREEN_PLAY) {
        const axes = input.readMovementAxes(world.state.turkey.x + world.state.turkey.width * 0.5);
        const events = world.stepEscapeWorld(FIXED_STEP, axes, gameplayFlags, false);
        gameplayFlags = 0;
        audio.handleWorldEvents(events);
        audio.stepBackgroundBanjoLoop(FIXED_STEP, true);

        if (events & (EVENT_OVEN_HIT | EVENT_KNIFE_HIT)) {
          announceStatus(`Hit! ${world.state.lives} lives remaining.`);
        }
        if (events & (EVENT_FARMER_CAUGHT | EVENT_ESCAPED_WIN)) {
          finishEscapeRun();
        }
        accumulator -= FIXED_STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.renderFrame(world.state, screen, records, audio.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announceStatus('Paused while tab is hidden.');
    }
  });

  announceStatus('Pardon Me! The Great Thanksgiving Turkey Escape. Press Space or Click to start.');
  window.requestAnimationFrame(frame);
}

if (shotParam) {
  runScreenshotMode(shotParam);
} else {
  runTurkeyEscapeGame();
}
