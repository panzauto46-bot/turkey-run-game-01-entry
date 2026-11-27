// Progressive 3-stage Thanksgiving escape route from Maple Hollow Farmyard (0m-400m)
// through the Old Red Barn & Hayloft (400m-800m) to the Roasting Kitchen Gauntlet (800m-1200m).

export const STAGE_FARMYARD = 0;
export const STAGE_BARN = 1;
export const STAGE_KITCHEN = 2;

export const STAGES_FARMYARD_TO_KITCHEN = [
  {
    index: STAGE_FARMYARD,
    id: 'farmyard',
    title: 'Stage 1: Maple Hollow Farmyard',
    subtitle: 'Leap outdoor brick smoke-ovens, dodge falling cleavers & hide in hay bales!',
    startMeters: 0,
    endMeters: 400,
    ovenIntervalScale: 1.0,
    knifeIntervalScale: 1.0,
    farmerSpeedBonus: 0,
    coverKind: 'hay_bale',
    coverLabel: 'Hay Bale',
    skyTint: '#3e1929',
    groundColor: '#4c2b16',
    trimColor: '#d98a3c',
  },
  {
    index: STAGE_BARN,
    id: 'barn',
    title: 'Stage 2: Old Red Barn & Hayloft',
    subtitle: 'Use hayloft rafters, evade pulley carving knives & outrun Farmer Barnaby!',
    startMeters: 400,
    endMeters: 800,
    ovenIntervalScale: 0.82,
    knifeIntervalScale: 0.78,
    farmerSpeedBonus: 16,
    coverKind: 'hay_stack',
    coverLabel: 'Barn Haystack',
    skyTint: '#4d1a1a',
    groundColor: '#592518',
    trimColor: '#e6a94e',
  },
  {
    index: STAGE_KITCHEN,
    id: 'kitchen',
    title: 'Stage 3: Thanksgiving Roasting Kitchen',
    subtitle: 'Dodge blazing 450°F double ovens & butcher knives to reach the Open Window!',
    startMeters: 800,
    endMeters: 1200,
    ovenIntervalScale: 0.66,
    knifeIntervalScale: 0.62,
    farmerSpeedBonus: 32,
    coverKind: 'copper_pot',
    coverLabel: 'Copper Stockpot',
    skyTint: '#2b1816',
    groundColor: '#362723',
    trimColor: '#f4a261',
  },
];

export function getStageAtDistance(distanceMeters) {
  if (distanceMeters >= 800) return STAGES_FARMYARD_TO_KITCHEN[STAGE_KITCHEN];
  if (distanceMeters >= 400) return STAGES_FARMYARD_TO_KITCHEN[STAGE_BARN];
  return STAGES_FARMYARD_TO_KITCHEN[STAGE_FARMYARD];
}

export function getStageProgressFraction(distanceMeters, goalMeters = 1200) {
  return Math.max(0, Math.min(1, distanceMeters / Math.max(1, goalMeters)));
}

export function getStageHazardProfile(distanceMeters, modeMultiplier = 1.0) {
  const stage = getStageAtDistance(distanceMeters);
  const ramp = 1 + Math.min(0.65, distanceMeters / 1800);
  return {
    stage,
    ovenInterval: (2.35 * stage.ovenIntervalScale) / (ramp * modeMultiplier),
    knifeInterval: (1.12 * stage.knifeIntervalScale) / (ramp * modeMultiplier),
    coverInterval: 3.1 / Math.sqrt(modeMultiplier),
    pickupInterval: 1.35,
    scrollSpeed: (230 + stage.farmerSpeedBonus * 1.4) * Math.min(1.35, 0.95 + ramp * 0.15),
  };
}
