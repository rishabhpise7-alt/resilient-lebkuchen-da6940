import { createRPLogoCanvas } from './RPStudiosLogo.js';

export class UIManager {
  constructor(soundSynthesizer) {
    this.sound = soundSynthesizer;
    this.currentScreen = 'intro';
    this.radarCanvas = document.getElementById('radar-canvas');
    this.radarCtx = this.radarCanvas ? this.radarCanvas.getContext('2d') : null;
    this.onStartGameCallback = null;

    this.bindEvents();
    this.playAAAIntroSequence();
  }

  playAAAIntroSequence() {
    const introScreen = document.getElementById('intro-screen');
    const presentsElem = document.getElementById('intro-presents');
    const brandElem = document.getElementById('intro-brand');
    const titleElem = document.getElementById('intro-title');
    const skipBtn = document.getElementById('skip-intro-btn');

    if (!introScreen) return;

    if (this.sound) this.sound.playIntroAmbience();

    // Sequence 1: RISHABH PISE
    setTimeout(() => {
      if (presentsElem) presentsElem.classList.remove('hidden');
    }, 400);

    // Sequence 2: RP STUDIOS PRESENTS
    setTimeout(() => {
      if (presentsElem) presentsElem.classList.add('hidden');
      if (brandElem) brandElem.classList.remove('hidden');
    }, 2400);

    // Sequence 3: RP FRONTLINE BLACK STORM Title
    setTimeout(() => {
      if (brandElem) brandElem.classList.add('hidden');
      if (titleElem) titleElem.classList.remove('hidden');
    }, 4500);

    // Sequence 4: Transition to Main Menu
    const finishIntro = () => {
      if (this.currentScreen !== 'intro') return;
      introScreen.style.opacity = '0';
      setTimeout(() => {
        introScreen.classList.add('hidden');
        this.showScreen('main-menu');
      }, 800);
    };

    setTimeout(finishIntro, 7500);

    if (skipBtn) {
      skipBtn.addEventListener('click', finishIntro);
    }
  }

  showScreen(screenId) {
    this.currentScreen = screenId;

    const screens = ['main-menu', 'hud'];
    screens.forEach(s => {
      const elem = document.getElementById(s);
      if (elem) {
        if (s === screenId) elem.classList.remove('hidden');
        else elem.classList.add('hidden');
      }
    });

    if (screenId === 'hud') {
      if (document.body.requestPointerLock) {
        document.body.requestPointerLock();
      }
    }
  }

  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('hidden');
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
  }

  bindEvents() {
    // Main Menu Buttons
    this.bindClick('play-btn', () => {
      this.showScreen('hud');
      if (this.onStartGameCallback) this.onStartGameCallback('quickplay');
    });
    this.bindClick('campaign-btn', () => this.openModal('campaign-modal'));
    this.bindClick('battle-btn', () => this.openModal('battle-modal'));
    this.bindClick('training-btn', () => {
      this.showScreen('hud');
      if (this.onStartGameCallback) this.onStartGameCallback('training');
    });
    this.bindClick('loadout-btn', () => this.openModal('loadout-modal'));
    this.bindClick('garage-btn', () => this.openModal('garage-modal'));
    this.bindClick('settings-btn', () => this.openModal('settings-modal'));

    // Modal Close Buttons
    this.bindClick('close-campaign-btn', () => this.closeModal('campaign-modal'));
    this.bindClick('close-battle-btn', () => this.closeModal('battle-modal'));
    this.bindClick('close-loadout-btn', () => this.closeModal('loadout-modal'));
    this.bindClick('close-garage-btn', () => this.closeModal('garage-modal'));
    this.bindClick('close-settings-btn', () => this.closeModal('settings-modal'));

    // Campaign Start
    this.bindClick('start-campaign-mission-btn', () => {
      this.closeModal('campaign-modal');
      this.showScreen('hud');
      const activeCard = document.querySelector('.mission-card.active');
      const missionId = activeCard ? parseInt(activeCard.dataset.mission) : 1;
      if (this.onStartGameCallback) this.onStartGameCallback('campaign', { missionId });
    });

    // Battle Start
    this.bindClick('start-battle-btn', () => {
      this.closeModal('battle-modal');
      this.showScreen('hud');
      if (this.onStartGameCallback) this.onStartGameCallback('battle');
    });

    // Campaign Cards Select
    document.querySelectorAll('.mission-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.mission-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
      });
    });

    // Pause & Summary Actions
    this.bindClick('btn-touch-pause', () => this.openModal('pause-menu'));
    this.bindClick('resume-btn', () => this.closeModal('pause-menu'));
    this.bindClick('pause-menu-btn', () => {
      this.closeModal('pause-menu');
      this.showScreen('main-menu');
    });
    this.bindClick('summary-menu-btn', () => {
      this.closeModal('summary-screen');
      this.showScreen('main-menu');
    });
    this.bindClick('summary-next-btn', () => {
      this.closeModal('summary-screen');
      this.showScreen('main-menu');
    });
  }

  bindClick(id, callback) {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.sound) this.sound.playClick(performance.now() * 0.001, 1200, 0.05);
        callback();
      });
    }
  }

  setADSState(isADS, opticType = 'iron') {
    const scopeOverlay = document.getElementById('scope-overlay');
    const crosshair = document.getElementById('tactical-crosshair');

    if (isADS && (opticType === 'scope4x' || opticType === 'sniper8x')) {
      if (scopeOverlay) scopeOverlay.classList.remove('hidden');
      if (crosshair) crosshair.classList.add('hidden');
    } else {
      if (scopeOverlay) scopeOverlay.classList.add('hidden');
      if (crosshair) crosshair.classList.remove('hidden');
    }
  }

  triggerHitmarker(isHeadshot = false) {
    const hitMarker = document.getElementById('hit-marker');
    if (!hitMarker) return;
    hitMarker.classList.remove('hidden');
    hitMarker.style.borderColor = isHeadshot ? '#ff2a2a' : '#ffffff';
    setTimeout(() => {
      hitMarker.classList.add('hidden');
    }, 150);
  }

  addKillFeedEntry(killerName, victimName, weaponName = 'VIPER-X7') {
    const feed = document.getElementById('kill-feed');
    if (!feed) return;

    const item = document.createElement('div');
    item.className = 'kill-item';
    item.innerHTML = `<span class="amber-text">${killerName}</span> [${weaponName}] ${victimName}`;
    feed.appendChild(item);

    setTimeout(() => {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3500);
  }

  updateHUD(player, weapon) {
    if (!player || !weapon) return;

    // Health & Armor
    const hpBar = document.getElementById('health-bar');
    const hpVal = document.getElementById('health-val');
    if (hpBar) hpBar.style.width = `${Math.max(0, player.health)}%`;
    if (hpVal) hpVal.textContent = Math.round(player.health);

    const armBar = document.getElementById('armor-bar');
    const armVal = document.getElementById('armor-val');
    if (armBar) armBar.style.width = `${Math.max(0, player.armor)}%`;
    if (armVal) armVal.textContent = Math.round(player.armor);

    // Weapon & Ammo
    const wName = document.getElementById('hud-weapon-name');
    const clipVal = document.getElementById('hud-ammo-clip');
    const resVal = document.getElementById('hud-ammo-reserve');
    if (wName) wName.textContent = weapon.name;
    if (clipVal) clipVal.textContent = weapon.ammoClip;
    if (resVal) resVal.textContent = weapon.ammoReserve;

    // Damage blood vignette
    const blood = document.getElementById('blood-vignette');
    if (blood) {
      if (player.health < 40) blood.classList.remove('hidden');
      else blood.classList.add('hidden');
    }
  }

  updateRadar(playerPos, playerYaw, aiUnits = []) {
    if (!this.radarCtx) return;

    const ctx = this.radarCtx;
    const w = this.radarCanvas.width;
    const h = this.radarCanvas.height;
    const center = { x: w / 2, y: h / 2 };
    const scale = 1.2;

    ctx.clearRect(0, 0, w, h);

    // Radar Grid Lines
    ctx.strokeStyle = 'rgba(255, 157, 0, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(center.x, center.y, w * 0.4, 0, Math.PI * 2);
    ctx.arc(center.x, center.y, w * 0.2, 0, Math.PI * 2);
    ctx.stroke();

    // Draw AI Units
    aiUnits.forEach(unit => {
      if (unit.isDead) return;

      const dx = (unit.position.x - playerPos.x) * scale;
      const dz = (unit.position.z - playerPos.z) * scale;

      const mapX = center.x + dx;
      const mapY = center.y + dz;

      if (Math.hypot(dx, dz) < w * 0.45) {
        ctx.fillStyle = unit.faction === 1 ? '#ff2a2a' : '#00e5ff'; // Red Hostile vs Blue Allied
        ctx.beginPath();
        ctx.arc(mapX, mapY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Player Directional Arrow Center
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(playerYaw);
    ctx.fillStyle = '#ff9d00';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  setObjectiveText(text) {
    const objText = document.getElementById('objective-text');
    if (objText) objText.textContent = text;
  }

  updateScores(blue, red) {
    const b = document.getElementById('blue-score-val');
    const r = document.getElementById('red-score-val');
    if (b) b.textContent = blue;
    if (r) r.textContent = red;
  }

  showVictoryScreen(kills = 0, isVictory = true) {
    const modal = document.getElementById('summary-screen');
    const title = document.getElementById('summary-title');
    const killsElem = document.getElementById('stat-kills');

    if (modal) modal.classList.remove('hidden');
    if (title) title.innerHTML = isVictory ? 'MISSION <span class="amber-text">VICTORY</span>' : 'MISSION <span class="red-text">DEFEAT</span>';
    if (killsElem) killsElem.textContent = kills;
  }
}
