import * as THREE from 'three';
import { SoundSynthesizer } from '../audio/SoundSynthesizer.js';
import { GraphicsOptimizer } from './GraphicsOptimizer.js';
import { WarzoneMap } from './environment/WarzoneMap.js';
import { FPSController } from './player/FPSController.js';
import { WeaponManager } from './weapons/WeaponManager.js';
import { TouchControls } from './player/TouchControls.js';
import { AIManager } from './ai/AIManager.js';
import { CampaignManager } from './modes/CampaignManager.js';
import { BattleMode } from './modes/BattleMode.js';
import { Vehicle } from './vehicles/Vehicle.js';
import { UIManager } from '../ui/UIManager.js';

export class GameEngine {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.scene = new THREE.Scene();

    // 3D Perspective Camera Setup
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

    // WebGL Renderer Setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Core Systems Init
    this.sound = new SoundSynthesizer();
    this.gfxOptimizer = new GraphicsOptimizer(this.renderer, this.scene);
    this.ui = new UIManager(this.sound);
    this.map = new WarzoneMap(this.scene);
    this.player = new FPSController(this.camera, this.sound);
    this.weaponMgr = new WeaponManager(this.sound);
    this.aiMgr = new AIManager(this.scene, this.sound);
    this.campaignMgr = new CampaignManager(this.aiMgr, this.ui);
    this.battleMgr = new BattleMode(this.aiMgr, this.ui);
    this.touchControls = new TouchControls(this.player, this.weaponMgr, this.ui);

    // Vehicle Setup
    this.vehicles = [
      new Vehicle('apc1', 'PANTHER APC', 'apc', new THREE.Vector3(15, 0, 10)),
      new Vehicle('jeep1', 'RECON JEEP', 'jeep', new THREE.Vector3(25, 0, 15))
    ];
    this.vehicles.forEach(v => this.scene.add(v.mesh));

    // Raycaster for shooting & hit detection
    this.raycaster = new THREE.Raycaster();

    this.lastTime = performance.now();
    this.isGameRunning = true;

    // Attach Viewmodel to camera
    this.currentWeapon = this.weaponMgr.getCurrentWeapon();
    if (this.currentWeapon.mesh) {
      this.camera.add(this.currentWeapon.mesh);
    }
    this.scene.add(this.camera);

    this.ui.onStartGameCallback = (mode, params) => this.handleStartGame(mode, params);

    // Window Resize Handler
    window.addEventListener('resize', () => this.onWindowResize());

    // Firing Listener Bind
    const originalShoot = this.weaponMgr.shootCurrentWeapon.bind(this.weaponMgr);
    this.weaponMgr.shootCurrentWeapon = () => {
      const w = originalShoot();
      if (w) this.performShootingRaycast();
      return w;
    };

    // Auto-detect optimal graphics tier
    const tier = this.gfxOptimizer.detectDeviceTier();
    this.gfxOptimizer.setQuality(tier);

    this.animate();
  }

  handleStartGame(mode, params) {
    if (mode === 'campaign') {
      const mId = params ? params.missionId : 1;
      this.campaignMgr.startMission(mId);
    } else if (mode === 'battle') {
      this.battleMgr.startBattle('tdm', 10);
    } else if (mode === 'training') {
      this.player.position.set(50, 1.7, -70);
      this.ui.setObjectiveText('TRAINING RANGE: TEST WEAPONS & ACCURACY');
    } else {
      this.battleMgr.startBattle('tdm', 6);
    }
  }

  performShootingRaycast() {
    this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);

    // Check hit against AI Soldiers
    const hitResult = this.aiMgr.checkRaycastHits(this.raycaster);
    if (hitResult) {
      const { isHeadshot, killed } = hitResult;
      this.ui.triggerHitmarker(isHeadshot);

      if (killed) {
        this.ui.addKillFeedEntry('COMMANDER PISE', 'HOSTILE SOLDIER', this.weaponMgr.getCurrentWeapon().name);
        if (this.campaignMgr.isMissionActive) {
          this.campaignMgr.onEnemyKilled();
        }
      }
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const delta = Math.min((now - this.lastTime) * 0.001, 0.1);
    this.lastTime = now;

    if (this.isGameRunning) {
      // Update Player & Controls
      this.player.update(delta, this.map.colliders);

      // Update Weapons
      const isWalking = this.player.moveForward !== 0 || this.player.moveSide !== 0;
      const curW = this.weaponMgr.getCurrentWeapon();
      if (curW !== this.currentWeapon) {
        if (this.currentWeapon && this.currentWeapon.mesh) {
          this.camera.remove(this.currentWeapon.mesh);
        }
        this.currentWeapon = curW;
        if (this.currentWeapon && this.currentWeapon.mesh) {
          this.camera.add(this.currentWeapon.mesh);
        }
      }
      if (this.currentWeapon) {
        this.currentWeapon.update(delta, isWalking, this.player.isSprinting, this.player.isADS);
      }

      // Update AI Units & Battle State
      this.aiMgr.update(delta, this.player.position, this.player, this.sound);
      this.battleMgr.update();

      // Update Warzone Environment & Vehicles
      this.map.update(delta);
      this.vehicles.forEach(v => v.update(delta));

      // Update HUD & Radar
      this.ui.updateHUD(this.player, this.currentWeapon);
      this.ui.updateRadar(this.player.position, this.player.yaw, this.aiMgr.aiUnits);

      // Graphics Optimizer FPS count
      this.gfxOptimizer.update();
    }

    this.renderer.render(this.scene, this.camera);
  }
}
