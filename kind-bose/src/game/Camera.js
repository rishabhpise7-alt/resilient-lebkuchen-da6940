import * as THREE from 'three';

export class ThirdPersonCamera {
  constructor(camera) {
    this.camera = camera;
    this.currentPosition = new THREE.Vector3();
    this.currentLookat = new THREE.Vector3();

    // Camera Modes: 'CHASE', 'HOOD'
    this.mode = 'CHASE';

    // Chase Cam Offset
    this.distance = 7.5;
    this.height = 2.8;
    this.lookAheadDistance = 4.0;

    // FOV Config
    this.baseFOV = 60;
    this.maxFOV = 78;

    // Camera Shake
    this.shakeIntensity = 0;
  }

  toggleMode() {
    this.mode = (this.mode === 'CHASE') ? 'HOOD' : 'CHASE';
  }

  addShake(amount = 0.5) {
    this.shakeIntensity = Math.min(1.5, this.shakeIntensity + amount);
  }

  update(dt, car) {
    if (!car) return;

    const carPos = car.position;
    const heading = car.heading;

    let idealPosition, idealLookat;

    if (this.mode === 'HOOD') {
      // Hood / Bumper View (Positioned on bonnet)
      const forwardX = -Math.sin(heading) * 1.2;
      const forwardZ = -Math.cos(heading) * 1.2;

      idealPosition = new THREE.Vector3(
        carPos.x + forwardX,
        carPos.y + 1.2,
        carPos.z + forwardZ
      );

      const lookX = -Math.sin(heading) * 15.0;
      const lookZ = -Math.cos(heading) * 15.0;

      idealLookat = new THREE.Vector3(
        carPos.x + lookX,
        carPos.y + 1.2,
        carPos.z + lookZ
      );
    } else {
      // Third-Person Chase View
      const behindX = Math.sin(heading) * this.distance;
      const behindZ = Math.cos(heading) * this.distance;

      idealPosition = new THREE.Vector3(
        carPos.x + behindX,
        carPos.y + this.height,
        carPos.z + behindZ
      );

      const aheadX = -Math.sin(heading) * this.lookAheadDistance;
      const aheadZ = -Math.cos(heading) * this.lookAheadDistance;

      idealLookat = new THREE.Vector3(
        carPos.x + aheadX,
        carPos.y + 1.2,
        carPos.z + aheadZ
      );
    }

    if (this.currentPosition.lengthSq() === 0) {
      this.currentPosition.copy(idealPosition);
      this.currentLookat.copy(idealLookat);
    }

    const lerpFactor = 1.0 - Math.exp(-10.0 * dt);
    this.currentPosition.lerp(idealPosition, lerpFactor);
    this.currentLookat.lerp(idealLookat, lerpFactor);

    // Apply Camera Shake on collision or Nitro
    if (this.shakeIntensity > 0.01) {
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
      this.currentPosition.x += offsetX;
      this.currentPosition.y += offsetY;
      this.shakeIntensity = THREE.MathUtils.lerp(this.shakeIntensity, 0, dt * 6);
    }

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookat);

    // Speed / Nitro FOV expansion
    const speedRatio = Math.min(1.0, Math.abs(car.speed) / car.maxSpeed);
    let targetFOV = this.baseFOV + speedRatio * (this.maxFOV - this.baseFOV);
    if (car.isNitroActive) targetFOV += 8; // Nitro warp

    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, lerpFactor);
    this.camera.updateProjectionMatrix();
  }

  reset(car) {
    if (!car) return;
    this.currentPosition.set(0, 0, 0);
    this.currentLookat.set(0, 0, 0);
    this.update(0.01, car);
  }
}
