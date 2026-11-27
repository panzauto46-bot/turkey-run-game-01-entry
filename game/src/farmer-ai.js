// Farmer Barnaby's pursuit, search, and cornering AI state machine.
// Tracks the gap behind Giblet the Turkey, switches to SEARCH_COVER when Giblet
// ducks into a hay bale or copper stockpot, and enters CORNER_LUNGE when close.

import { FARMER_PURSUIT_CONFIG, VIEWPORT } from './config.js';

export const FARMER_STATE_CHASE = 'CHASING';
export const FARMER_STATE_SEARCH = 'SEARCHING';
export const FARMER_STATE_CORNER = 'CORNERING';
export const FARMER_STATE_BAFLED = 'BAFFLED';

const CALLOUTS_CHASE = [
  'GET IN THE ROASTING PAN!',
  '450°F AND PREHEATED!',
  'COME BACK HERE, DINNER!',
  'PASS THE CRANBERRY SAUCE!',
];

const CALLOUTS_SEARCH = [
  'WHERE DID THAT TURKEY HIDE?!',
  'BEHIND THE HAY OR THE POT?!',
  'I HEARD A GOBBLE!',
];

const CALLOUTS_CORNER = [
  'GOTCHA CORNERED NOW!',
  'CARVING KNIFE READY!',
  'NO ESCAPE FROM MY KITCHEN!',
];

const CALLOUTS_BAFFLED = [
  'BAMBOOZLED BY A BIRD!',
  'HEY! MY HAT!',
];

export function createFarmerPursuitAI(random) {
  const farmer = {
    gapMeters: FARMER_PURSUIT_CONFIG.startGapMeters,
    screenX: 88,
    screenY: VIEWPORT.groundY - 88,
    state: FARMER_STATE_CHASE,
    stateTimer: 0,
    lungeCooldown: 2.0,
    cleaverCooldown: 1.8,
    alertLevel: 0.45,
    searchConeAngle: 0,
    callout: CALLOUTS_CHASE[0],
    calloutTimer: 2.5,
    animPhase: 0,
    netSwingAngle: 0,
    spottedCount: 0,
    evadedCount: 0,
  };

  function pickCallout(list) {
    return list[Math.floor(random() * list.length) % list.length];
  }

  function resetFarmerPursuit() {
    farmer.gapMeters = FARMER_PURSUIT_CONFIG.startGapMeters;
    farmer.screenX = 88;
    farmer.screenY = VIEWPORT.groundY - 88;
    farmer.state = FARMER_STATE_CHASE;
    farmer.stateTimer = 0;
    farmer.lungeCooldown = 2.0;
    farmer.cleaverCooldown = 1.8;
    farmer.alertLevel = 0.45;
    farmer.searchConeAngle = 0;
    farmer.callout = CALLOUTS_CHASE[0];
    farmer.calloutTimer = 2.5;
    farmer.animPhase = 0;
    farmer.netSwingAngle = 0;
    farmer.spottedCount = 0;
    farmer.evadedCount = 0;
  }

  function onTurkeyHiddenInCover() {
    if (farmer.state === FARMER_STATE_CORNER && farmer.gapMeters < 3.6) {
      // Too close! Farmer sees the turkey duck into cover if right on its tail.
      farmer.callout = 'I SAW YOU DUCK IN THERE!';
      farmer.calloutTimer = 1.6;
      return false;
    }
    farmer.state = FARMER_STATE_SEARCH;
    farmer.stateTimer = FARMER_PURSUIT_CONFIG.searchDurationSeconds;
    farmer.callout = pickCallout(CALLOUTS_SEARCH);
    farmer.calloutTimer = 2.2;
    farmer.gapMeters = Math.min(FARMER_PURSUIT_CONFIG.maxGapMeters, farmer.gapMeters + 4.8);
    farmer.evadedCount += 1;
    return true;
  }

  function onTurkeyHitHazard() {
    farmer.gapMeters = Math.max(1.5, farmer.gapMeters - FARMER_PURSUIT_CONFIG.hitPenaltyMeters);
    farmer.state = farmer.gapMeters <= FARMER_PURSUIT_CONFIG.cornerThresholdMeters
      ? FARMER_STATE_CORNER
      : FARMER_STATE_CHASE;
    farmer.callout = pickCallout(CALLOUTS_CORNER);
    farmer.calloutTimer = 2.0;
    farmer.alertLevel = 1.0;
    farmer.spottedCount += 1;
  }

  function onTurkeyFeatherDash() {
    farmer.gapMeters = Math.min(
      FARMER_PURSUIT_CONFIG.maxGapMeters,
      farmer.gapMeters + FARMER_PURSUIT_CONFIG.dashGainMeters,
    );
    if (farmer.state === FARMER_STATE_CORNER && farmer.gapMeters > FARMER_PURSUIT_CONFIG.cornerThresholdMeters) {
      farmer.state = FARMER_STATE_BAFLED;
      farmer.stateTimer = 1.1;
      farmer.callout = pickCallout(CALLOUTS_BAFFLED);
      farmer.calloutTimer = 1.5;
    }
  }

  function stepFarmerPursuitAI(dt, turkey, stage, spawnThrownCleaver) {
    farmer.animPhase += dt * (farmer.state === FARMER_STATE_CORNER ? 11 : 8);
    farmer.calloutTimer = Math.max(0, farmer.calloutTimer - dt);
    farmer.lungeCooldown = Math.max(0, farmer.lungeCooldown - dt);
    farmer.cleaverCooldown = Math.max(0, farmer.cleaverCooldown - dt);

    if (turkey.hidingTimer > 0) {
      farmer.searchConeAngle = Math.sin(farmer.animPhase * 0.7) * 0.45;
      farmer.gapMeters = Math.min(FARMER_PURSUIT_CONFIG.maxGapMeters, farmer.gapMeters + dt * 3.2);
    } else if (farmer.state === FARMER_STATE_SEARCH || farmer.state === FARMER_STATE_BAFLED) {
      farmer.stateTimer -= dt;
      farmer.searchConeAngle = Math.sin(farmer.animPhase * 0.8) * 0.5;
      if (farmer.stateTimer <= 0) {
        farmer.state = FARMER_STATE_CHASE;
        farmer.callout = pickCallout(CALLOUTS_CHASE);
        farmer.calloutTimer = 2.0;
      }
    } else {
      // Farmer actively closes or loses ground depending on turkey speed & stage intensity.
      const desiredSpeed = FARMER_PURSUIT_CONFIG.baseChaseSpeed + stage.farmerSpeedBonus;
      const speedDiff = (turkey.forwardSpeed - desiredSpeed) / 55;
      farmer.gapMeters = Math.max(
        0,
        Math.min(FARMER_PURSUIT_CONFIG.maxGapMeters, farmer.gapMeters + speedDiff * dt),
      );

      if (farmer.gapMeters <= FARMER_PURSUIT_CONFIG.cornerThresholdMeters) {
        if (farmer.state !== FARMER_STATE_CORNER) {
          farmer.state = FARMER_STATE_CORNER;
          farmer.callout = pickCallout(CALLOUTS_CORNER);
          farmer.calloutTimer = 2.2;
          farmer.spottedCount += 1;
        }
        farmer.netSwingAngle = Math.sin(farmer.animPhase * 1.6) * 0.65;
        if (farmer.lungeCooldown <= 0) {
          farmer.lungeCooldown = FARMER_PURSUIT_CONFIG.lungeCooldownSeconds;
          farmer.gapMeters = Math.max(0.85, farmer.gapMeters - 1.1);
        }
      } else {
        farmer.state = FARMER_STATE_CHASE;
        farmer.netSwingAngle = Math.sin(farmer.animPhase) * 0.25;
        if (farmer.calloutTimer <= 0 && random() < 0.02) {
          farmer.callout = pickCallout(CALLOUTS_CHASE);
          farmer.calloutTimer = 2.4;
        }
      }

      // Farmer throws a spinning carving cleaver downrange when chasing or cornering!
      if (farmer.cleaverCooldown <= 0 && typeof spawnThrownCleaver === 'function') {
        farmer.cleaverCooldown = Math.max(1.35, FARMER_PURSUIT_CONFIG.cleaverThrowCooldown - stage.index * 0.35);
        spawnThrownCleaver(farmer.screenX + 56, farmer.screenY + 24, turkey.y);
      }
    }

    farmer.alertLevel = Math.max(
      0.15,
      Math.min(1, 1 - (farmer.gapMeters - 2) / (FARMER_PURSUIT_CONFIG.maxGapMeters - 2)),
    );

    // Map gapMeters (0.8m..28m) to screen X behind the turkey so the player always sees the chase distance.
    const maxVisualBehind = Math.max(110, turkey.x - 44);
    const normalizedGap = Math.max(0, Math.min(1, farmer.gapMeters / FARMER_PURSUIT_CONFIG.maxGapMeters));
    farmer.screenX = Math.round(turkey.x - 54 - normalizedGap * (maxVisualBehind - 54));
    farmer.screenY = VIEWPORT.groundY - 92;

    return farmer.gapMeters <= FARMER_PURSUIT_CONFIG.catchGapMeters && turkey.invulnerable <= 0;
  }

  return {
    farmer,
    resetFarmerPursuit,
    onTurkeyHiddenInCover,
    onTurkeyHitHazard,
    onTurkeyFeatherDash,
    stepFarmerPursuitAI,
  };
}
