// Full canvas renderer for "Pardon Me! — The Great Thanksgiving Turkey Escape".
// Renders the 1280x720 playfield, top HUD (Score, Distance 0m->1200m across 3 stages,
// Lives, Farmer Pursuit Radar, Dash Stamina, Combo), Title Screen, Pause Screen,
// and the Caught / Escaped End Screen with Restart and Run Statistics.

import {
  drawFarmerBarnaby,
  drawHidingCoverAndPickups,
  drawParticleFeathersAndCallouts,
  drawRoastingOvenHazard,
  drawCarvingKnifeHazard,
  drawRoundedBox,
  drawStageBackdropFarmToKitchen,
  drawTurkeyCharacter,
} from './art-sprites.js';
import { AUTUMN_PALETTE, ESCAPE_MODES, FONT_STACK, MAX_LIVES, TURKEY_PHYSICS, VIEWPORT } from './config.js';
import { HAZARD_ROASTING_OVEN } from './hazards.js';
import { getStageProgressFraction } from './stages.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_END = 'end';

export function createGameRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, offsetX: 0, offsetY: 0 };

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * dpr);
    const h = Math.round(window.innerHeight * dpr);
    canvas.width = w;
    canvas.height = h;
    view.scale = Math.min(w / VIEWPORT.width, h / VIEWPORT.height);
    view.offsetX = (w - VIEWPORT.width * view.scale) * 0.5;
    view.offsetY = (h - VIEWPORT.height * view.scale) * 0.5;
  }

  function drawGameplayHud(state, records, isMuted) {
    // 1. Left HUD Card: Score, Combo & Feather Lives
    drawRoundedBox(ctx, 18, 14, 315, 76, 12, AUTUMN_PALETTE.hudBg, AUTUMN_PALETTE.hudBorder, 2);
    ctx.textAlign = 'left';
    ctx.font = `bold 12px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textMuted;
    ctx.fillText('SCORE', 32, 34);
    ctx.font = `bold 26px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textGold;
    ctx.fillText(state.score.toLocaleString('en-US'), 32, 62);

    // Combo pill
    drawRoundedBox(
      ctx,
      148,
      24,
      74,
      24,
      8,
      state.combo > 1 ? 'rgba(224, 83, 31, 0.35)' : 'rgba(255,255,255,0.08)',
      state.combo > 1 ? '#ffd166' : '#6c584c',
      1.5,
    );
    ctx.font = `bold 13px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = state.combo > 1 ? '#ffd166' : AUTUMN_PALETTE.textMuted;
    ctx.fillText(`COMBO x${state.combo}`, 185, 41);

    // Lives (3 Feather Hearts)
    ctx.textAlign = 'left';
    ctx.font = `bold 12px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textMuted;
    ctx.fillText('LIVES:', 148, 72);
    for (let i = 0; i < MAX_LIVES; i += 1) {
      const alive = i < state.lives;
      drawRoundedBox(
        ctx,
        196 + i * 40,
        54,
        34,
        24,
        7,
        alive ? '#c1121f' : 'rgba(255,255,255,0.08)',
        alive ? '#ffd166' : '#5c4b43',
        1.5,
      );
      ctx.font = `bold 12px ${FONT_STACK}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = alive ? '#fff8eb' : '#6c584c';
      ctx.fillText(alive ? 'LIFE' : 'X', 213 + i * 40, 70);
    }

    // 2. Center HUD Card: Escape Distance Progress Bar (0m -> 1200m Farmyard -> Barn -> Kitchen)
    drawRoundedBox(ctx, 348, 14, 564, 76, 12, AUTUMN_PALETTE.hudBg, AUTUMN_PALETTE.hudBorder, 2);
    ctx.textAlign = 'left';
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textBright;
    ctx.fillText(state.stage.title.toUpperCase(), 366, 36);

    ctx.textAlign = 'right';
    ctx.font = `bold 15px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textGold;
    ctx.fillText(
      `DISTANCE: ${Math.floor(state.distanceMeters)}m / ${state.goalMeters}m`,
      894,
      36,
    );

    // Track bar with 3 Stage Zones
    const barX = 366;
    const barY = 47;
    const barW = 528;
    const barH = 16;
    drawRoundedBox(ctx, barX, barY, barW, barH, 8, '#2b1c17', '#7c4d1e', 1.5);
    const prog = getStageProgressFraction(state.distanceMeters, state.goalMeters);
    const fillW = Math.max(12, Math.round(barW * prog));
    const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, '#e0531f');
    barGrad.addColorStop(0.5, '#f4a261');
    barGrad.addColorStop(1, '#52b788');
    drawRoundedBox(ctx, barX, barY, fillW, barH, 8, barGrad);

    // Stage milestone markers (400m Barn, 800m Kitchen, 1200m Escape)
    ctx.font = `bold 10px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = AUTUMN_PALETTE.textMuted;
    ctx.fillText('0m FARMYARD', barX + 42, barY + 30);
    ctx.fillText('400m RED BARN', barX + barW * 0.333, barY + 30);
    ctx.fillText('800m KITCHEN', barX + barW * 0.666, barY + 30);
    ctx.fillStyle = '#52b788';
    ctx.fillText('1200m FREEDOM', barX + barW - 44, barY + 30);

    // 3. Right HUD Card: Farmer Pursuit Radar & Feather Dash Stamina
    drawRoundedBox(ctx, 926, 14, 336, 76, 12, AUTUMN_PALETTE.hudBg, AUTUMN_PALETTE.hudBorder, 2);
    const gap = state.farmer.gapMeters;
    const danger = gap < 5.8;
    ctx.textAlign = 'left';
    ctx.font = `bold 13px ${FONT_STACK}`;
    ctx.fillStyle = danger ? AUTUMN_PALETTE.textDanger : AUTUMN_PALETTE.textBright;
    ctx.fillText(`FARMER BARNABY: ${gap.toFixed(1)}m (${state.farmer.state})`, 942, 36);

    // Dash Stamina Meter
    ctx.font = `bold 11px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textMuted;
    ctx.fillText('FEATHER DASH [SHIFT]:', 942, 58);
    const stamW = 148;
    const stamFrac = Math.max(0, Math.min(1, state.turkey.stamina / TURKEY_PHYSICS.staminaMax));
    drawRoundedBox(ctx, 1084, 46, stamW, 14, 7, '#2b1c17', '#7c4d1e', 1);
    const dashReady = state.turkey.stamina >= TURKEY_PHYSICS.dashStaminaCost && state.turkey.dashCooldown <= 0;
    drawRoundedBox(
      ctx,
      1084,
      46,
      Math.max(6, stamW * stamFrac),
      14,
      7,
      dashReady ? '#52b788' : '#f4a261',
    );

    ctx.font = `bold 11px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textMuted;
    ctx.fillText(
      `OVENS: ${state.ovensDodged} · KNIVES: ${state.knivesDodged} · BEST: ${records.bestScore.toLocaleString('en-US')}${isMuted ? ' · [M] MUTED' : ''}`,
      942,
      78,
    );

    // Bottom quick controls legend bar
    drawRoundedBox(ctx, 250, VIEWPORT.height - 38, 780, 28, 8, 'rgba(18, 12, 10, 0.82)', '#7c4d1e', 1.5);
    ctx.font = `bold 12px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textBright;
    ctx.textAlign = 'center';
    ctx.fillText(
      'CONTROLS: [A/D or ←/→] Dodge · [W / SPACE / CLICK] Jump & Hold to Glide · [SHIFT] Feather Dash · [E / S] Hide in Hay/Pot · [P] Pause',
      VIEWPORT.width * 0.5,
      VIEWPORT.height - 20,
    );
  }

  function drawTitleScreenOverlay(state, records) {
    // Translucent top-center showcase banner so the live background action (Giblet, Farmer Barnaby,
    // 450°F Roasting Oven, Carving Knife, Hay Bale) remains clearly visible underneath!
    const boxX = 110;
    const boxY = 20;
    const boxW = 1060;
    const boxH = 335;
    drawRoundedBox(ctx, boxX, boxY, boxW, boxH, 18, 'rgba(18, 10, 8, 0.90)', '#ffd166', 3);

    // Top tag pill
    drawRoundedBox(ctx, VIEWPORT.width * 0.5 - 230, boxY + 14, 460, 26, 13, '#c1121f', '#ffd166', 1.5);
    ctx.font = `bold 13px ${FONT_STACK}`;
    ctx.fillStyle = '#fff8eb';
    ctx.textAlign = 'center';
    ctx.fillText('THANKSGIVING STEALTH & ACTION RUNNER · 3 STAGES TO FREEDOM', VIEWPORT.width * 0.5, boxY + 32);

    // Main game title
    ctx.font = `bold 44px ${FONT_STACK}`;
    ctx.fillStyle = '#ffd166';
    ctx.fillText('PARDON ME! — THE GREAT TURKEY ESCAPE', VIEWPORT.width * 0.5, boxY + 84);

    ctx.font = `bold 16px ${FONT_STACK}`;
    ctx.fillStyle = '#fff8eb';
    ctx.fillText(
      'Play as Giblet the Turkey escaping Thanksgiving dinner! Outrun Farmer Barnaby, leap 450°F Roasting Ovens & dodge Carving Knives.',
      VIEWPORT.width * 0.5,
      boxY + 114,
    );

    // 3 Stage & Mechanic Feature Cards inside the Title panel
    const cards = [
      {
        title: '1. FARMYARD -> BARN -> KITCHEN',
        line1: 'Sprint 1200m across 3 escalating zones',
        line2: 'to reach the Open Kitchen Window!',
        border: '#f4a261',
      },
      {
        title: '2. DODGE OVENS & CARVING KNIVES',
        line1: 'Leap blazing 450°F Roasting Ovens, evade',
        line2: 'Carving Knives & score Narrow Escapes!',
        border: '#ff5a5f',
      },
      {
        title: '3. HIDE IN HAY & OUTRUN FARMER',
        line1: 'Duck into Hay Bales & Copper Pots [E/S]',
        line2: 'or Feather Dash [SHIFT] when cornered!',
        border: '#52b788',
      },
    ];
    for (let i = 0; i < cards.length; i += 1) {
      const cx = boxX + 26 + i * 342;
      const cy = boxY + 132;
      drawRoundedBox(ctx, cx, cy, 324, 78, 10, 'rgba(43, 24, 19, 0.92)', cards[i].border, 2);
      ctx.font = `bold 13px ${FONT_STACK}`;
      ctx.fillStyle = cards[i].border;
      ctx.textAlign = 'left';
      ctx.fillText(cards[i].title, cx + 14, cy + 24);
      ctx.font = `12px ${FONT_STACK}`;
      ctx.fillStyle = AUTUMN_PALETTE.textBright;
      ctx.fillText(cards[i].line1, cx + 14, cy + 46);
      ctx.fillText(cards[i].line2, cx + 14, cy + 64);
    }

    // Mode selector pills
    for (let i = 0; i < ESCAPE_MODES.length; i += 1) {
      const m = ESCAPE_MODES[i];
      const active = i === state.modeIndex;
      const mx = boxX + 26 + i * 342;
      const my = boxY + 222;
      drawRoundedBox(
        ctx,
        mx,
        my,
        324,
        34,
        8,
        active ? 'rgba(82, 183, 136, 0.28)' : 'rgba(255, 255, 255, 0.06)',
        active ? '#52b788' : '#6c584c',
        active ? 2 : 1,
      );
      ctx.font = `bold 13px ${FONT_STACK}`;
      ctx.fillStyle = active ? '#52b788' : AUTUMN_PALETTE.textMuted;
      ctx.textAlign = 'center';
      ctx.fillText(`[${i + 1}] ${m.label}${active ? ' (ACTIVE)' : ''}`, mx + 162, my + 22);
    }

    // Start CTA button
    drawRoundedBox(ctx, VIEWPORT.width * 0.5 - 290, boxY + 270, 580, 48, 12, '#52b788', '#ffd166', 2.5);
    ctx.font = `bold 21px ${FONT_STACK}`;
    ctx.fillStyle = '#140c08';
    ctx.textAlign = 'center';
    ctx.fillText('▶ PRESS SPACE OR CLICK TO START ESCAPE RUN', VIEWPORT.width * 0.5, boxY + 301);

    // Best score badge
    ctx.font = `bold 13px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textGold;
    ctx.textAlign = 'right';
    ctx.fillText(
      `BEST SCORE: ${records.bestScore.toLocaleString('en-US')} · ESCAPES: ${records.escapesCount}`,
      boxX + boxW - 26,
      boxY + 36,
    );
  }

  function drawCaughtOrEscapedEndScreen(state, records) {
    const escaped = state.outcome === 'escaped';
    const panelX = 90;
    const panelY = 104;
    const panelW = 1100;
    const panelH = 468;

    drawRoundedBox(
      ctx,
      panelX,
      panelY,
      panelW,
      panelH,
      18,
      'rgba(18, 10, 8, 0.93)',
      escaped ? '#52b788' : '#ff5a5f',
      3.5,
    );

    // Outcome Header Banner
    drawRoundedBox(
      ctx,
      panelX + 28,
      panelY + 20,
      panelW - 56,
      64,
      12,
      escaped ? 'rgba(82, 183, 136, 0.25)' : 'rgba(255, 90, 95, 0.25)',
      escaped ? '#52b788' : '#ff5a5f',
      2,
    );
    ctx.textAlign = 'center';
    ctx.font = `bold 32px ${FONT_STACK}`;
    ctx.fillStyle = escaped ? '#52b788' : '#ff5a5f';
    ctx.fillText(
      escaped
        ? 'ESCAPED THANKSGIVING DINNER! — PRESIDENTIAL PARDON EARNED!'
        : 'CAUGHT FOR THANKSGIVING DINNER! — RUN ENDED',
      VIEWPORT.width * 0.5,
      panelY + 54,
    );
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillStyle = '#fff8eb';
    ctx.fillText(
      escaped
        ? 'Giblet leaped out the Roasting Kitchen window into Sanctuary Woods while Farmer Barnaby was left holding an empty pan!'
        : state.caughtReason || 'Farmer Barnaby cornered Giblet in the kitchen! Hit Space or Click to restart your escape run.',
      VIEWPORT.width * 0.5,
      panelY + 76,
    );

    // Left Card: ESCAPED / RUN PERFORMANCE BREAKDOWN
    const leftX = panelX + 28;
    const cardY = panelY + 100;
    const cardW = 510;
    const cardH = 266;
    drawRoundedBox(ctx, leftX, cardY, cardW, cardH, 12, 'rgba(38, 22, 17, 0.95)', '#ffd166', 2);
    ctx.textAlign = 'left';
    ctx.font = `bold 16px ${FONT_STACK}`;
    ctx.fillStyle = '#ffd166';
    ctx.fillText('RUN STATS & ESCAPE SCORECARD', leftX + 20, cardY + 30);

    const rows = [
      ['FINAL SCORE', `${state.score.toLocaleString('en-US')} pts (Best: ${records.bestScore.toLocaleString('en-US')})`],
      ['ESCAPE DISTANCE', `${Math.floor(state.distanceMeters)}m / ${state.goalMeters}m (${state.stage.title})`],
      ['450°F OVENS LEAPED', `${state.ovensDodged} Roasting Ovens Dodged`],
      ['CARVING KNIVES EVADED', `${state.knivesDodged} Blades & Cleavers Dodged`],
      ['NARROW ESCAPES & COMBO', `${state.narrowEscapes} Close Calls (Max Combo x${state.maxCombo})`],
      ['STEALTH HAY / POT HIDES', `${state.timesHidden} Times Baffled Farmer Barnaby`],
      ['LIVES REMAINING', `${state.lives} / ${MAX_LIVES} Feather Lives`],
    ];
    for (let i = 0; i < rows.length; i += 1) {
      const ry = cardY + 62 + i * 29;
      ctx.font = `bold 13px ${FONT_STACK}`;
      ctx.fillStyle = AUTUMN_PALETTE.textMuted;
      ctx.textAlign = 'left';
      ctx.fillText(rows[i][0], leftX + 20, ry);
      ctx.fillStyle = AUTUMN_PALETTE.textBright;
      ctx.textAlign = 'right';
      ctx.fillText(rows[i][1], leftX + cardW - 20, ry);
    }

    // Right Card: CAUGHT vs. ESCAPED OUTCOME COMPARISON & REPLAY MODES
    const rightX = panelX + 562;
    drawRoundedBox(ctx, rightX, cardY, cardW, cardH, 12, 'rgba(38, 22, 17, 0.95)', '#f4a261', 2);
    ctx.textAlign = 'left';
    ctx.font = `bold 16px ${FONT_STACK}`;
    ctx.fillStyle = '#f4a261';
    ctx.fillText('END SCREEN OUTCOMES: ESCAPED vs. CAUGHT', rightX + 20, cardY + 30);

    // Escaped Outcome Status Box
    drawRoundedBox(
      ctx,
      rightX + 18,
      cardY + 46,
      cardW - 36,
      86,
      10,
      escaped ? 'rgba(82, 183, 136, 0.22)' : 'rgba(255, 255, 255, 0.05)',
      '#52b788',
      escaped ? 2.5 : 1.5,
    );
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillStyle = '#52b788';
    ctx.fillText(
      `✓ ESCAPED OUTCOME (1200m FREEDOM WINDOW)${escaped ? ' — ACHIEVED!' : ''}`,
      rightX + 32,
      cardY + 70,
    );
    ctx.font = `12px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textBright;
    ctx.fillText('Reach 1200m through Farmyard, Barn & Kitchen to earn the Presidential Pardon', rightX + 32, cardY + 92);
    ctx.fillText(`and +500 bonus per remaining life. Total Escapes Recorded: ${records.escapesCount}`, rightX + 32, cardY + 112);

    // Caught Outcome Status Box
    drawRoundedBox(
      ctx,
      rightX + 18,
      cardY + 144,
      cardW - 36,
      104,
      10,
      !escaped ? 'rgba(255, 90, 95, 0.24)' : 'rgba(255, 90, 95, 0.10)',
      '#ff5a5f',
      !escaped ? 2.5 : 1.5,
    );
    ctx.font = `bold 14px ${FONT_STACK}`;
    ctx.fillStyle = '#ff5a5f';
    ctx.fillText(
      `✗ CAUGHT FOR DINNER OUTCOME (0 LIVES OR FARMER GAP < 0.8m)${!escaped ? ' — TRIGGERED' : ''}`,
      rightX + 32,
      cardY + 168,
    );
    ctx.font = `12px ${FONT_STACK}`;
    ctx.fillStyle = AUTUMN_PALETTE.textBright;
    ctx.fillText('Triggered when 450°F Roasting Ovens or Carving Knives deplete all 3 lives,', rightX + 32, cardY + 190);
    ctx.fillText('or when Farmer Barnaby closes the chase gap to 0.8m and grabs Giblet.', rightX + 32, cardY + 210);
    ctx.fillStyle = '#ffd166';
    ctx.fillText('Tip: Use Feather Dash [SHIFT] or hide in Hay/Copper Pots [E/S] when cornered!', rightX + 32, cardY + 232);

    // Prominent Restart CTA Button
    drawRoundedBox(ctx, VIEWPORT.width * 0.5 - 320, panelY + 388, 640, 56, 14, '#ffd166', '#52b788', 3);
    ctx.font = `bold 21px ${FONT_STACK}`;
    ctx.fillStyle = '#140c08';
    ctx.textAlign = 'center';
    ctx.fillText('↻ PLAY AGAIN / RESTART ESCAPE RUN (SPACE, R, OR CLICK)', VIEWPORT.width * 0.5, panelY + 422);
  }

  function drawPauseOverlay() {
    drawRoundedBox(ctx, VIEWPORT.width * 0.5 - 240, VIEWPORT.height * 0.5 - 90, 480, 180, 16, 'rgba(18, 10, 8, 0.92)', '#ffd166', 3);
    ctx.textAlign = 'center';
    ctx.font = `bold 34px ${FONT_STACK}`;
    ctx.fillStyle = '#ffd166';
    ctx.fillText('ESCAPE PAUSED', VIEWPORT.width * 0.5, VIEWPORT.height * 0.5 - 25);
    ctx.font = `16px ${FONT_STACK}`;
    ctx.fillStyle = '#fff8eb';
    ctx.fillText('Farmer Barnaby and the carving knives are waiting.', VIEWPORT.width * 0.5, VIEWPORT.height * 0.5 + 12);
    ctx.font = `bold 18px ${FONT_STACK}`;
    ctx.fillStyle = '#52b788';
    ctx.fillText('Press P or Space to resume your run', VIEWPORT.width * 0.5, VIEWPORT.height * 0.5 + 52);
  }

  function renderFrame(state, screen, records, isMuted = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#140c08';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const shakeX = state.screenShake > 0 ? (Math.sin(state.elapsedSeconds * 60) * state.screenShake) : 0;
    const shakeY = state.screenShake > 0 ? (Math.cos(state.elapsedSeconds * 52) * state.screenShake * 0.6) : 0;
    ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX + shakeX, view.offsetY + shakeY);

    drawStageBackdropFarmToKitchen(ctx, state);
    drawHidingCoverAndPickups(ctx, state.covers, state.pickups, state.turkey);

    for (let i = 0; i < state.hazards.length; i += 1) {
      const h = state.hazards[i];
      if (!h.active) continue;
      if (h.kind === HAZARD_ROASTING_OVEN) drawRoastingOvenHazard(ctx, h);
      else drawCarvingKnifeHazard(ctx, h);
    }

    drawFarmerBarnaby(ctx, state.farmer);
    drawTurkeyCharacter(ctx, state.turkey);
    drawParticleFeathersAndCallouts(ctx, state.particles, state.callouts);

    if (screen === SCREEN_TITLE) {
      drawTitleScreenOverlay(state, records);
    } else {
      drawGameplayHud(state, records, isMuted);
      if (screen === SCREEN_PAUSED) drawPauseOverlay();
      else if (screen === SCREEN_END) drawCaughtOrEscapedEndScreen(state, records);
    }
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  return {
    renderFrame,
  };
}
