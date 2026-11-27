// Deterministic screenshot scene staging for ?shot=title|farmyard|kitchen|end.
// Advances the real game simulation and stages rich, authentic gameplay moments
// so every screenshot rendered in Chrome shows a complete turkey escape game.

import { FIXED_STEP, VIEWPORT } from './config.js';
import { FARMER_STATE_CHASE, FARMER_STATE_CORNER } from './farmer-ai.js';
import { PICKUP_CRANBERRY, PICKUP_GOLDEN_CORN } from './hazards.js';
import { ACTION_DASH, ACTION_JUMP } from './input.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { STAGES_FARMYARD_TO_KITCHEN } from './stages.js';

export function autopilotAxes(state) {
  const turkey = state.turkey;
  let wantJump = false;
  let jumpHeld = false;
  let moveX = 0;

  for (let i = 0; i < state.hazards.length; i += 1) {
    const h = state.hazards[i];
    if (!h.active) continue;
    const dx = h.x - turkey.x;
    if (dx > 10 && dx < 165 && turkey.onGround) {
      wantJump = true;
      jumpHeld = true;
    }
    if (h.y < turkey.y && Math.abs(h.x - turkey.x) < 60) {
      moveX = h.x > turkey.x ? -1 : 1;
    }
  }
  return {
    axes: { moveX, jumpHeld: jumpHeld || !turkey.onGround, duckHeld: false },
    flags: wantJump ? ACTION_JUMP : 0,
  };
}

export function stageScreenshotScene(shotName, world) {
  world.resetEscapeRun(0);
  const { state, hazardMgr } = world;

  if (shotName === 'title' || shotName === 'start') {
    for (let i = 0; i < 90; i += 1) {
      world.stepEscapeWorld(FIXED_STEP, { moveX: 0, jumpHeld: false, duckHeld: false }, 0, true);
    }
    hazardMgr.resetPools();
    state.stage = STAGES_FARMYARD_TO_KITCHEN[0];
    state.distanceMeters = 185;
    state.score = 2450;
    state.turkey.x = 545;
    state.turkey.y = VIEWPORT.groundY - state.turkey.height - 46;
    state.turkey.onGround = false;
    state.turkey.wingPhase = 1.2;
    state.farmer.gapMeters = 9.5;
    state.farmer.screenX = 210;
    state.farmer.callout = 'GET IN THE ROASTING PAN!';
    state.farmer.calloutTimer = 5;

    const oven = hazardMgr.spawnRoastingOven(760, 0);
    if (oven) oven.blastPhase = 'blasting';
    const knife = hazardMgr.spawnFallingCarvingKnife(645, 0);
    if (knife) knife.y = 415;
    hazardMgr.spawnHidingCover(360, state.stage);
    const corn = hazardMgr.spawnHarvestPickup(595, 465);
    if (corn) corn.kind = PICKUP_GOLDEN_CORN;

    return {
      screen: SCREEN_TITLE,
      records: { bestScore: 14850, escapesCount: 4 },
    };
  }

  if (shotName === 'farmyard' || shotName === 'play') {
    for (let i = 0; i < 420; i += 1) {
      const stepInput = autopilotAxes(state);
      world.stepEscapeWorld(FIXED_STEP, stepInput.axes, stepInput.flags, false);
    }
    hazardMgr.resetPools();
    for (let i = 0; i < state.callouts.length; i += 1) state.callouts[i].active = false;
    state.stage = STAGES_FARMYARD_TO_KITCHEN[0];
    state.distanceMeters = 345;
    state.score = 4680;
    state.lives = 3;
    state.combo = 4;
    state.ovensDodged = 6;
    state.knivesDodged = 11;
    state.narrowEscapes = 4;
    state.turkey.x = 565;
    state.turkey.y = VIEWPORT.groundY - state.turkey.height - 118;
    state.turkey.onGround = false;
    state.turkey.gliding = true;
    state.turkey.stamina = 84;
    state.farmer.state = FARMER_STATE_CHASE;
    state.farmer.gapMeters = 8.4;
    state.farmer.screenX = 185;
    state.farmer.callout = '450°F AND PREHEATED!';
    state.farmer.calloutTimer = 4.0;

    const oven1 = hazardMgr.spawnRoastingOven(455, 0);
    if (oven1) oven1.blastPhase = 'blasting';
    const oven2 = hazardMgr.spawnRoastingOven(940, 0);
    if (oven2) oven2.blastPhase = 'telegraph';

    const knife1 = hazardMgr.spawnFallingCarvingKnife(685, 0);
    if (knife1) knife1.y = 265;
    const cleaver = hazardMgr.spawnThrownCleaver(310, 490, 490);
    if (cleaver) {
      cleaver.x = 360;
      cleaver.y = 485;
      cleaver.angle = 0.8;
    }

    hazardMgr.spawnHidingCover(765, state.stage);
    hazardMgr.spawnHarvestPickup(640, 445);
    hazardMgr.spawnHarvestPickup(865, 490);
    world.spawnFloatingCallout('OVEN LEAP! x4 +600', 585, 385, '#ffd166');
    world.spawnFeatherBurst(545, 455, 10);

    return {
      screen: SCREEN_PLAY,
      records: { bestScore: 14850, escapesCount: 4 },
    };
  }

  if (shotName === 'kitchen') {
    for (let i = 0; i < 600; i += 1) {
      const stepInput = autopilotAxes(state);
      world.stepEscapeWorld(FIXED_STEP, stepInput.axes, stepInput.flags, false);
    }
    hazardMgr.resetPools();
    for (let i = 0; i < state.callouts.length; i += 1) state.callouts[i].active = false;
    state.stage = STAGES_FARMYARD_TO_KITCHEN[2];
    state.distanceMeters = 1045;
    state.score = 12940;
    state.lives = 2;
    state.combo = 6;
    state.maxCombo = 6;
    state.ovensDodged = 15;
    state.knivesDodged = 27;
    state.narrowEscapes = 9;
    state.timesHidden = 3;

    state.turkey.x = 590;
    state.turkey.y = VIEWPORT.groundY - state.turkey.height - 46;
    state.turkey.onGround = false;
    state.turkey.dashTimer = 0.22;
    state.turkey.stamina = 62;

    state.farmer.state = FARMER_STATE_CORNER;
    state.farmer.gapMeters = 4.2;
    state.farmer.screenX = 250;
    state.farmer.callout = 'NO ESCAPE FROM MY KITCHEN!';
    state.farmer.calloutTimer = 4.0;

    const ovenA = hazardMgr.spawnRoastingOven(445, 2);
    if (ovenA) ovenA.blastPhase = 'blasting';
    const ovenB = hazardMgr.spawnRoastingOven(885, 2);
    if (ovenB) ovenB.blastPhase = 'blasting';

    const knifeA = hazardMgr.spawnFallingCarvingKnife(545, 2);
    if (knifeA) knifeA.y = 310;
    const knifeB = hazardMgr.spawnFallingCarvingKnife(805, 2);
    if (knifeB) knifeB.y = 225;
    const cleaver = hazardMgr.spawnThrownCleaver(350, 510, 510);
    if (cleaver) {
      cleaver.x = 380;
      cleaver.y = 500;
      cleaver.angle = -1.1;
    }

    hazardMgr.spawnHidingCover(735, state.stage);
    const cran = hazardMgr.spawnHarvestPickup(825, 450);
    if (cran) cran.kind = PICKUP_CRANBERRY;

    world.spawnFloatingCallout('FEATHER DASH NARROW ESCAPE! x6 +900', 625, 435, '#ffd166');
    world.spawnFeatherBurst(575, 505, 14);

    return {
      screen: SCREEN_PLAY,
      records: { bestScore: 14850, escapesCount: 4 },
    };
  }

  // Default: 'end' screenshot scene showing the End Screen (Escaped & Caught outcomes + Restart CTA)
  for (let i = 0; i < 500; i += 1) {
    const stepInput = autopilotAxes(state);
    world.stepEscapeWorld(FIXED_STEP, stepInput.axes, stepInput.flags | (i % 120 === 0 ? ACTION_DASH : 0), false);
  }
  state.stage = STAGES_FARMYARD_TO_KITCHEN[2];
  state.distanceMeters = 1200;
  state.score = 16420;
  state.lives = 2;
  state.combo = 6;
  state.maxCombo = 7;
  state.ovensDodged = 18;
  state.knivesDodged = 34;
  state.narrowEscapes = 11;
  state.timesHidden = 4;
  state.outcome = 'escaped';

  return {
    screen: SCREEN_END,
    records: { bestScore: 16420, escapesCount: 5 },
  };
}
