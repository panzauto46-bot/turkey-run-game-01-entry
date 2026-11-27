// Roasting Ovens, Carving Knives (falling blades & farmer-thrown spinning cleavers),
// Gravy Puddles, Stealth Hiding Cover (Hay Bales & Copper Stockpots), and Harvest Pickups.
// Pre-allocated pools guarantee zero garbage-collection pauses during 60 FPS gameplay.

import { CARVING_KNIFE_CONFIG, PICKUP_CONFIG, ROASTING_OVEN_CONFIG, TURKEY_PHYSICS, VIEWPORT } from './config.js';
import { jitterRange } from './random.js';

export const HAZARD_ROASTING_OVEN = 'roasting_oven';
export const HAZARD_CARVING_KNIFE_FALL = 'carving_knife_fall';
export const HAZARD_CARVING_CLEAVER_THROW = 'carving_cleaver_throw';
export const HAZARD_GRAVY_PUDDLE = 'gravy_puddle';

export const COVER_HAY_BALE = 'hay_bale';
export const COVER_COPPER_POT = 'copper_pot';

export const PICKUP_GOLDEN_CORN = 'golden_corn';
export const PICKUP_CRANBERRY = 'cranberry';
export const PICKUP_PARDON_SEAL = 'pardon_seal';

const MAX_HAZARDS = 48;
const MAX_COVERS = 12;
const MAX_PICKUPS = 28;

function boxesOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function createHazardManager(random) {
  const hazards = [];
  for (let i = 0; i < MAX_HAZARDS; i += 1) {
    hazards.push({
      active: false,
      kind: HAZARD_ROASTING_OVEN,
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      spinSpeed: 0,
      blastTimer: 0,
      blastPhase: 'warm', // 'warm' | 'telegraph' | 'blasting'
      tempFahrenheit: 450,
      scoredDodge: false,
      nearMissChecked: false,
    });
  }

  const covers = [];
  for (let i = 0; i < MAX_COVERS; i += 1) {
    covers.push({
      active: false,
      kind: COVER_HAY_BALE,
      label: 'Hay Bale',
      x: 0,
      y: 0,
      width: 78,
      height: 62,
      used: false,
    });
  }

  const pickups = [];
  for (let i = 0; i < MAX_PICKUPS; i += 1) {
    pickups.push({
      active: false,
      kind: PICKUP_GOLDEN_CORN,
      x: 0,
      y: 0,
      width: 28,
      height: 28,
      bobPhase: 0,
    });
  }

  function freeSlot(pool) {
    for (let i = 0; i < pool.length; i += 1) {
      if (!pool[i].active) return pool[i];
    }
    return null;
  }

  function resetPools() {
    for (let i = 0; i < hazards.length; i += 1) hazards[i].active = false;
    for (let i = 0; i < covers.length; i += 1) covers[i].active = false;
    for (let i = 0; i < pickups.length; i += 1) pickups[i].active = false;
  }

  function spawnRoastingOven(spawnX = VIEWPORT.width + 60, stageIndex = 0) {
    const slot = freeSlot(hazards);
    if (!slot) return null;
    slot.active = true;
    slot.kind = HAZARD_ROASTING_OVEN;
    slot.width = ROASTING_OVEN_CONFIG.width;
    slot.height = ROASTING_OVEN_CONFIG.height;
    slot.x = spawnX;
    slot.y = VIEWPORT.groundY - slot.height;
    slot.vx = 0;
    slot.vy = 0;
    slot.angle = 0;
    slot.spinSpeed = 0;
    slot.blastTimer = jitterRange(random, 0.2, 0.9);
    slot.blastPhase = 'telegraph';
    slot.tempFahrenheit = 425 + stageIndex * 25;
    slot.scoredDodge = false;
    slot.nearMissChecked = false;
    return slot;
  }

  function spawnFallingCarvingKnife(targetX, stageIndex = 0) {
    const slot = freeSlot(hazards);
    if (!slot) return null;
    slot.active = true;
    slot.kind = HAZARD_CARVING_KNIFE_FALL;
    slot.width = CARVING_KNIFE_CONFIG.bladeWidth;
    slot.height = CARVING_KNIFE_CONFIG.bladeHeight;
    slot.x = Math.max(180, Math.min(VIEWPORT.width - 90, targetX));
    slot.y = -slot.height - 10;
    slot.vx = jitterRange(random, -35, 35);
    slot.vy = CARVING_KNIFE_CONFIG.fallSpeed + stageIndex * 42 + jitterRange(random, 0, 65);
    slot.angle = 0;
    slot.spinSpeed = 0;
    slot.blastTimer = 0.55; // warning shadow telegraph duration
    slot.blastPhase = 'telegraph';
    slot.scoredDodge = false;
    slot.nearMissChecked = false;
    return slot;
  }

  function spawnThrownCleaver(fromX, fromY, targetY = VIEWPORT.groundY - 56) {
    const slot = freeSlot(hazards);
    if (!slot) return null;
    slot.active = true;
    slot.kind = HAZARD_CARVING_CLEAVER_THROW;
    slot.width = CARVING_KNIFE_CONFIG.cleaverWidth;
    slot.height = CARVING_KNIFE_CONFIG.cleaverHeight;
    slot.x = VIEWPORT.width + 30;
    slot.y = Math.max(240, Math.min(VIEWPORT.groundY - 48, targetY - 12));
    slot.vx = CARVING_KNIFE_CONFIG.throwSpeedX;
    slot.vy = 0;
    slot.angle = 0;
    slot.spinSpeed = -11.5;
    slot.blastTimer = 0;
    slot.blastPhase = 'active';
    slot.scoredDodge = false;
    slot.nearMissChecked = false;
    return slot;
  }

  function spawnHidingCover(spawnX = VIEWPORT.width + 50, stage) {
    const slot = freeSlot(covers);
    if (!slot) return null;
    slot.active = true;
    slot.kind = stage.coverKind === 'copper_pot' ? COVER_COPPER_POT : COVER_HAY_BALE;
    slot.label = stage.coverLabel;
    slot.width = slot.kind === COVER_COPPER_POT ? 72 : 84;
    slot.height = slot.kind === COVER_COPPER_POT ? 64 : 58;
    slot.x = spawnX;
    slot.y = VIEWPORT.groundY - slot.height;
    slot.used = false;
    return slot;
  }

  function spawnHarvestPickup(spawnX = VIEWPORT.width + 40, y = VIEWPORT.groundY - 88) {
    const slot = freeSlot(pickups);
    if (!slot) return null;
    slot.active = true;
    const roll = random();
    slot.kind = roll < 0.68 ? PICKUP_GOLDEN_CORN : roll < 0.92 ? PICKUP_CRANBERRY : PICKUP_PARDON_SEAL;
    slot.width = 30;
    slot.height = 30;
    slot.x = spawnX;
    slot.y = y;
    slot.bobPhase = random() * Math.PI * 2;
    return slot;
  }

  function findNearbyHidingCover(turkey) {
    const tx = turkey.x + turkey.width * 0.5;
    for (let i = 0; i < covers.length; i += 1) {
      const c = covers[i];
      if (!c.active || c.used) continue;
      const cx = c.x + c.width * 0.5;
      if (Math.abs(tx - cx) < 74 && Math.abs(turkey.y + turkey.height - VIEWPORT.groundY) < 42) {
        return c;
      }
    }
    return null;
  }

  function stepHazardsAndPickups(dt, scrollSpeed, turkey, callbacks) {
    const inset = TURKEY_PHYSICS.hitboxInset;
    const tx = turkey.x + inset;
    const ty = turkey.y + inset;
    const tw = Math.max(12, turkey.width - inset * 2);
    const th = Math.max(12, turkey.height - inset * 2);
    const margin = TURKEY_PHYSICS.narrowEscapeRadius;

    for (let i = 0; i < covers.length; i += 1) {
      const c = covers[i];
      if (!c.active) continue;
      c.x -= scrollSpeed * dt;
      if (c.x + c.width < -60) c.active = false;
    }

    for (let i = 0; i < pickups.length; i += 1) {
      const p = pickups[i];
      if (!p.active) continue;
      p.x -= scrollSpeed * dt;
      p.bobPhase += dt * 5.2;
      if (p.x + p.width < -40) {
        p.active = false;
        continue;
      }
      const py = p.y + Math.sin(p.bobPhase) * 6;
      if (boxesOverlap(tx, ty, tw, th, p.x, py, p.width, p.height)) {
        p.active = false;
        callbacks.onPickup(p.kind, p.x, py);
      }
    }

    for (let i = 0; i < hazards.length; i += 1) {
      const h = hazards[i];
      if (!h.active) continue;

      if (h.kind === HAZARD_ROASTING_OVEN) {
        h.x -= scrollSpeed * dt;
        h.blastTimer += dt;
        const cycle = h.blastTimer % (ROASTING_OVEN_CONFIG.blastTelegraphSec + ROASTING_OVEN_CONFIG.blastActiveSec + 0.5);
        if (cycle < 0.5) h.blastPhase = 'warm';
        else if (cycle < 0.5 + ROASTING_OVEN_CONFIG.blastTelegraphSec) h.blastPhase = 'telegraph';
        else h.blastPhase = 'blasting';

        if (!h.scoredDodge && h.x + h.width < turkey.x) {
          h.scoredDodge = true;
          callbacks.onOvenDodged(h);
        }
        if (h.x + h.width < -80) {
          h.active = false;
          continue;
        }
      } else if (h.kind === HAZARD_CARVING_KNIFE_FALL) {
        h.x += (h.vx - scrollSpeed * 0.32) * dt;
        h.y += h.vy * dt;
        if (h.y > VIEWPORT.groundY - h.height * 0.65) {
          h.active = false;
          if (!h.scoredDodge) {
            h.scoredDodge = true;
            callbacks.onKnifeDodged(h);
          }
          continue;
        }
      } else if (h.kind === HAZARD_CARVING_CLEAVER_THROW) {
        h.x += (h.vx - scrollSpeed * 0.45) * dt;
        h.angle += h.spinSpeed * dt;
        if (!h.scoredDodge && h.x + h.width < turkey.x) {
          h.scoredDodge = true;
          callbacks.onKnifeDodged(h);
        }
        if (h.x + h.width < -60) {
          h.active = false;
          continue;
        }
      }

      if (turkey.hidingTimer > 0) continue;

      // Active hazard hurtbox (including oven heat plume when blasting).
      let hx = h.x + 6;
      let hy = h.y + 6;
      let hw = Math.max(10, h.width - 12);
      let hh = Math.max(10, h.height - 12);
      if (h.kind === HAZARD_ROASTING_OVEN && h.blastPhase === 'blasting') {
        hy -= ROASTING_OVEN_CONFIG.blastHeight * 0.55;
        hh += ROASTING_OVEN_CONFIG.blastHeight * 0.55;
      }

      if (boxesOverlap(tx, ty, tw, th, hx, hy, hw, hh)) {
        if (turkey.dashTimer > 0) {
          if (!h.nearMissChecked) {
            h.nearMissChecked = true;
            callbacks.onNarrowEscape(h, 'DASHED THROUGH!');
          }
        } else if (turkey.invulnerable <= 0) {
          if (h.kind !== HAZARD_ROASTING_OVEN) h.active = false;
          callbacks.onHazardHit(h);
        }
      } else if (
        !h.nearMissChecked &&
        boxesOverlap(tx - margin, ty - margin, tw + margin * 2, th + margin * 2, hx, hy, hw, hh)
      ) {
        h.nearMissChecked = true;
        callbacks.onNarrowEscape(h, h.kind === HAZARD_ROASTING_OVEN ? 'OVEN LEAP!' : 'KNIFE GRAZE!');
      }
    }
  }

  return {
    hazards,
    covers,
    pickups,
    resetPools,
    spawnRoastingOven,
    spawnFallingCarvingKnife,
    spawnThrownCleaver,
    spawnHidingCover,
    spawnHarvestPickup,
    findNearbyHidingCover,
    stepHazardsAndPickups,
  };
}
