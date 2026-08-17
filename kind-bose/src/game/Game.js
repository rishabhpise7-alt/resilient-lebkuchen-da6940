import * as THREE from 'three';
import { Car } from './Car.js';
import { CityMap } from './CityMap.js';
import { TrafficManager } from './TrafficManager.js';
import { PoliceManager } from './PoliceManager.js';
import { ThirdPersonCamera } from './Camera.js';

export class Game {
  constructor(container, soundManager, uiManager) {
    this.container = container;
    this.soundManager = soundManager;
    this.uiManager = uiManager;

    // Renderer & Scene Setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x08090e);
    this.scene.fog = new THREE.FogExp2(0x08090e, 0.0028);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    // Lighting
    this.setupLighting();

    // Game Entities (Version 2 Open City Map)
    this.cityMap = new CityMap(this.scene);
    this.trafficManager = new TrafficManager(this.scene, this.cityMap.trafficNodes);
    this.policeManager = new PoliceManager(this.scene);

    // Player Car
    this.car = new Car(this.scene, 'VIPERA_GT');
    this.thirdPersonCam = new ThirdPersonCamera(this.camera);

    // Key Inputs
    this.keys = {};
    this.setupInputListeners();

    // Game Loop & Modes
    this.state = 'MENU'; // MENU, COUNTDOWN, RACING, FREE_ROAM, POLICE_ESCAPE, PAUSED, FINISHED
    this.gameMode = 'CIRCUIT'; // CIRCUIT, FREE_ROAM, ESCAPE
    this.graphicsQuality = 'LOW';
    
    // Race Stats
    this.totalLaps = 3;
    this.currentLap = 1;
    this.nextCheckpointIndex = 1;
    this.checkpointCount = this.cityMap.checkpoints.length;
    this.raceTimer = 0;
    this.lapTimes = [];
    this.currentLapStartTime = 0;
    this.countdownValue = 3;
    this.countdownTimer = 0;

    window.addEventListener('resize', () => this.onWindowResize());

    this.resetCarToStart();

    this.clock = new THREE.Clock();
    this.animate();
  }

  setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xfffaed, 1.5);
    this.dirLight.position.set(100, 150, -80);
    this.dirLight.castShadow = false;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    const d = 160;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;

    this.scene.add(this.dirLight);
  }

  setupInputListeners() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      this.keys[code] = true;

      // Camera View Toggle (<kbd>C</kbd>)
      if (code === 'KeyC') {
        this.thirdPersonCam.toggleMode();
        if (this.soundManager) this.soundManager.playMenuClick();
      }

      // Reset Car Position (<kbd>R</kbd>)
      if (code === 'KeyR' && (this.state === 'RACING' || this.state === 'FREE_ROAM' || this.state === 'POLICE_ESCAPE')) {
        this.resetCarToLastCheckpoint();
      }

      // Pause (<kbd>ESC</kbd>)
      if (code === 'Escape' && (this.state !== 'MENU' && this.state !== 'COUNTDOWN')) {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') this.keys['W'] = true;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') this.keys['S'] = true;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') this.keys['A'] = true;
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') this.keys['D'] = true;
      if (e.key === ' ') this.keys['SPACE'] = true;
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') this.keys['W'] = false;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') this.keys['S'] = false;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') this.keys['A'] = false;
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') this.keys['D'] = false;
      if (e.key === ' ') this.keys['SPACE'] = false;
    });
  }

  setGraphicsQuality(mode) {
    this.graphicsQuality = mode;
    const isMediumOrHigh = (mode === 'MEDIUM' || mode === 'HIGH');

    this.renderer.shadowMap.enabled = isMediumOrHigh;
    this.dirLight.castShadow = isMediumOrHigh;
    this.renderer.setPixelRatio(mode === 'HIGH' ? Math.min(window.devicePixelRatio, 2.0) : 1.0);
    this.cityMap.setGraphicsQuality(mode);
  }

  selectCar(carType) {
    this.car.carType = carType;
    this.car.buildCarModel();
  }

  setCarPaint(colorHex) {
    this.car.setPaintColor(colorHex);
  }

  startRaceMode(mode = 'CIRCUIT') {
    this.gameMode = mode;
    this.state = (mode === 'FREE_ROAM') ? 'FREE_ROAM' : 'COUNTDOWN';

    this.currentLap = 1;
    this.nextCheckpointIndex = 1;
    this.raceTimer = 0;
    this.currentLapStartTime = 0;
    this.lapTimes = [];
    this.countdownValue = 3;
    this.countdownTimer = 0;

    this.resetCarToStart();
    this.policeManager.reset();
    this.thirdPersonCam.reset(this.car);

    this.uiManager.showHUD();
    this.uiManager.updateLap(1, this.totalLaps);
    this.uiManager.updateCheckpoint(1, this.checkpointCount);

    if (mode !== 'FREE_ROAM') {
      this.uiManager.showCountdown(3);
    } else {
      this.uiManager.hideCountdown();
    }

    if (this.soundManager) {
      this.soundManager.startEngine();
      if (mode !== 'FREE_ROAM') this.soundManager.playBeep(false);
    }
  }

  resetCarToStart() {
    const spawn = this.cityMap.getPlayerSpawn();
    this.car.resetTo(spawn.position.x, spawn.position.z, spawn.heading);
  }

  resetCarToLastCheckpoint() {
    const lastCpIndex = (this.nextCheckpointIndex - 1 + this.checkpointCount) % this.checkpointCount;
    const cp = this.cityMap.checkpoints[lastCpIndex];
    if (cp) {
      this.car.resetTo(cp.position.x, cp.position.z, 0);
      if (this.soundManager) this.soundManager.playMenuClick();
    }
  }

  togglePause() {
    if (this.state === 'RACING' || this.state === 'FREE_ROAM' || this.state === 'POLICE_ESCAPE') {
      this.savedState = this.state;
      this.state = 'PAUSED';
      this.uiManager.showPauseMenu();
      if (this.soundManager) this.soundManager.stopEngine();
    } else if (this.state === 'PAUSED') {
      this.state = this.savedState || 'RACING';
      this.uiManager.hidePauseMenu();
      if (this.soundManager) this.soundManager.startEngine();
    }
  }

  returnToMenu() {
    this.state = 'MENU';
    if (this.soundManager) this.soundManager.stopEngine();
    this.policeManager.reset();
    this.resetCarToStart();
    this.uiManager.showMainMenu();
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = this.clock.getDelta();

    if (this.state === 'COUNTDOWN') {
      this.updateCountdown(dt);
    } else if (this.state === 'RACING' || this.state === 'FREE_ROAM' || this.state === 'POLICE_ESCAPE') {
      this.updateActiveGameplay(dt);
    } else if (this.state === 'MENU') {
      const time = this.clock.getElapsedTime() * 0.35;
      this.camera.position.x = Math.sin(time) * 14;
      this.camera.position.z = Math.cos(time) * 14;
      this.camera.position.y = 5.0;
      this.camera.lookAt(this.car.position);
    }

    this.renderer.render(this.scene, this.camera);
  }

  updateCountdown(dt) {
    this.countdownTimer += dt;
    if (this.countdownTimer >= 1.0) {
      this.countdownTimer = 0;
      this.countdownValue -= 1;

      if (this.countdownValue > 0) {
        this.uiManager.showCountdown(this.countdownValue);
        if (this.soundManager) this.soundManager.playBeep(false);
      } else if (this.countdownValue === 0) {
        this.uiManager.showCountdown('GO!');
        if (this.soundManager) this.soundManager.playBeep(true);
      } else {
        this.uiManager.hideCountdown();
        this.state = (this.gameMode === 'ESCAPE') ? 'POLICE_ESCAPE' : 'RACING';
      }
    }
    this.thirdPersonCam.update(dt, this.car);
  }

  updateActiveGameplay(dt) {
    this.raceTimer += dt;
    this.uiManager.updateTimer(this.raceTimer);

    // Car Physics & Input
    this.car.update(dt, this.keys, this.soundManager);

    // Camera Update
    this.thirdPersonCam.update(dt, this.car);

    // Traffic System Update
    this.trafficManager.update(dt, this.car, this.soundManager);

    // Police Pursuit System Update
    this.policeManager.update(dt, this.car, this.soundManager, this.uiManager);

    // Check Collisions against City Buildings & Barriers
    this.checkCollisions();

    // Circuit Race Checkpoints (If Circuit Race mode)
    if (this.gameMode === 'CIRCUIT') {
      this.checkCheckpoints();
    }

    // Telemetry HUD Update
    this.uiManager.updateHUD({
      speed: this.car.getSpeedKmh(),
      gear: this.car.getGear(),
      rpm: this.car.calculateRPM(),
      nitro: this.car.nitroAmount
    });
  }

  checkCollisions() {
    const carPos = this.car.position;

    this.cityMap.colliders.forEach(c => {
      const dx = carPos.x - c.position.x;
      const dz = carPos.z - c.position.z;
      const distSq = dx * dx + dz * dz;
      const minDist = c.radius + 1.2;

      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        const nx = dx / (dist || 1);
        const nz = dz / (dist || 1);

        const overlap = minDist - dist;
        this.car.position.x += nx * overlap;
        this.car.position.z += nz * overlap;

        if (Math.abs(this.car.speed) > 3) {
          this.car.speed = -this.car.speed * 0.35;
          this.thirdPersonCam.addShake(0.6);
          if (this.soundManager) this.soundManager.playImpact(0.8);
        } else {
          this.car.speed = 0;
        }
      }
    });
  }

  checkCheckpoints() {
    const carPos = this.car.position;
    const targetCp = this.cityMap.checkpoints[this.nextCheckpointIndex];

    if (!targetCp) return;

    const distSq = carPos.distanceToSquared(targetCp.position);

    if (distSq < targetCp.radius * targetCp.radius) {
      this.uiManager.showCheckpointPassed();
      
      this.nextCheckpointIndex = (this.nextCheckpointIndex + 1) % this.checkpointCount;
      this.uiManager.updateCheckpoint(this.nextCheckpointIndex === 0 ? 10 : this.nextCheckpointIndex, this.checkpointCount);

      if (this.nextCheckpointIndex === 1) {
        this.completeLap();
      }
    }
  }

  completeLap() {
    const lapTime = this.raceTimer - this.currentLapStartTime;
    this.lapTimes.push(lapTime);
    this.currentLapStartTime = this.raceTimer;

    if (this.currentLap < this.totalLaps) {
      this.currentLap += 1;
      this.uiManager.updateLap(this.currentLap, this.totalLaps);
    } else {
      this.finishRace();
    }
  }

  finishRace() {
    this.state = 'FINISHED';
    if (this.soundManager) this.soundManager.stopEngine();

    const totalTime = this.raceTimer;
    const bestLap = this.lapTimes.length > 0 ? Math.min(...this.lapTimes) : totalTime;

    this.uiManager.showVictoryScreen({
      totalTime: totalTime,
      bestLap: bestLap,
      lapTimes: this.lapTimes
    });
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
