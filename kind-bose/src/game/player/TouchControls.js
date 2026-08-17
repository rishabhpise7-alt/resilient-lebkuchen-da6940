/**
 * Mobile Touch Controls & Pointer Lock Handler for RP FRONTLINE: BLACK STORM
 */
export class TouchControls {
  constructor(fpsController, weaponManager, uiManager) {
    this.player = fpsController;
    this.weaponMgr = weaponManager;
    this.ui = uiManager;

    this.joystickActive = false;
    this.joystickTouchId = null;
    this.joystickCenter = { x: 0, y: 0 };
    this.joystickVector = { x: 0, y: 0 };

    this.lookTouchId = null;
    this.lastLookPos = { x: 0, y: 0 };

    this.sensitivity = 1.0;
    this.setupTouchListeners();
    this.setupKeyboardListeners();
  }

  setupTouchListeners() {
    const joystickZone = document.getElementById('touch-joystick-zone');
    const joystickStick = document.getElementById('joystick-stick');
    const lookZone = document.getElementById('touch-look-zone');

    if (joystickZone) {
      joystickZone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.changedTouches[0];
        this.joystickActive = true;
        this.joystickTouchId = touch.identifier;
        const rect = joystickZone.getBoundingClientRect();
        this.joystickCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        this.updateJoystick(touch.clientX, touch.clientY, joystickStick);
      }, { passive: false });

      window.addEventListener('touchmove', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          if (touch.identifier === this.joystickTouchId) {
            this.updateJoystick(touch.clientX, touch.clientY, joystickStick);
          } else if (touch.identifier === this.lookTouchId) {
            const dx = touch.clientX - this.lastLookPos.x;
            const dy = touch.clientY - this.lastLookPos.y;
            this.player.setLookDelta(dx, dy, this.sensitivity);
            this.lastLookPos = { x: touch.clientX, y: touch.clientY };
          }
        }
      }, { passive: false });

      window.addEventListener('touchend', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          if (touch.identifier === this.joystickTouchId) {
            this.joystickActive = false;
            this.joystickTouchId = null;
            this.player.moveForward = 0;
            this.player.moveSide = 0;
            if (joystickStick) joystickStick.style.transform = 'translate(0px, 0px)';
          } else if (touch.identifier === this.lookTouchId) {
            this.lookTouchId = null;
          }
        }
      });
    }

    if (lookZone) {
      lookZone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.changedTouches[0];
        this.lookTouchId = touch.identifier;
        this.lastLookPos = { x: touch.clientX, y: touch.clientY };
      }, { passive: false });
    }

    // Touch Action Buttons Setup
    this.bindTouchButton('btn-touch-fire', () => this.weaponMgr.shootCurrentWeapon(), true);
    this.bindTouchButton('btn-touch-ads', () => {
      this.player.isADS = !this.player.isADS;
      this.ui.setADSState(this.player.isADS);
    });
    this.bindTouchButton('btn-touch-reload', () => this.weaponMgr.reloadCurrentWeapon());
    this.bindTouchButton('btn-touch-jump', () => this.player.jump());
    this.bindTouchButton('btn-touch-crouch', () => this.player.toggleCrouch());
    this.bindTouchButton('btn-touch-prone', () => this.player.toggleProne());
    this.bindTouchButton('btn-touch-grenade', () => this.weaponMgr.throwGrenade());
    this.bindTouchButton('btn-touch-switch', () => this.weaponMgr.switchWeapon());
  }

  bindTouchButton(id, callback, continuous = false) {
    const btn = document.getElementById(id);
    if (!btn) return;
    let timer = null;

    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      callback();
      if (continuous) {
        timer = setInterval(callback, 100);
      }
    }, { passive: false });

    btn.addEventListener('touchend', (e) => {
      e.preventDefault();
      if (timer) clearInterval(timer);
    });
  }

  updateJoystick(clientX, clientY, stickElem) {
    const maxRadius = 50;
    let dx = clientX - this.joystickCenter.x;
    let dy = clientY - this.joystickCenter.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    if (stickElem) {
      stickElem.style.transform = `translate(${dx}px, ${dy}px)`;
    }

    // Map to player movement (-1 to +1)
    this.player.moveSide = dx / maxRadius;
    this.player.moveForward = -dy / maxRadius;
    this.player.isSprinting = (dist / maxRadius > 0.85);
  }

  setupKeyboardListeners() {
    const keys = {};

    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      this.updateKeyboardMovement(keys);

      if (e.code === 'KeyR') this.weaponMgr.reloadCurrentWeapon();
      if (e.code === 'KeyC') this.player.toggleCrouch();
      if (e.code === 'KeyZ') this.player.toggleProne();
      if (e.code === 'Space') this.player.jump();
      if (e.code === 'KeyG') this.weaponMgr.throwGrenade();
      if (e.code === 'KeyQ' || e.code === 'Digit1') this.weaponMgr.switchWeapon();
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
      this.updateKeyboardMovement(keys);
    });

    // Mouse Lock & Click Controls for PC
    window.addEventListener('mousedown', (e) => {
      if (this.ui.currentScreen !== 'hud') return;
      if (e.button === 0) { // Left Click Fire
        this.weaponMgr.shootCurrentWeapon();
      } else if (e.button === 2) { // Right Click ADS
        this.player.isADS = !this.player.isADS;
        this.ui.setADSState(this.player.isADS);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === document.body || document.pointerLockElement === document.getElementById('canvas-container')) {
        this.player.setLookDelta(e.movementX, e.movementY, this.sensitivity);
      }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  updateKeyboardMovement(keys) {
    let forward = 0;
    let side = 0;

    if (keys['KeyW'] || keys['ArrowUp']) forward += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forward -= 1;
    if (keys['KeyA'] || keys['ArrowLeft']) side -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) side += 1;

    this.player.moveForward = forward;
    this.player.moveSide = side;
    this.player.isSprinting = !!keys['ShiftLeft'] || !!keys['ShiftRight'];
  }
}
