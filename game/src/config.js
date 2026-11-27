// Game tuning constants, Thanksgiving autumn palette, stage lengths, turkey physics,
// Farmer Barnaby pursuit settings, and Roasting Oven & Carving Knife hazard curves.

export const VIEWPORT = {
  width: 1280,
  height: 720,
  groundY: 590,
  upperPlatformY: 420,
};

export const FIXED_STEP = 1 / 60;

export const ESCAPE_GOAL_METERS = 1200;
export const MAX_LIVES = 3;

export const TURKEY_PHYSICS = {
  width: 64,
  height: 54,
  duckHeight: 34,
  hitboxInset: 7,
  baseRunSpeed: 215,
  steerSpeed: 340,
  jumpVelocity: -670,
  gravity: 1620,
  glideGravity: 440,
  maxGlideFallSpeed: 135,
  coyoteSeconds: 0.12,
  dashSpeedBonus: 360,
  dashDuration: 0.34,
  dashCooldown: 0.95,
  dashStaminaCost: 34,
  staminaMax: 100,
  staminaRegenPerSec: 24,
  invulnerableSeconds: 1.45,
  narrowEscapeRadius: 28,
};

export const FARMER_PURSUIT_CONFIG = {
  startGapMeters: 16.0,
  maxGapMeters: 28.0,
  catchGapMeters: 0.8,
  cornerThresholdMeters: 5.5,
  baseChaseSpeed: 204,
  stageSpeedBonus: 14,
  searchDurationSeconds: 2.2,
  lungeCooldownSeconds: 3.4,
  cleaverThrowCooldown: 2.8,
  hitPenaltyMeters: 4.8,
  dashGainMeters: 3.4,
};

export const ROASTING_OVEN_CONFIG = {
  width: 84,
  height: 78,
  blastTelegraphSec: 0.75,
  blastActiveSec: 0.85,
  blastHeight: 118,
  baseIntervalSec: 2.35,
  dodgeScore: 120,
};

export const CARVING_KNIFE_CONFIG = {
  bladeWidth: 26,
  bladeHeight: 68,
  cleaverWidth: 54,
  cleaverHeight: 34,
  fallSpeed: 370,
  throwSpeedX: -390,
  baseIntervalSec: 1.15,
  dodgeScore: 75,
};

export const PICKUP_CONFIG = {
  cornScore: 50,
  cornStamina: 22,
  cranberryScore: 125,
  cranberrySpeedBoostSec: 2.5,
  pardonBadgeScore: 300,
  narrowEscapeScore: 150,
};

export const ESCAPE_MODES = [
  {
    id: 'story',
    label: 'Thanksgiving Breakout (1200m)',
    goalMeters: 1200,
    hazardMultiplier: 1.0,
    description: 'Escape from Maple Hollow Farmyard through the Barn to the Kitchen Window!',
  },
  {
    id: 'feast',
    label: 'Chef Fury Gauntlet (Hard)',
    goalMeters: 1200,
    hazardMultiplier: 1.32,
    description: 'Extra roasting ovens, faster carving knives, and relentless Farmer Barnaby!',
  },
  {
    id: 'endless',
    label: 'Endless Harvest Run',
    goalMeters: 9999,
    hazardMultiplier: 1.15,
    description: 'Survive as far as you can for the highest Thanksgiving score!',
  },
];

export const AUTUMN_PALETTE = {
  skyTop: '#1d1128',
  skyMid: '#4a1c2a',
  skyHorizon: '#b84a27',
  sunsetGlow: '#f29f4b',
  hillsFar: '#321822',
  hillsNear: '#4d231e',
  farmSoil: '#3d2214',
  farmGrass: '#7c4d1e',
  barnWood: '#7a231d',
  barnTrim: '#e5b869',
  kitchenTileA: '#2f2421',
  kitchenTileB: '#473630',
  kitchenCounter: '#8c583a',
  turkeyBody: '#7a3e1d',
  turkeyBreast: '#a85d32',
  turkeyWing: '#5c2c12',
  turkeyHead: '#7fa1c3',
  turkeyWattle: '#e63946',
  turkeyBeak: '#f4a261',
  tailFeathers: ['#c1121f', '#e0531f', '#f4a261', '#e9c46a', '#8d3b1e'],
  farmerHat: '#e9c46a',
  farmerShirt: '#c1121f',
  farmerOveralls: '#264653',
  ovenIron: '#22262e',
  ovenTrim: '#d4a359',
  ovenFire: '#ff6b1a',
  ovenGlow: '#ffd166',
  knifeSteel: '#e2e8f0',
  knifeEdge: '#ffffff',
  knifeHandle: '#5c2f16',
  hayGold: '#e9b44c',
  copperPot: '#c86d44',
  cornGold: '#ffd166',
  cranberryRed: '#e63946',
  hudBg: 'rgba(18, 12, 10, 0.88)',
  hudBorder: '#e08e45',
  textBright: '#fff8eb',
  textGold: '#ffd166',
  textDanger: '#ff5a5f',
  textSuccess: '#52b788',
  textMuted: '#cbb8a9',
};

export const FONT_STACK = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const STORAGE_KEY = 'pardon-me-turkey-escape.records.v1';
