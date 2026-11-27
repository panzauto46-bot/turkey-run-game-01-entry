// Core simulation for "Pardon Me! — The Great Thanksgiving Turkey Escape".
// Coordinates Giblet the Turkey's movement (run, jump, mid-air flutter-glide, feather dash,
// and hiding in hay bales / copper stockpots), Farmer Barnaby's pursuit AI, Roasting Ovens,
// Carving Knives, 3 progressive stages (Farmyard -> Barn -> Kitchen), and floating feedback popups.

import {
  CARVING_KNIFE_CONFIG,
  ESCAPE_MODES,
  MAX_LIVES,
  PICKUP_CONFIG,
  ROASTING_OVEN_CONFIG,
  TURKEY_PHYSICS,
  VIEWPORT,
} from './config.js';
import { createFarmerPursuitAI } from './farmer-ai.js';
import {
  createHazardManager,
  HAZARD_ROASTING_OVEN,
  PICKUP_CRANBERRY,
  PICKUP_GOLDEN_CORN,
} from './hazards.js';
import { ACTION_DASH, ACTION_HIDE, ACTION_JUMP } from './input.js';
import { jitterRange } from './random.js';
import { getStageHazardProfile, STAGES_FARMYARD_TO_KITCHEN } from './stages.js';

export const EVENT_NONE = 0;
export const EVENT_JUMP = 1;
export const EVENT_DASH = 2;
export const EVENT_HIDDEN = 4;
export const EVENT_PICKUP = 8;
export const EVENT_NARROW_ESCAPE = 16;
export const EVENT_OVEN_HIT = 32;
export const EVENT_KNIFE_HIT = 64;
export const EVENT_FARMER_CAUGHT = 128;
export const EVENT_ESCAPED_WIN = 256;
export const EVENT_STAGE_CHANGE = 512;

const MAX_CALLOUTS = 16;
const MAX_PARTICLES = 56;

export function createTurkeyEscapeWorld(random) {
  const farmerAI = createFarmerPursuitAI(random);
  const hazardMgr = createHazardManager(random);

  const turkey = {
    x: 410,
    y: VIEWPORT.groundY - TURKEY_PHYSICS.height,
    vx: 0,
    vy: 0,
    width: TURKEY_PHYSICS.width,
    height: TURKEY_PHYSICS.height,
    onGround: true,
    gliding: false,
    ducking: false,
    coyoteTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    stamina: TURKEY_PHYSICS.staminaMax,
    invulnerable: 0,
    hidingTimer: 0,
    hidingLabel: '',
    cranberryBoostTimer: 0,
    forwardSpeed: TURKEY_PHYSICS.baseRunSpeed,
    wingPhase: 0,
    runPhase: 0,
  };

  const callouts = [];
  for (let i = 0; i < MAX_CALLOUTS; i += 1) {
    callouts.push({ active: false, text: '', x: 0, y: 0, vy: -48, timer: 0, color: '#ffd166' });
  }

  const particles = [];
  for (let i = 0; i < MAX_PARTICLES; i += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, size: 5, timer: 0, maxTimer: 0.5, color: '#e0531f' });
  }

  const state = {
    turkey,
    farmer: farmerAI.farmer,
    hazards: hazardMgr.hazards,
    covers: hazardMgr.covers,
    pickups: hazardMgr.pickups,
    callouts,
    particles,
    modeIndex: 0,
    mode: ESCAPE_MODES[0],
    stage: STAGES_FARMYARD_TO_KITCHEN[0],
    stageBannerTimer: 0,
    score: 0,
    distanceMeters: 0,
    goalMeters: ESCAPE_MODES[0].goalMeters,
    lives: MAX_LIVES,
    combo: 1,
    maxCombo: 1,
    comboTimer: 0,
    elapsedSeconds: 0,
    ovensDodged: 0,
    knivesDodged: 0,
    narrowEscapes: 0,
    timesHidden: 0,
    cornCollected: 0,
    outcome: 'playing', // 'playing' | 'escaped' | 'caught'
    caughtReason: '',
    screenShake: 0,
    ovenSpawnTimer: 1.0,
    knifeSpawnTimer: 0.7,
    coverSpawnTimer: 1.9,
    pickupSpawnTimer: 0.8,
  };

  function spawnFloatingCallout(text, x, y, color = '#ffd166') {
    for (let i = 0; i < callouts.length; i += 1) {
      if (!callouts[i].active) {
        const c = callouts[i];
        c.active = true;
        c.text = text;
        c.x = x;
        c.y = y;
        c.vy = -52;
        c.timer = 1.15;
        c.color = color;
        return;
      }
    }
  }

  function spawnFeatherBurst(x, y, count = 10, palette = ['#c1121f', '#e0531f', '#ffd166', '#fff8eb']) {
    let spawned = 0;
    for (let i = 0; i < particles.length && spawned < count; i += 1) {
      if (!particles[i].active) {
        const p = particles[i];
        p.active = true;
        p.x = x;
        p.y = y;
        const angle = random() * Math.PI * 2;
        const speed = 70 + random() * 190;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 60;
        p.size = 4 + random() * 5;
        p.maxTimer = 0.38 + random() * 0.35;
        p.timer = p.maxTimer;
        p.color = palette[spawned % palette.length];
        spawned += 1;
      }
    }
  }

  function setEscapeMode(index) {
    const safeIdx = Math.max(0, Math.min(ESCAPE_MODES.length - 1, index));
    state.modeIndex = safeIdx;
    state.mode = ESCAPE_MODES[safeIdx];
    state.goalMeters = state.mode.goalMeters;
  }

  function resetEscapeRun(modeIndex = state.modeIndex) {
    setEscapeMode(modeIndex);
    hazardMgr.resetPools();
    farmerAI.resetFarmerPursuit();
    for (let i = 0; i < callouts.length; i += 1) callouts[i].active = false;
    for (let i = 0; i < particles.length; i += 1) particles[i].active = false;

    turkey.x = 410;
    turkey.y = VIEWPORT.groundY - TURKEY_PHYSICS.height;
    turkey.vx = 0;
    turkey.vy = 0;
    turkey.width = TURKEY_PHYSICS.width;
    turkey.height = TURKEY_PHYSICS.height;
    turkey.onGround = true;
    turkey.gliding = false;
    turkey.ducking = false;
    turkey.coyoteTimer = 0;
    turkey.dashTimer = 0;
    turkey.dashCooldown = 0;
    turkey.stamina = TURKEY_PHYSICS.staminaMax;
    turkey.invulnerable = 0;
    turkey.hidingTimer = 0;
    turkey.hidingLabel = '';
    turkey.cranberryBoostTimer = 0;
    turkey.forwardSpeed = TURKEY_PHYSICS.baseRunSpeed;
    turkey.wingPhase = 0;
    turkey.runPhase = 0;

    state.stage = STAGES_FARMYARD_TO_KITCHEN[0];
    state.stageBannerTimer = 2.2;
    state.score = 0;
    state.distanceMeters = 0;
    state.lives = MAX_LIVES;
    state.combo = 1;
    state.maxCombo = 1;
    state.comboTimer = 0;
    state.elapsedSeconds = 0;
    state.ovensDodged = 0;
    state.knivesDodged = 0;
    state.narrowEscapes = 0;
    state.timesHidden = 0;
    state.cornCollected = 0;
    state.outcome = 'playing';
    state.caughtReason = '';
    state.screenShake = 0;
    state.ovenSpawnTimer = 0.85;
    state.knifeSpawnTimer = 0.55;
    state.coverSpawnTimer = 1.65;
    state.pickupSpawnTimer = 0.5;
  }

  function applyTurkeyJumpAndGlide(wantJump, jumpHeld, dt) {
    let jumped = false;
    if (wantJump && (turkey.onGround || turkey.coyoteTimer > 0)) {
      turkey.vy = TURKEY_PHYSICS.jumpVelocity;
      turkey.onGround = false;
      turkey.coyoteTimer = 0;
      turkey.hidingTimer = 0;
      jumped = true;
      spawnFeatherBurst(turkey.x + 22, turkey.y + turkey.height, 6);
    }

    if (!turkey.onGround) {
      const glidingNow = jumpHeld && turkey.vy > 0;
      turkey.gliding = glidingNow;
      const g = glidingNow ? TURKEY_PHYSICS.glideGravity : TURKEY_PHYSICS.gravity;
      turkey.vy += g * dt;
      if (glidingNow && turkey.vy > TURKEY_PHYSICS.maxGlideFallSpeed) {
        turkey.vy = TURKEY_PHYSICS.maxGlideFallSpeed;
      }
      turkey.y += turkey.vy * dt;
      if (turkey.y >= VIEWPORT.groundY - turkey.height) {
        turkey.y = VIEWPORT.groundY - turkey.height;
        turkey.vy = 0;
        turkey.onGround = true;
        turkey.gliding = false;
      }
    } else {
      turkey.coyoteTimer = TURKEY_PHYSICS.coyoteSeconds;
      turkey.gliding = false;
    }
    return jumped;
  }

  function triggerFeatherDash() {
    if (turkey.dashCooldown > 0 || turkey.stamina < TURKEY_PHYSICS.dashStaminaCost) return false;
    turkey.stamina = Math.max(0, turkey.stamina - TURKEY_PHYSICS.dashStaminaCost);
    turkey.dashTimer = TURKEY_PHYSICS.dashDuration;
    turkey.dashCooldown = TURKEY_PHYSICS.dashCooldown;
    turkey.hidingTimer = 0;
    farmerAI.onTurkeyFeatherDash();
    spawnFeatherBurst(turkey.x + 12, turkey.y + 24, 12, ['#ffd166', '#f4a261', '#e63946']);
    spawnFloatingCallout('FEATHER DASH!', turkey.x + 28, turkey.y - 18, '#ffd166');
    return true;
  }

  function tryEnterHidingCover() {
    if (turkey.hidingTimer > 0) {
      turkey.hidingTimer = 0;
      return false;
    }
    const cover = hazardMgr.findNearbyHidingCover(turkey);
    if (!cover) return false;
    cover.used = true;
    turkey.hidingTimer = 1.25;
    turkey.hidingLabel = cover.label;
    const baffled = farmerAI.onTurkeyHiddenInCover();
    if (baffled) {
      state.timesHidden += 1;
      state.score += 110 * state.combo;
      spawnFloatingCallout(`HIDDEN IN ${cover.label.toUpperCase()}! +${110 * state.combo}`, cover.x + 30, cover.y - 22, '#52b788');
    }
    return baffled;
  }

  function stepEscapeWorld(dt, axes, actionFlags, harmlessPreview = false) {
    let events = EVENT_NONE;
    state.elapsedSeconds += dt;
    state.screenShake = Math.max(0, state.screenShake - dt * 24);
    state.stageBannerTimer = Math.max(0, state.stageBannerTimer - dt);

    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 1;
    }

    const profile = getStageHazardProfile(state.distanceMeters, state.mode.hazardMultiplier);
    if (profile.stage.index !== state.stage.index) {
      state.stage = profile.stage;
      state.stageBannerTimer = 2.6;
      events |= EVENT_STAGE_CHANGE;
      spawnFloatingCallout(`ENTERING ${profile.stage.title.toUpperCase()}!`, VIEWPORT.width * 0.5, 175, '#ffd166');
    }

    // Turkey action flags
    if (!harmlessPreview) {
      if (actionFlags & ACTION_DASH && triggerFeatherDash()) events |= EVENT_DASH;
      if (actionFlags & ACTION_HIDE && tryEnterHidingCover()) events |= EVENT_HIDDEN;
    }

    const jumped = applyTurkeyJumpAndGlide(Boolean(actionFlags & ACTION_JUMP), axes.jumpHeld, dt);
    if (jumped) events |= EVENT_JUMP;

    turkey.ducking = Boolean(axes.duckHeld && turkey.onGround);
    turkey.height = turkey.ducking ? TURKEY_PHYSICS.duckHeight : TURKEY_PHYSICS.height;
    if (turkey.onGround) {
      turkey.y = VIEWPORT.groundY - turkey.height;
    }

    if (turkey.dashTimer > 0) turkey.dashTimer = Math.max(0, turkey.dashTimer - dt);
    if (turkey.dashCooldown > 0) turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
    if (turkey.hidingTimer > 0) turkey.hidingTimer = Math.max(0, turkey.hidingTimer - dt);
    if (turkey.cranberryBoostTimer > 0) turkey.cranberryBoostTimer = Math.max(0, turkey.cranberryBoostTimer - dt);

    turkey.stamina = Math.min(
      TURKEY_PHYSICS.staminaMax,
      turkey.stamina + TURKEY_PHYSICS.staminaRegenPerSec * dt,
    );

    // Horizontal positioning & forward run speed
    if (turkey.hidingTimer <= 0) {
      turkey.x = Math.max(
        220,
        Math.min(VIEWPORT.width - 200, turkey.x + axes.moveX * TURKEY_PHYSICS.steerSpeed * dt),
      );
    }

    const boostBonus = turkey.cranberryBoostTimer > 0 ? 55 : 0;
    const dashBonus = turkey.dashTimer > 0 ? TURKEY_PHYSICS.dashSpeedBonus : 0;
    const hideFactor = turkey.hidingTimer > 0 ? 0.35 : 1.0;
    turkey.forwardSpeed = (TURKEY_PHYSICS.baseRunSpeed + axes.moveX * 26 + boostBonus + dashBonus) * hideFactor;
    turkey.runPhase += dt * (turkey.dashTimer > 0 ? 22 : 13);
    turkey.wingPhase += dt * (turkey.gliding ? 24 : 11);

    const scrollSpeed = profile.scrollSpeed + dashBonus * 0.75 + boostBonus;
    if (!harmlessPreview) {
      const metersDelta = (scrollSpeed / 22) * dt;
      state.distanceMeters = Math.min(state.goalMeters, state.distanceMeters + metersDelta);
      state.score += Math.round(metersDelta * 12 * state.combo);
    }

    // Spawn Roasting Ovens, Carving Knives, Hiding Cover, and Harvest Pickups
    state.ovenSpawnTimer -= dt;
    if (state.ovenSpawnTimer <= 0) {
      hazardMgr.spawnRoastingOven(VIEWPORT.width + 50, state.stage.index);
      state.ovenSpawnTimer = profile.ovenInterval * jitterRange(random, 0.82, 1.22);
    }

    state.knifeSpawnTimer -= dt;
    if (state.knifeSpawnTimer <= 0) {
      const aimX = jitterRange(random, 0, 1) < 0.55
        ? turkey.x + jitterRange(random, -90, 140)
        : jitterRange(random, 240, VIEWPORT.width - 140);
      hazardMgr.spawnFallingCarvingKnife(aimX, state.stage.index);
      state.knifeSpawnTimer = profile.knifeInterval * jitterRange(random, 0.78, 1.24);
    }

    state.coverSpawnTimer -= dt;
    if (state.coverSpawnTimer <= 0) {
      hazardMgr.spawnHidingCover(VIEWPORT.width + 110, state.stage);
      state.coverSpawnTimer = profile.coverInterval * jitterRange(random, 0.85, 1.25);
    }

    state.pickupSpawnTimer -= dt;
    if (state.pickupSpawnTimer <= 0) {
      const highArc = random() < 0.45 ? VIEWPORT.groundY - 165 : VIEWPORT.groundY - 68;
      hazardMgr.spawnHarvestPickup(VIEWPORT.width + 40, highArc);
      state.pickupSpawnTimer = profile.pickupInterval * jitterRange(random, 0.75, 1.25);
    }

    // Step hazards, pickups, and collisions
    hazardMgr.stepHazardsAndPickups(dt, scrollSpeed, turkey, {
      onPickup(kind, px, py) {
        if (harmlessPreview) return;
        events |= EVENT_PICKUP;
        state.cornCollected += 1;
        if (kind === PICKUP_GOLDEN_CORN) {
          const pts = PICKUP_CONFIG.cornScore * state.combo;
          state.score += pts;
          turkey.stamina = Math.min(TURKEY_PHYSICS.staminaMax, turkey.stamina + PICKUP_CONFIG.cornStamina);
          spawnFloatingCallout(`+${pts} CORN`, px, py - 12, '#ffd166');
        } else if (kind === PICKUP_CRANBERRY) {
          const pts = PICKUP_CONFIG.cranberryScore * state.combo;
          state.score += pts;
          turkey.cranberryBoostTimer = PICKUP_CONFIG.cranberrySpeedBoostSec;
          spawnFloatingCallout(`+${pts} CRANBERRY TURBO!`, px, py - 16, '#ff5a5f');
        } else {
          const pts = PICKUP_CONFIG.pardonBadgeScore * state.combo;
          state.score += pts;
          state.lives = Math.min(MAX_LIVES, state.lives + 1);
          spawnFloatingCallout(`+${pts} PARDON FEATHER!`, px, py - 18, '#52b788');
        }
      },
      onOvenDodged(oven) {
        if (harmlessPreview) return;
        state.ovensDodged += 1;
        state.score += ROASTING_OVEN_CONFIG.dodgeScore * state.combo;
      },
      onKnifeDodged() {
        if (harmlessPreview) return;
        state.knivesDodged += 1;
        state.score += CARVING_KNIFE_CONFIG.dodgeScore;
      },
      onNarrowEscape(hazard, label) {
        if (harmlessPreview) return;
        events |= EVENT_NARROW_ESCAPE;
        state.narrowEscapes += 1;
        state.combo = Math.min(8, state.combo + 1);
        state.maxCombo = Math.max(state.maxCombo, state.combo);
        state.comboTimer = 4.2;
        const pts = PICKUP_CONFIG.narrowEscapeScore * state.combo;
        state.score += pts;
        turkey.stamina = Math.min(TURKEY_PHYSICS.staminaMax, turkey.stamina + 16);
        spawnFloatingCallout(`${label} x${state.combo} +${pts}`, turkey.x + 24, turkey.y - 24, '#ffd166');
      },
      onHazardHit(hazard) {
        if (harmlessPreview) return;
        const isOven = hazard.kind === HAZARD_ROASTING_OVEN;
        events |= isOven ? EVENT_OVEN_HIT : EVENT_KNIFE_HIT;
        state.lives = Math.max(0, state.lives - 1);
        state.combo = 1;
        state.comboTimer = 0;
        state.screenShake = 12;
        turkey.invulnerable = TURKEY_PHYSICS.invulnerableSeconds;
        farmerAI.onTurkeyHitHazard();
        spawnFeatherBurst(turkey.x + 28, turkey.y + 24, 16);
        spawnFloatingCallout(
          isOven ? 'SCORCHED BY 450°F OVEN! -1 LIFE' : 'NICKED BY CARVING KNIFE! -1 LIFE',
          turkey.x + 20,
          turkey.y - 28,
          '#ff5a5f',
        );
        if (state.lives <= 0) {
          state.outcome = 'caught';
          state.caughtReason = isOven
            ? 'Roasted by the 450°F Thanksgiving Oven!'
            : 'Sliced by Farmer Barnaby’s Carving Knife!';
          events |= EVENT_FARMER_CAUGHT;
        }
      },
    });

    // Step Farmer Barnaby pursuit AI
    const caughtByFarmer = farmerAI.stepFarmerPursuitAI(
      dt,
      turkey,
      state.stage,
      (fx, fy, ty) => hazardMgr.spawnThrownCleaver(fx, fy, ty),
    );
    if (!harmlessPreview && caughtByFarmer && state.outcome === 'playing') {
      state.lives = 0;
      state.outcome = 'caught';
      state.caughtReason = 'Grabbed by Farmer Barnaby for Thanksgiving Dinner!';
      state.screenShake = 14;
      events |= EVENT_FARMER_CAUGHT;
    }

    // Check if Giblet reached the 1200m Kitchen Freedom Window!
    if (!harmlessPreview && state.outcome === 'playing' && state.distanceMeters >= state.goalMeters) {
      state.outcome = 'escaped';
      state.score += state.lives * 500 + state.narrowEscapes * 100;
      spawnFeatherBurst(turkey.x + 30, turkey.y + 10, 24, ['#ffd166', '#52b788', '#fff8eb']);
      events |= EVENT_ESCAPED_WIN;
    }

    // Update floating callouts and feather particles
    for (let i = 0; i < callouts.length; i += 1) {
      const c = callouts[i];
      if (!c.active) continue;
      c.y += c.vy * dt;
      c.timer -= dt;
      if (c.timer <= 0) c.active = false;
    }
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.timer -= dt;
      if (p.timer <= 0) p.active = false;
    }

    return events;
  }

  resetEscapeRun(0);

  return {
    state,
    farmerAI,
    hazardMgr,
    setEscapeMode,
    resetEscapeRun,
    stepEscapeWorld,
    spawnFloatingCallout,
    spawnFeatherBurst,
  };
}
