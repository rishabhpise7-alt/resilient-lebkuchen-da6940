import { Weapon } from './Weapon.js';

export class WeaponManager {
  constructor(soundSynthesizer) {
    this.sound = soundSynthesizer;
    this.weapons = {};
    this.currentWeaponIndex = 0;
    this.inventory = [];
    this.grenades = 3;
    
    this.initDefaultArsenal();
  }

  initDefaultArsenal() {
    this.weapons.viper = new Weapon('viper', 'VIPER-X7', 'Assault Rifle', { damage: 34, fireRate: 0.1, clipSize: 30, recoil: 0.04 });
    this.weapons.spectre = new Weapon('spectre', 'SPECTRE-9', 'SMG', { damage: 24, fireRate: 0.07, clipSize: 35, recoil: 0.025 });
    this.weapons.apex = new Weapon('apex', 'APEX-50', 'Sniper Rifle', { damage: 120, fireRate: 1.1, clipSize: 5, recoil: 0.18, isAutomatic: false });
    this.weapons.havoc = new Weapon('havoc', 'HAVOC-12', 'Shotgun', { damage: 110, fireRate: 0.6, clipSize: 8, recoil: 0.12, isAutomatic: false });
    this.weapons.titan = new Weapon('titan', 'TITAN-762', 'LMG', { damage: 38, fireRate: 0.095, clipSize: 100, recoil: 0.06 });
    this.weapons.phantom = new Weapon('phantom', 'PHANTOM-9', 'Pistol', { damage: 30, fireRate: 0.2, clipSize: 15, recoil: 0.04, isAutomatic: false });

    // Default primary & secondary loadout
    this.inventory = [this.weapons.viper, this.weapons.phantom];
  }

  getCurrentWeapon() {
    return this.inventory[this.currentWeaponIndex] || this.weapons.viper;
  }

  switchWeapon() {
    this.currentWeaponIndex = (this.currentWeaponIndex + 1) % this.inventory.length;
    if (this.sound) this.sound.playClick(performance.now() * 0.001, 1400, 0.06);
    return this.getCurrentWeapon();
  }

  setPrimaryWeapon(id) {
    if (this.weapons[id]) {
      this.inventory[0] = this.weapons[id];
      this.currentWeaponIndex = 0;
    }
  }

  setAttachment(optic, barrel, skin) {
    const cur = this.getCurrentWeapon();
    if (optic) cur.optic = optic;
    if (barrel) cur.barrel = barrel;
    if (skin) cur.skin = skin;
    cur.create3DMesh();
  }

  shootCurrentWeapon() {
    const weapon = this.getCurrentWeapon();
    const now = performance.now() * 0.001;

    if (now - weapon.lastFireTime < weapon.fireRate) {
      return null;
    }

    if (weapon.ammoClip <= 0) {
      if (this.sound) this.sound.playClick(now, 600, 0.04);
      return null;
    }

    weapon.ammoClip--;
    weapon.lastFireTime = now;
    weapon.recoilPitch = weapon.recoilForce;
    weapon.recoilOffset = weapon.recoilForce * 0.5;
    weapon.triggerMuzzleFlash();

    if (this.sound) {
      this.sound.playGunshot(weapon.id, weapon.barrel === 'suppressor');
    }

    return weapon;
  }

  reloadCurrentWeapon() {
    const weapon = this.getCurrentWeapon();
    if (weapon.isReloading || weapon.ammoClip >= weapon.clipSize || weapon.ammoReserve <= 0) return;

    weapon.isReloading = true;
    if (this.sound) this.sound.playReload();

    setTimeout(() => {
      const needed = weapon.clipSize - weapon.ammoClip;
      const amount = Math.min(needed, weapon.ammoReserve);
      weapon.ammoClip += amount;
      weapon.ammoReserve -= amount;
      weapon.isReloading = false;
    }, 1200);
  }

  throwGrenade() {
    if (this.grenades <= 0) return false;
    this.grenades--;
    if (this.sound) this.sound.playClick(performance.now() * 0.001, 900, 0.08);
    return true;
  }
}
