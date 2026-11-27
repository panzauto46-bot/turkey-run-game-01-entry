// Custom Canvas 2D Thanksgiving vector art for Giblet the Turkey, Farmer Barnaby,
// 450°F Roasting Ovens, Carving Knives & Cleavers, Hay Bale / Copper Pot hiding cover,
// Harvest Pickups, and the 3 stage backdrops (Farmyard, Red Barn, Roasting Kitchen).

import { AUTUMN_PALETTE, FONT_STACK, ROASTING_OVEN_CONFIG, VIEWPORT } from './config.js';
import { FARMER_STATE_CORNER, FARMER_STATE_SEARCH } from './farmer-ai.js';
import {
  COVER_COPPER_POT,
  HAZARD_CARVING_CLEAVER_THROW,
  HAZARD_CARVING_KNIFE_FALL,
  HAZARD_ROASTING_OVEN,
  PICKUP_CRANBERRY,
  PICKUP_GOLDEN_CORN,
} from './hazards.js';
import { STAGE_BARN, STAGE_FARMYARD, STAGE_KITCHEN } from './stages.js';

export function drawRoundedBox(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

export function drawStageBackdropFarmToKitchen(ctx, state) {
  const stageIndex = state.stage.index;
  const scroll = state.distanceMeters * 22;

  // Sky / Wall gradient
  const grad = ctx.createLinearGradient(0, 0, 0, VIEWPORT.groundY);
  if (stageIndex === STAGE_FARMYARD) {
    grad.addColorStop(0, '#1a0f26');
    grad.addColorStop(0.48, '#541e2b');
    grad.addColorStop(1, '#c95b27');
  } else if (stageIndex === STAGE_BARN) {
    grad.addColorStop(0, '#231012');
    grad.addColorStop(0.55, '#4d1c18');
    grad.addColorStop(1, '#8a341c');
  } else {
    grad.addColorStop(0, '#1e1615');
    grad.addColorStop(0.5, '#352521');
    grad.addColorStop(1, '#5c3b2e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEWPORT.width, VIEWPORT.groundY);

  if (stageIndex === STAGE_FARMYARD) {
    // Harvest Moon / Autumn Sun glow
    ctx.fillStyle = 'rgba(255, 209, 102, 0.22)';
    ctx.beginPath();
    ctx.arc(1010, 175, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(1010, 175, 54, 0, Math.PI * 2);
    ctx.fill();

    // Rolling autumn hills & distant red barn silhouettes
    ctx.fillStyle = '#381921';
    ctx.beginPath();
    ctx.moveTo(0, VIEWPORT.groundY);
    for (let x = 0; x <= VIEWPORT.width; x += 80) {
      const y = 430 + Math.sin((x + scroll * 0.18) * 0.008) * 38;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEWPORT.width, VIEWPORT.groundY);
    ctx.closePath();
    ctx.fill();

    // Maple trees & wooden split-rail fence
    for (let i = -1; i < 7; i += 1) {
      const tx = ((i * 240 - (scroll * 0.45) % 240) + 1680) % 1680 - 160;
      ctx.fillStyle = '#3d1e12';
      ctx.fillRect(tx + 24, 415, 16, 175);
      ctx.fillStyle = i % 2 === 0 ? '#b52b1d' : '#d96b27';
      ctx.beginPath();
      ctx.arc(tx + 32, 395, 48, 0, Math.PI * 2);
      ctx.arc(tx + 5, 415, 34, 0, Math.PI * 2);
      ctx.arc(tx + 58, 415, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Split-rail fence
    ctx.fillStyle = '#5c3219';
    ctx.fillRect(0, VIEWPORT.groundY - 46, VIEWPORT.width, 8);
    ctx.fillRect(0, VIEWPORT.groundY - 26, VIEWPORT.width, 8);
    for (let i = -1; i < 12; i += 1) {
      const px = ((i * 130 - (scroll * 0.75) % 130) + 1560) % 1560 - 80;
      ctx.fillRect(px, VIEWPORT.groundY - 58, 12, 58);
    }
  } else if (stageIndex === STAGE_BARN) {
    // Red Barn timber beams, hayloft rafters & warm hanging lanterns
    ctx.fillStyle = 'rgba(24, 10, 8, 0.35)';
    for (let i = -1; i < 9; i += 1) {
      const bx = ((i * 180 - (scroll * 0.55) % 180) + 1620) % 1620 - 90;
      ctx.fillRect(bx, 110, 22, VIEWPORT.groundY - 110);
      // Warm barn lantern
      ctx.fillStyle = 'rgba(255, 183, 77, 0.25)';
      ctx.beginPath();
      ctx.arc(bx + 90, 195, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(bx + 84, 185, 12, 18);
      ctx.fillStyle = 'rgba(24, 10, 8, 0.35)';
    }
    ctx.fillStyle = '#3d1812';
    ctx.fillRect(0, 130, VIEWPORT.width, 18);
    ctx.fillRect(0, 310, VIEWPORT.width, 14);
  } else {
    // Stage 3: Thanksgiving Roasting Kitchen backdrop (tiled wall, counters, hanging copper pans)
    ctx.strokeStyle = 'rgba(255, 235, 210, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 120; y < VIEWPORT.groundY; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEWPORT.width, y);
      ctx.stroke();
    }
    for (let i = -1; i < 10; i += 1) {
      const kx = ((i * 160 - (scroll * 0.5) % 160) + 1600) % 1600 - 80;
      // Hanging copper skillet & kitchen shelf
      ctx.fillStyle = '#261815';
      ctx.fillRect(kx, 175, 130, 10);
      ctx.fillStyle = '#c86d44';
      ctx.beginPath();
      ctx.arc(kx + 45, 215, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e9c46a';
      ctx.beginPath();
      ctx.arc(kx + 95, 212, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Freedom Window to Sanctuary Woods on the right side of the kitchen!
    const distLeft = Math.max(0, state.goalMeters - state.distanceMeters);
    if (distLeft < 260) {
      const wx = VIEWPORT.width - 175;
      const wy = 240;
      drawRoundedBox(ctx, wx, wy, 136, 185, 12, '#1d3557', '#ffd166', 5);
      ctx.fillStyle = '#52b788';
      ctx.fillRect(wx + 10, wy + 115, 116, 60);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(wx + 92, wy + 48, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `bold 13px ${FONT_STACK}`;
      ctx.fillStyle = '#fff8eb';
      ctx.textAlign = 'center';
      ctx.fillText('FREEDOM WINDOW', wx + 68, wy - 10);
      ctx.fillStyle = '#ffd166';
      ctx.fillText(`${Math.ceil(distLeft)}m TO ESCAPE!`, wx + 68, wy + 152);
    }
  }

  // Ground floor & stage trim
  ctx.fillStyle = state.stage.groundColor;
  ctx.fillRect(0, VIEWPORT.groundY, VIEWPORT.width, VIEWPORT.height - VIEWPORT.groundY);
  ctx.fillStyle = state.stage.trimColor;
  ctx.fillRect(0, VIEWPORT.groundY, VIEWPORT.width, 7);

  // Moving ground tiles / floorboards
  for (let i = -1; i < 16; i += 1) {
    const gx = ((i * 96 - (scroll % 96)) + 1536) % 1536 - 96;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(gx, VIEWPORT.groundY + 7, 48, VIEWPORT.height - VIEWPORT.groundY - 7);
  }
}

export function drawRoastingOvenHazard(ctx, oven) {
  const { x, y, width, height, blastPhase, tempFahrenheit } = oven;

  // Heat blast plume above the oven when telegraphing or blasting!
  if (blastPhase === 'telegraph' || blastPhase === 'blasting') {
    const isBlasting = blastPhase === 'blasting';
    const plumeH = isBlasting ? ROASTING_OVEN_CONFIG.blastHeight : 54;
    const grad = ctx.createLinearGradient(x, y - plumeH, x, y);
    grad.addColorStop(0, 'rgba(255, 107, 26, 0.0)');
    grad.addColorStop(0.45, isBlasting ? 'rgba(255, 107, 26, 0.58)' : 'rgba(255, 209, 102, 0.32)');
    grad.addColorStop(1, isBlasting ? 'rgba(255, 209, 102, 0.88)' : 'rgba(255, 140, 40, 0.48)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x + 6, y - plumeH, width - 12, plumeH + 6, 12);
    ctx.fill();

    // Flame tongues
    ctx.fillStyle = isBlasting ? '#ffd166' : '#ff7b29';
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 18 + i * 24;
      const fh = isBlasting ? 55 + (i % 2) * 20 : 24;
      ctx.beginPath();
      ctx.moveTo(fx - 10, y);
      ctx.quadraticCurveTo(fx, y - fh - 14, fx + 10, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Cast-iron oven body
  drawRoundedBox(ctx, x, y, width, height, 8, AUTUMN_PALETTE.ovenIron, AUTUMN_PALETTE.ovenTrim, 3);

  // Stovetop burners
  ctx.fillStyle = '#ff5a1f';
  ctx.fillRect(x + 10, y - 5, 24, 5);
  ctx.fillRect(x + width - 34, y - 5, 24, 5);

  // Glowing oven glass window
  const windowColor = blastPhase === 'blasting' ? '#ffd166' : '#ff6b1a';
  drawRoundedBox(ctx, x + 12, y + 22, width - 24, height - 34, 5, windowColor, '#8c583a', 2);

  // Oven rack lines
  ctx.strokeStyle = '#3d1e12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 40);
  ctx.lineTo(x + width - 14, y + 40);
  ctx.moveTo(x + 14, y + 52);
  ctx.lineTo(x + width - 14, y + 52);
  ctx.stroke();

  // Temperature badge on oven top
  ctx.font = `bold 11px ${FONT_STACK}`;
  ctx.fillStyle = '#fff8eb';
  ctx.textAlign = 'center';
  ctx.fillText(`${tempFahrenheit}°F OVEN`, x + width * 0.5, y + 15);
}

export function drawCarvingKnifeHazard(ctx, knife) {
  if (knife.kind === HAZARD_CARVING_KNIFE_FALL) {
    // Danger reticle on floor directly below falling carving knife
    const distFactor = Math.max(0.2, Math.min(1, knife.y / VIEWPORT.groundY));
    ctx.fillStyle = 'rgba(255, 90, 95, 0.35)';
    ctx.beginPath();
    ctx.ellipse(
      knife.x + knife.width * 0.5,
      VIEWPORT.groundY - 3,
      14 + distFactor * 16,
      5,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Vertical danger guide line
    ctx.strokeStyle = 'rgba(255, 90, 95, 0.28)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(knife.x + knife.width * 0.5, Math.max(80, knife.y));
    ctx.lineTo(knife.x + knife.width * 0.5, VIEWPORT.groundY - 4);
    ctx.stroke();
    ctx.setLineDash([]);

    // Carving knife handle (top) & gleaming pointed steel blade (bottom)
    const cx = knife.x + knife.width * 0.5;
    drawRoundedBox(ctx, cx - 6, knife.y, 12, 22, 3, AUTUMN_PALETTE.knifeHandle, '#d4a359', 1.5);
    // Rivets
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(cx, knife.y + 7, 2, 0, Math.PI * 2);
    ctx.arc(cx, knife.y + 15, 2, 0, Math.PI * 2);
    ctx.fill();

    // Steel blade
    ctx.fillStyle = AUTUMN_PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(cx - 11, knife.y + 22);
    ctx.lineTo(cx + 11, knife.y + 22);
    ctx.lineTo(cx + 8, knife.y + knife.height - 16);
    ctx.lineTo(cx, knife.y + knife.height);
    ctx.lineTo(cx - 9, knife.y + knife.height - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = AUTUMN_PALETTE.knifeEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (knife.kind === HAZARD_CARVING_CLEAVER_THROW) {
    ctx.save();
    ctx.translate(knife.x + knife.width * 0.5, knife.y + knife.height * 0.5);
    ctx.rotate(knife.angle);
    // Butcher cleaver handle
    drawRoundedBox(ctx, 8, -5, 22, 10, 3, AUTUMN_PALETTE.knifeHandle, '#d4a359', 1.5);
    // Cleaver rectangular blade
    drawRoundedBox(ctx, -26, -15, 34, 28, 3, AUTUMN_PALETTE.knifeSteel, '#ffffff', 1.5);
    ctx.fillStyle = '#22262e';
    ctx.beginPath();
    ctx.arc(-18, -8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHidingCoverAndPickups(ctx, covers, pickups, turkey) {
  for (let i = 0; i < covers.length; i += 1) {
    const c = covers[i];
    if (!c.active) continue;
    const isNear = Math.abs((turkey.x + turkey.width * 0.5) - (c.x + c.width * 0.5)) < 80;
    if (c.kind === COVER_COPPER_POT) {
      drawRoundedBox(ctx, c.x, c.y + 8, c.width, c.height - 8, 10, AUTUMN_PALETTE.copperPot, '#ffd166', 2.5);
      drawRoundedBox(ctx, c.x - 4, c.y, c.width + 8, 12, 5, '#a4502b', '#ffd166', 2);
    } else {
      drawRoundedBox(ctx, c.x, c.y, c.width, c.height, 12, AUTUMN_PALETTE.hayGold, '#9c661c', 2.5);
      ctx.strokeStyle = '#b57c24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x + 8, c.y + 20);
      ctx.lineTo(c.x + c.width - 8, c.y + 20);
      ctx.moveTo(c.x + 8, c.y + 38);
      ctx.lineTo(c.x + c.width - 8, c.y + 38);
      ctx.stroke();
    }
    ctx.font = `bold 11px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = isNear ? '#52b788' : '#fff8eb';
    ctx.fillText(isNear ? '[E/S] HIDE NOW!' : `HIDE: ${c.label.toUpperCase()}`, c.x + c.width * 0.5, c.y - 7);
  }

  for (let i = 0; i < pickups.length; i += 1) {
    const p = pickups[i];
    if (!p.active) continue;
    const py = p.y + Math.sin(p.bobPhase) * 6;
    const cx = p.x + p.width * 0.5;
    const cy = py + p.height * 0.5;
    if (p.kind === PICKUP_GOLDEN_CORN) {
      ctx.fillStyle = '#52b788';
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy + 4, 6, 12, -0.35, 0, Math.PI * 2);
      ctx.ellipse(cx + 5, cy + 4, 6, 12, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = AUTUMN_PALETTE.cornGold;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 7, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === PICKUP_CRANBERRY) {
      ctx.fillStyle = AUTUMN_PALETTE.cranberryRed;
      ctx.beginPath();
      ctx.arc(cx - 5, cy + 2, 7, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy + 2, 7, 0, Math.PI * 2);
      ctx.arc(cx, cy - 5, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRoundedBox(ctx, cx - 13, cy - 13, 26, 26, 13, '#52b788', '#ffd166', 2.5);
      ctx.font = `bold 12px ${FONT_STACK}`;
      ctx.fillStyle = '#fff8eb';
      ctx.textAlign = 'center';
      ctx.fillText('+1', cx, cy + 4);
    }
  }
}

export function drawFarmerBarnaby(ctx, farmer) {
  const x = farmer.screenX;
  const y = farmer.screenY;
  const stride = Math.sin(farmer.animPhase) * 9;

  // Search cone when Farmer Barnaby is scanning for a hidden turkey
  if (farmer.state === FARMER_STATE_SEARCH) {
    ctx.save();
    ctx.translate(x + 48, y + 26);
    ctx.rotate(farmer.searchConeAngle);
    const coneGrad = ctx.createLinearGradient(0, 0, 210, 0);
    coneGrad.addColorStop(0, 'rgba(255, 209, 102, 0.42)');
    coneGrad.addColorStop(1, 'rgba(255, 209, 102, 0.0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(210, -55);
    ctx.lineTo(210, 55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Boots & animated legs
  ctx.fillStyle = '#1d2d35';
  ctx.fillRect(x + 14 + stride, y + 66, 13, 24);
  ctx.fillRect(x + 30 - stride, y + 66, 13, 24);

  // Plaid shirt & denim overalls torso
  drawRoundedBox(ctx, x + 10, y + 28, 38, 42, 8, AUTUMN_PALETTE.farmerShirt, '#1d2d35', 2);
  drawRoundedBox(ctx, x + 14, y + 40, 30, 30, 5, AUTUMN_PALETTE.farmerOveralls);

  // Head, mustache & straw/chef hat
  ctx.fillStyle = '#f2c6a0';
  ctx.beginPath();
  ctx.arc(x + 29, y + 16, 14, 0, Math.PI * 2);
  ctx.fill();
  // Mustache
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(x + 24, y + 20, 16, 5);
  // Straw brim & crown
  drawRoundedBox(ctx, x + 6, y - 2, 46, 8, 4, AUTUMN_PALETTE.farmerHat, '#8c583a', 1.5);
  drawRoundedBox(ctx, x + 15, y - 14, 28, 14, 5, AUTUMN_PALETTE.farmerHat, '#8c583a', 1.5);

  // Swinging carving cleaver / net arm
  ctx.save();
  ctx.translate(x + 42, y + 36);
  ctx.rotate(farmer.netSwingAngle);
  // Cleaver in hand
  drawRoundedBox(ctx, 4, -6, 14, 7, 2, AUTUMN_PALETTE.knifeHandle);
  drawRoundedBox(ctx, 16, -18, 22, 24, 3, AUTUMN_PALETTE.knifeSteel, '#ffffff', 1.5);
  ctx.restore();

  // Farmer status label & comic speech bubble
  const badgeColor = farmer.state === FARMER_STATE_CORNER ? '#ff5a5f' : '#ffd166';
  drawRoundedBox(ctx, x - 12, y - 40, 128, 20, 6, 'rgba(18, 12, 10, 0.88)', badgeColor, 1.5);
  ctx.font = `bold 11px ${FONT_STACK}`;
  ctx.fillStyle = badgeColor;
  ctx.textAlign = 'center';
  ctx.fillText(`FARMER · ${farmer.gapMeters.toFixed(1)}m`, x + 52, y - 26);

  if (farmer.calloutTimer > 0 && farmer.callout) {
    const bubbleW = Math.max(148, farmer.callout.length * 7.2);
    const bx = Math.max(12, x - 10);
    const by = y - 70;
    drawRoundedBox(ctx, bx, by, bubbleW, 24, 8, '#fff8eb', '#c1121f', 2);
    ctx.font = `bold 11px ${FONT_STACK}`;
    ctx.fillStyle = '#1d1128';
    ctx.textAlign = 'center';
    ctx.fillText(farmer.callout, bx + bubbleW * 0.5, by + 16);
  }
}

export function drawTurkeyCharacter(ctx, turkey) {
  // Blink when invulnerable unless dashing
  if (turkey.invulnerable > 0 && turkey.dashTimer <= 0 && Math.floor(turkey.invulnerable * 12) % 2 === 1) {
    ctx.globalAlpha = 0.48;
  }

  const cx = turkey.x + turkey.width * 0.5;
  const cy = turkey.y + turkey.height * 0.55;

  // Dash speed rings when feather-dashing
  if (turkey.dashTimer > 0) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - i * 18, cy, 24 - i * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (turkey.hidingTimer > 0) {
    // Peeking eyes badge while hidden inside Hay Bale or Copper Stockpot
    drawRoundedBox(ctx, cx - 44, turkey.y - 26, 88, 22, 7, 'rgba(20, 60, 40, 0.92)', '#52b788', 2);
    ctx.font = `bold 11px ${FONT_STACK}`;
    ctx.fillStyle = '#fff8eb';
    ctx.textAlign = 'center';
    ctx.fillText('STEALTH HIDDEN', cx, turkey.y - 11);
    ctx.globalAlpha = 1;
    return;
  }

  // 7-feather autumn tail fan
  const feathers = AUTUMN_PALETTE.tailFeathers;
  for (let i = 0; i < 7; i += 1) {
    const angle = -1.95 + i * 0.28 + Math.sin(turkey.wingPhase) * 0.05;
    ctx.save();
    ctx.translate(cx - 12, cy + 2);
    ctx.rotate(angle);
    drawRoundedBox(ctx, -7, -34, 14, 34, 7, feathers[i % feathers.length], '#2b1309', 1.5);
    ctx.restore();
  }

  // Running legs
  const legSwing = Math.sin(turkey.runPhase) * 8;
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 4, turkey.y + turkey.height - 10);
  ctx.lineTo(cx - 6 + legSwing, turkey.y + turkey.height + 2);
  ctx.moveTo(cx + 6, turkey.y + turkey.height - 10);
  ctx.lineTo(cx + 8 - legSwing, turkey.y + turkey.height + 2);
  ctx.stroke();

  // Plump turkey body
  ctx.fillStyle = AUTUMN_PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 23, turkey.ducking ? 15 : 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1309';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Flapping wing
  const wingOffset = Math.sin(turkey.wingPhase) * 5;
  ctx.fillStyle = AUTUMN_PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(cx - 2, cy + wingOffset * 0.4, 14, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head, wide comic eye, golden beak & red wattle
  const hx = cx + 19;
  const hy = turkey.y + (turkey.ducking ? 10 : 12);
  ctx.fillStyle = AUTUMN_PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(hx, hy, 11, 0, Math.PI * 2);
  ctx.fill();

  // Beak
  ctx.fillStyle = AUTUMN_PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(hx + 9, hy - 3);
  ctx.lineTo(hx + 21, hy + 1);
  ctx.lineTo(hx + 9, hy + 5);
  ctx.closePath();
  ctx.fill();

  // Red wattle / snood
  ctx.fillStyle = AUTUMN_PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(hx + 8, hy + 9, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(hx + 3, hy - 2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#11141b';
  ctx.beginPath();
  ctx.arc(hx + 4.2, hy - 2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
}

export function drawParticleFeathersAndCallouts(ctx, particles, callouts) {
  for (let i = 0; i < particles.length; i += 1) {
    const p = particles[i];
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, p.timer / p.maxTimer);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, p.timer * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < callouts.length; i += 1) {
    const c = callouts[i];
    if (!c.active) continue;
    ctx.globalAlpha = Math.min(1, c.timer * 1.2);
    ctx.font = `bold 15px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#140c08';
    ctx.lineWidth = 4;
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.globalAlpha = 1;
}
