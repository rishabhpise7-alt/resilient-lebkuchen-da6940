import * as THREE from 'three';

export class Car {
  constructor(scene, carType = 'VIPERA_GT') {
    this.scene = scene;
    this.carType = carType;
    this.mesh = new THREE.Group();
    
    // Physics parameters
    this.position = new THREE.Vector3(0, 0, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.speed = 0;
    this.heading = 0;
    this.steeringAngle = 0;
    
    // Performance Specs
    this.baseMaxSpeed = 58; // ~208 km/h max
    this.maxSpeed = this.baseMaxSpeed;
    this.maxReverseSpeed = -16;
    this.acceleration = 26;
    this.reverseAccel = 15;
    this.brakePower = 38;
    this.drag = 0.985;
    this.friction = 0.96;
    this.maxSteer = 0.52;
    this.steerSpeed = 3.8;
    this.steerReturnSpeed = 6.5;
    
    // Nitro System
    this.nitroCapacity = 100;
    this.nitroAmount = 100;
    this.isNitroActive = false;
    this.nitroRechargeRate = 12; // Recharges per sec when drifting/speeding
    
    // Handbrake / Drift factors
    this.isHandbraking = false;
    this.driftFactor = 1.0;
    
    // Steering Roll
    this.bodyRoll = 0;

    // Visual Pointers
    this.frontLeftPivot = null;
    this.frontRightPivot = null;
    this.frontLeftWheel = null;
    this.frontRightWheel = null;
    this.rearLeftWheel = null;
    this.rearRightWheel = null;
    this.wheelRotation = 0;

    // Materials
    this.chassisMaterial = null;
    this.brakeLightsMaterial = null;
    this.nitroFlames = [];

    // Collision Box
    this.length = 4.2;
    this.width = 2.0;

    this.buildCarModel();
    this.scene.add(this.mesh);
  }

  buildCarModel() {
    // Clear old mesh children
    while (this.mesh.children.length > 0) {
      this.mesh.remove(this.mesh.children[0]);
    }

    const carBody = new THREE.Group();

    // Paint Color selection
    let paintHex = 0xdd1122; // Vipera Red default
    if (this.carType === 'APEX_PHANTOM') paintHex = 0x111115; // Stealth Black

    this.chassisMaterial = new THREE.MeshStandardMaterial({
      color: paintHex,
      roughness: 0.15,
      metalness: 0.85
    });

    // 1. Lower Chassis
    const chassisGeo = new THREE.BoxGeometry(2.0, 0.6, 4.2);
    const chassis = new THREE.Mesh(chassisGeo, this.chassisMaterial);
    chassis.position.y = 0.55;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    carBody.add(chassis);

    // 2. Cabin / Roof (Black Glass)
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.55, 2.2);
    const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.1, metalness: 0.9 });
    const cabin = new THREE.Mesh(cabinGeo, cabinMat);
    cabin.position.set(0, 1.05, -0.2);
    cabin.castShadow = true;
    carBody.add(cabin);

    // 3. Racing Stripe Accent
    const stripeColor = (this.carType === 'APEX_PHANTOM') ? 0xffb703 : 0x0a0a0d;
    const stripeGeo = new THREE.PlaneGeometry(0.5, 4.25);
    const stripeMat = new THREE.MeshBasicMaterial({ color: stripeColor, side: THREE.DoubleSide });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, 0.86, 0);
    carBody.add(stripe);

    // 4. Rear Wing / Spoiler
    const spoilerWingGeo = new THREE.BoxGeometry(2.1, 0.08, 0.45);
    const spoilerMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.7 });
    const spoilerWing = new THREE.Mesh(spoilerWingGeo, spoilerMat);
    spoilerWing.position.set(0, 1.25, 1.9);
    spoilerWing.castShadow = true;
    carBody.add(spoilerWing);

    const pillarGeo = new THREE.BoxGeometry(0.08, 0.35, 0.15);
    const pillarL = new THREE.Mesh(pillarGeo, spoilerMat);
    pillarL.position.set(-0.7, 1.05, 1.9);
    const pillarR = new THREE.Mesh(pillarGeo, spoilerMat);
    pillarR.position.set(0.7, 1.05, 1.9);
    carBody.add(pillarL);
    carBody.add(pillarR);

    // 5. Nitro Exhaust Flames (Dual Cones)
    this.nitroFlames = [];
    const flameGeo = new THREE.ConeGeometry(0.18, 0.9, 12);
    flameGeo.rotateX(Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.9 });

    const flameL = new THREE.Mesh(flameGeo, flameMat);
    flameL.position.set(-0.4, 0.4, 2.45);
    flameL.visible = false;
    const flameR = new THREE.Mesh(flameGeo, flameMat);
    flameR.position.set(0.4, 0.4, 2.45);
    flameR.visible = false;

    carBody.add(flameL);
    carBody.add(flameR);
    this.nitroFlames.push(flameL, flameR);

    // 6. LED Headlights & Taillights
    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const hlGeo = new THREE.BoxGeometry(0.4, 0.15, 0.1);
    const hlL = new THREE.Mesh(hlGeo, headlightMat);
    hlL.position.set(-0.7, 0.6, -2.11);
    const hlR = new THREE.Mesh(hlGeo, headlightMat);
    hlR.position.set(0.7, 0.6, -2.11);
    carBody.add(hlL);
    carBody.add(hlR);

    this.brakeLightsMaterial = new THREE.MeshBasicMaterial({ color: 0x660000 });
    const tlGeo = new THREE.BoxGeometry(0.5, 0.15, 0.1);
    const tlL = new THREE.Mesh(tlGeo, this.brakeLightsMaterial);
    tlL.position.set(-0.75, 0.65, 2.11);
    const tlR = new THREE.Mesh(tlGeo, this.brakeLightsMaterial);
    tlR.position.set(0.75, 0.65, 2.11);
    carBody.add(tlL);
    carBody.add(tlR);

    // 7. Wheels
    const wheelRadius = 0.38;
    const wheelWidth = 0.28;
    const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, wheelWidth, 24);
    wheelGeo.rotateZ(Math.PI / 2);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 });

    const createWheel = () => {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(wheelGeo, tireMat);
      tire.castShadow = true;
      wheelGroup.add(tire);

      const spokeGeo = new THREE.BoxGeometry(wheelWidth + 0.02, wheelRadius * 1.8, 0.06);
      const spoke1 = new THREE.Mesh(spokeGeo, rimMat);
      const spoke2 = new THREE.Mesh(spokeGeo, rimMat);
      spoke2.rotation.x = Math.PI / 2;
      wheelGroup.add(spoke1);
      wheelGroup.add(spoke2);

      return wheelGroup;
    };

    this.frontLeftPivot = new THREE.Group();
    this.frontLeftPivot.position.set(-0.95, 0.38, -1.3);
    this.frontLeftWheel = createWheel();
    this.frontLeftPivot.add(this.frontLeftWheel);

    this.frontRightPivot = new THREE.Group();
    this.frontRightPivot.position.set(0.95, 0.38, -1.3);
    this.frontRightWheel = createWheel();
    this.frontRightPivot.add(this.frontRightWheel);

    this.rearLeftWheel = createWheel();
    this.rearLeftWheel.position.set(-0.95, 0.38, 1.3);

    this.rearRightWheel = createWheel();
    this.rearRightWheel.position.set(0.95, 0.38, 1.3);

    carBody.add(this.frontLeftPivot);
    carBody.add(this.frontRightPivot);
    carBody.add(this.rearLeftWheel);
    carBody.add(this.rearRightWheel);

    this.carBodyGroup = carBody;
    this.mesh.add(carBody);
  }

  setPaintColor(colorHex) {
    if (this.chassisMaterial) {
      this.chassisMaterial.color.setHex(colorHex);
    }
  }

  update(dt, keys, soundManager) {
    if (dt > 0.1) dt = 0.1;

    const accelInput = keys.W ? 1 : 0;
    const brakeInput = keys.S ? 1 : 0;
    const steerLeft = keys.A ? 1 : 0;
    const steerRight = keys.D ? 1 : 0;
    this.isHandbraking = keys.SPACE || false;

    // Nitro Trigger (<kbd>SHIFT</kbd> or <kbd>N</kbd>)
    const nitroPressed = (keys.ShiftLeft || keys.ShiftRight || keys.KeyN);
    if (nitroPressed && this.nitroAmount > 0 && accelInput > 0) {
      this.isNitroActive = true;
      this.nitroAmount = Math.max(0, this.nitroAmount - 35 * dt);
      this.maxSpeed = this.baseMaxSpeed * 1.35; // +35% top speed surge!
    } else {
      this.isNitroActive = false;
      this.maxSpeed = this.baseMaxSpeed;
      // Slowly recharge nitro when driving or drifting
      if (Math.abs(this.speed) > 10) {
        this.nitroAmount = Math.min(100, this.nitroAmount + this.nitroRechargeRate * dt * (this.isHandbraking ? 2.5 : 0.5));
      }
    }

    // Nitro Flames Visibility
    this.nitroFlames.forEach(flame => {
      flame.visible = this.isNitroActive;
    });

    // 1. Steering Logic
    const targetSteer = (steerLeft - steerRight) * this.maxSteer;
    if (targetSteer !== 0) {
      this.steeringAngle = THREE.MathUtils.lerp(this.steeringAngle, targetSteer, this.steerSpeed * dt);
    } else {
      this.steeringAngle = THREE.MathUtils.lerp(this.steeringAngle, 0, this.steerReturnSpeed * dt);
    }

    if (this.frontLeftPivot && this.frontRightPivot) {
      this.frontLeftPivot.rotation.y = this.steeringAngle;
      this.frontRightPivot.rotation.y = this.steeringAngle;
    }

    // 2. Acceleration & Braking Physics
    const currentAccel = this.isNitroActive ? this.acceleration * 1.8 : this.acceleration;
    if (accelInput > 0) {
      if (this.speed < 0) {
        this.speed += this.brakePower * dt;
      } else {
        this.speed += currentAccel * dt;
      }
    } else if (brakeInput > 0) {
      if (this.speed > 0) {
        this.speed -= this.brakePower * dt;
      } else {
        this.speed -= this.reverseAccel * dt;
      }
    } else {
      this.speed *= Math.pow(this.friction, dt * 60);
      if (Math.abs(this.speed) < 0.05) this.speed = 0;
    }

    if (this.isHandbraking) {
      this.speed *= Math.pow(0.96, dt * 60);
      this.driftFactor = THREE.MathUtils.lerp(this.driftFactor, 1.8, dt * 8);
    } else {
      this.driftFactor = THREE.MathUtils.lerp(this.driftFactor, 1.0, dt * 5);
    }

    this.speed = THREE.MathUtils.clamp(this.speed, this.maxReverseSpeed, this.maxSpeed);

    // 3. Heading & Yaw Movement
    if (Math.abs(this.speed) > 0.2) {
      const turnDir = this.speed > 0 ? 1 : -1;
      const turnAmount = (this.steeringAngle / this.maxSteer) * (this.speed / this.maxSpeed) * 1.8 * this.driftFactor;
      this.heading += turnAmount * turnDir * dt;
    }

    const forwardX = -Math.sin(this.heading);
    const forwardZ = -Math.cos(this.heading);

    this.position.x += forwardX * this.speed * dt;
    this.position.z += forwardZ * this.speed * dt;

    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;

    // Visual Body Roll & Wheel Spin
    const turnIntensity = (this.steeringAngle / this.maxSteer) * (this.speed / this.maxSpeed);
    this.bodyRoll = THREE.MathUtils.lerp(this.bodyRoll, -turnIntensity * 0.12, dt * 6);
    this.carBodyGroup.rotation.z = this.bodyRoll;

    const wheelDistMoved = this.speed * dt;
    this.wheelRotation += wheelDistMoved / 0.38;

    if (this.frontLeftWheel) this.frontLeftWheel.rotation.x = this.wheelRotation;
    if (this.frontRightWheel) this.frontRightWheel.rotation.x = this.wheelRotation;
    if (this.rearLeftWheel) this.rearLeftWheel.rotation.x = this.wheelRotation;
    if (this.rearRightWheel) this.rearRightWheel.rotation.x = this.wheelRotation;

    if (this.brakeLightsMaterial) {
      const isBraking = (brakeInput > 0 && this.speed > 0) || this.isHandbraking;
      this.brakeLightsMaterial.color.setHex(isBraking ? 0xff0000 : 0x660000);
    }

    // Audio Updates
    if (soundManager) {
      const rpm = this.calculateRPM();
      const speedKmh = this.getSpeedKmh();
      soundManager.updateEngine(rpm, speedKmh, this.isNitroActive);
      soundManager.setNitroActive(this.isNitroActive);

      const isScreeching = this.isHandbraking || (Math.abs(turnIntensity) > 0.6 && speedKmh > 35);
      soundManager.setTireSqueal(isScreeching ? Math.abs(turnIntensity) + 0.4 : 0);
    }
  }

  getSpeedKmh() {
    return Math.round(Math.abs(this.speed) * 3.6);
  }

  getGear() {
    if (this.speed < -0.5) return 'R';
    if (Math.abs(this.speed) < 0.5) return 'N';
    const kmh = this.getSpeedKmh();
    if (kmh < 25) return '1';
    if (kmh < 55) return '2';
    if (kmh < 90) return '3';
    if (kmh < 130) return '4';
    if (kmh < 165) return '5';
    return '6';
  }

  calculateRPM() {
    const kmh = this.getSpeedKmh();
    const gear = this.getGear();
    if (gear === 'N') return 0.1;
    if (gear === 'R') return Math.min(1.0, Math.abs(this.speed) / Math.abs(this.maxReverseSpeed));

    const gearRanges = { '1': [0, 25], '2': [25, 55], '3': [55, 90], '4': [90, 130], '5': [130, 165], '6': [165, 200] };
    const range = gearRanges[gear] || [0, 200];
    const gearProgress = (kmh - range[0]) / (range[1] - range[0]);
    return Math.max(0.15, Math.min(1.0, gearProgress));
  }

  resetTo(x, z, headingAngle) {
    this.position.set(x, 0, z);
    this.heading = headingAngle;
    this.speed = 0;
    this.steeringAngle = 0;
    this.bodyRoll = 0;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.heading;
  }
}
