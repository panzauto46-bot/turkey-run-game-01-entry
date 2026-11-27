// Responsive keyboard and mouse/pointer controls for Giblet the Turkey.
// Supports dodging left/right, jumping & mid-air flutter-gliding, feather-dashing,
// hiding in hay bales or copper pots, switching run modes, audio mute, and pausing.

export const ACTION_START_OR_CONFIRM = 1;
export const ACTION_JUMP = 2;
export const ACTION_DASH = 4;
export const ACTION_HIDE = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;
export const ACTION_MODE_1 = 64;
export const ACTION_MODE_2 = 128;
export const ACTION_MODE_3 = 256;

const KEYS_LEFT = new Set(['ArrowLeft', 'KeyA']);
const KEYS_RIGHT = new Set(['ArrowRight', 'KeyD']);
const KEYS_JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const KEYS_DUCK_HIDE = new Set(['ArrowDown', 'KeyS', 'KeyE']);
const KEYS_DASH = new Set(['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyF']);
const KEYS_CONFIRM = new Set(['Space', 'Enter', 'KeyR']);
const KEYS_PAUSE = new Set(['KeyP', 'Escape']);
const KEYS_MUTE = new Set(['KeyM']);

export function createEscapeInput(canvas) {
  let heldLeft = false;
  let heldRight = false;
  let heldJump = false;
  let heldDuck = false;
  let pointerSteerX = null;
  let queuedActions = 0;

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (KEYS_LEFT.has(code)) {
      heldLeft = true;
      pointerSteerX = null;
    } else if (KEYS_RIGHT.has(code)) {
      heldRight = true;
      pointerSteerX = null;
    } else if (KEYS_JUMP.has(code)) {
      heldJump = true;
      if (!event.repeat) queuedActions |= ACTION_JUMP;
      if (code === 'Space' && !event.repeat) queuedActions |= ACTION_START_OR_CONFIRM;
    } else if (KEYS_DUCK_HIDE.has(code)) {
      heldDuck = true;
      if (!event.repeat) queuedActions |= ACTION_HIDE;
    } else if (KEYS_DASH.has(code)) {
      if (!event.repeat) queuedActions |= ACTION_DASH;
    } else if (KEYS_CONFIRM.has(code)) {
      if (!event.repeat) queuedActions |= ACTION_START_OR_CONFIRM;
    } else if (KEYS_PAUSE.has(code)) {
      if (!event.repeat) queuedActions |= ACTION_PAUSE;
    } else if (KEYS_MUTE.has(code)) {
      if (!event.repeat) queuedActions |= ACTION_MUTE;
    } else if (code === 'Digit1') {
      if (!event.repeat) queuedActions |= ACTION_MODE_1;
    } else if (code === 'Digit2') {
      if (!event.repeat) queuedActions |= ACTION_MODE_2;
    } else if (code === 'Digit3') {
      if (!event.repeat) queuedActions |= ACTION_MODE_3;
    } else {
      return;
    }
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    const code = event.code;
    if (KEYS_LEFT.has(code)) heldLeft = false;
    else if (KEYS_RIGHT.has(code)) heldRight = false;
    else if (KEYS_JUMP.has(code)) heldJump = false;
    else if (KEYS_DUCK_HIDE.has(code)) heldDuck = false;
  });

  window.addEventListener('blur', () => {
    heldLeft = false;
    heldRight = false;
    heldJump = false;
    heldDuck = false;
    pointerSteerX = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      queuedActions |= ACTION_DASH;
    } else {
      queuedActions |= ACTION_START_OR_CONFIRM | ACTION_JUMP;
      heldJump = true;
    }
  });

  canvas.addEventListener('pointerup', () => {
    heldJump = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0) {
      pointerSteerX = ((event.clientX - rect.left) / rect.width) * 1280;
    }
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
  });

  function readMovementAxes(turkeyCenterX) {
    let moveX = (heldRight ? 1 : 0) - (heldLeft ? 1 : 0);
    if (moveX === 0 && pointerSteerX !== null && Number.isFinite(turkeyCenterX)) {
      const delta = pointerSteerX - turkeyCenterX;
      if (Math.abs(delta) > 26) {
        moveX = Math.max(-1, Math.min(1, delta / 140));
      }
    }
    return {
      moveX,
      jumpHeld: heldJump,
      duckHeld: heldDuck,
    };
  }

  function consumeActionFlags() {
    const flags = queuedActions;
    queuedActions = 0;
    return flags;
  }

  return {
    readMovementAxes,
    consumeActionFlags,
  };
}
