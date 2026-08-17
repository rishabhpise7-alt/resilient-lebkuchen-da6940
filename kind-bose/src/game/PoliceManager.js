import * as THREE from 'three';

export class PoliceManager {
  constructor(scene) {
    this.scene = scene;
    this.policeCars = [];
    this.heatLevel = 1; // 1 to 5
    this.inPursuit = false;
    this.bustedTimer = 0;
    this.evadeTimer = 0;
    this.status = 'PATROL'; // PATROL, PURSUIT, EVADING, BUSTED

    this.spawnPoliceCruiser();
  }

  spawnPoliceCruiser() {
    const policeGroup = new THREE.Group();

    // 1. Black & White Police Body
    const bodyGeo = new THREE.BoxGeometry(2.0, 0.65, 4.3);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.3, metalness: 0.7 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.58;
    body.castShadow = true;
    policeGroup.add(body);

    // White Doors
    const doorGeo = new THREE.BoxGeometry(2.02, 0.55, 1.8);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 });
    const doors = new THREE.Mesh(doorGeo, doorMat);
    doors.position.set(0, 0.58, 0);
    policeGroup.add(doors);

    // 2. Cabin Glass
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.55, 2.2);
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1 });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(0, 1.05, -0.2);
    policeGroup.add(cabin);

    // 3. Flashing Red & Blue Siren Bar on Roof
    this.sirenBarRed = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    this.sirenBarBlue = new THREE.MeshBasicMaterial({ color: 0x0044ff });

    const barBaseGeo = new THREE.BoxGeometry(1.2, 0.12, 0.25);
    const barBaseMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const barBase = new THREE.Mesh(barBaseGeo, barBaseMat);
    barBase.position.set(0, 1.38, -0.2);
    policeGroup.add(barBase);

    const lightGeo = new THREE.BoxGeometry(0.4, 0.15, 0.2);
    const redLight = new THREE.Mesh(lightGeo, this.sirenBarRed);
    redLight.position.set(-0.35, 1.42, -0.2);
    const blueLight = new THREE.Mesh(lightGeo, this.sirenBarBlue);
    blueLight.position.set(0.35, 1.42, -0.2);
    policeGroup.add(redLight);
    policeGroup.add(blueLight);

    policeGroup.position.set(20, 0, -180);
    this.scene.add(policeGroup);

    this.policeCars.push({
      mesh: policeGroup,
      position: policeGroup.position,
      speed: 0,
      maxSpeed: 60, // Fast Interceptor
      accel: 22,
      heading: 0,
      radius: 2.2
    });
  }

  update(dt, playerCar, soundManager, uiManager) {
    if (!playerCar || this.policeCars.length === 0) return;

    const pCar = this.policeCars[0];
    const distToPlayer = pCar.position.distanceTo(playerCar.position);

    // Flashing Siren Lights
    const flash = Math.floor(Date.now() / 150) % 2 === 0;
    this.sirenBarRed.color.setHex(flash ? 0xff0000 : 0x220000);
    this.sirenBarBlue.color.setHex(flash ? 0x020022 : 0x0066ff);

    // Pursuit Detection Trigger (Player driving fast > 60 km/h or within 35m)
    if (!this.inPursuit) {
      if (distToPlayer < 35 || playerCar.getSpeedKmh() > 70) {
        this.inPursuit = true;
        this.status = 'PURSUIT';
        if (soundManager) soundManager.setSirenActive(true);
      }
    }

    if (this.inPursuit) {
      // Heat Level scaling based on pursuit time
      this.evadeTimer = 0;
      const speedKmh = playerCar.getSpeedKmh();
      if (speedKmh > 130) this.heatLevel = 4;
      else if (speedKmh > 90) this.heatLevel = 3;
      else if (speedKmh > 60) this.heatLevel = 2;
      else this.heatLevel = 1;

      // Police Chase AI (Steers & drives toward player position)
      const dx = playerCar.position.x - pCar.position.x;
      const dz = playerCar.position.z - pCar.position.z;
      const targetHeading = Math.atan2(-dx, -dz);

      // Smooth rotate towards player
      pCar.heading = THREE.MathUtils.lerp(pCar.heading, targetHeading, dt * 4.0);
      pCar.mesh.rotation.y = pCar.heading;

      // Accelerate
      const chaseSpeed = pCar.maxSpeed * (0.8 + this.heatLevel * 0.1);
      pCar.speed = THREE.MathUtils.lerp(pCar.speed, chaseSpeed, dt * 2.0);

      // Move Forward
      pCar.position.x -= Math.sin(pCar.heading) * pCar.speed * dt;
      pCar.position.z -= Math.cos(pCar.heading) * pCar.speed * dt;

      // Check Collision / Ramming with Player
      if (distToPlayer < 3.0) {
        if (Math.abs(playerCar.speed) < 5) {
          // BUSTED check (Player stopped while police is touching)
          this.bustedTimer += dt;
          if (this.bustedTimer > 2.5) {
            this.status = 'BUSTED';
          }
        } else {
          this.bustedTimer = 0;
          // Ramming impact
          playerCar.speed *= 0.85;
          if (soundManager) soundManager.playImpact(1.0);
        }
      } else {
        this.bustedTimer = 0;
      }

      // Evade Check (Player outruns police > 140m)
      if (distToPlayer > 140) {
        this.status = 'EVADING';
        if (soundManager) soundManager.setSirenActive(false);
      }
    }

    // Update UI HUD Status
    if (uiManager) {
      uiManager.updatePursuitStatus({
        heatLevel: this.heatLevel,
        status: this.status,
        inPursuit: this.inPursuit
      });
    }
  }

  reset() {
    this.inPursuit = false;
    this.heatLevel = 1;
    this.bustedTimer = 0;
    this.status = 'PATROL';
    if (this.policeCars[0]) {
      this.policeCars[0].position.set(20, 0, -180);
      this.policeCars[0].speed = 0;
    }
  }
}
