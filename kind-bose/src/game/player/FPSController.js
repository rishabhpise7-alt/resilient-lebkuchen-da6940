import * as THREE from 'three';

export class FPSController {
  constructor(camera, soundSynthesizer) {
    this.camera = camera;
    this.sound = soundSynthesizer;

    this.position = new THREE.Vector3(0, 1.7, 0);
    this.velocity = new THREE.Vector3();
    this.pitch = 0; // Look Up/Down
    this.yaw = 0;   // Look Left/Right

    this.stance = 'stand'; // stand, crouch, prone
    this.isSprinting = false;
    this.isGrounded = true;
    this.isADS = false;

    this.health = 100;
    this.maxHealth = 100;
    this.armor = 100;
    this.maxArmor = 100;
    this.lastDamageTime = 0;

    // Movement inputs
    this.moveForward = 0;
    this.moveSide = 0;

    // Vehicle interaction
    this.inVehicle = null;

    // Footstep timer
    this.footstepTimer = 0;
  }

  setLookDelta(deltaX, deltaY, sensitivity = 1.0) {
    const s = 0.002 * sensitivity;
    this.yaw -= deltaX * s;
    this.pitch -= deltaY * s;

    // Clamp pitch between -89 and +89 degrees
    const maxPitch = (Math.PI / 2) - 0.02;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  }

  takeDamage(amount) {
    this.lastDamageTime = performance.now();
    let dmg = amount;

    if (this.armor > 0) {
      const absorbed = Math.min(this.armor, dmg * 0.6);
      this.armor -= absorbed;
      dmg -= absorbed;
    }

    this.health = Math.max(0, this.health - dmg);
    if (this.sound) this.sound.playHitSound(false);

    return this.health <= 0;
  }

  update(delta, colliders = []) {
    const now = performance.now();

    // Health Regeneration after 5 seconds
    if (now - this.lastDamageTime > 5000 && this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + delta * 15);
    }

    if (this.inVehicle) {
      // Attached to vehicle
      this.position.copy(this.inVehicle.position).add(new THREE.Vector3(0, 1.8, 0));
      this.camera.position.copy(this.position);
      this.camera.rotation.set(0, 0, 0);
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
      return;
    }

    // Determine target height & move speed based on stance
    let targetHeight = 1.7;
    let baseSpeed = 7.0;

    if (this.stance === 'crouch') {
      targetHeight = 1.0;
      baseSpeed = 4.0;
    } else if (this.stance === 'prone') {
      targetHeight = 0.4;
      baseSpeed = 2.0;
    } else if (this.isSprinting && this.moveForward > 0) {
      baseSpeed = 12.0;
    }

    // Horizontal Movement Directions based on Yaw
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    const moveDir = new THREE.Vector3()
      .addScaledVector(forward, this.moveForward)
      .addScaledVector(right, this.moveSide);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      this.velocity.x = moveDir.x * baseSpeed;
      this.velocity.z = moveDir.z * baseSpeed;

      // Footstep Sound Trigger
      this.footstepTimer += delta * (this.isSprinting ? 1.8 : 1.0);
      if (this.footstepTimer > 0.4) {
        this.footstepTimer = 0;
        if (this.sound && this.isGrounded) {
          this.sound.playFootstep('concrete', this.isSprinting);
        }
      }
    } else {
      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, 0, delta * 10);
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, 0, delta * 10);
    }

    // Gravity & Ground Height Interpolation
    if (!this.isGrounded) {
      this.velocity.y -= 25.0 * delta; // Gravity
    } else {
      this.velocity.y = 0;
    }

    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    // Simple Map Ground Collision & Clamp
    const groundY = 0;
    if (this.position.y - targetHeight <= groundY) {
      this.position.y = groundY + targetHeight;
      this.isGrounded = true;
    }

    // Apply smooth height transition for crouching/proning
    this.camera.position.copy(this.position);
    this.camera.rotation.set(0, 0, 0);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  jump() {
    if (this.isGrounded && this.stance === 'stand') {
      this.velocity.y = 9.5;
      this.isGrounded = false;
    }
  }

  toggleCrouch() {
    if (this.stance === 'crouch') this.stance = 'stand';
    else this.stance = 'crouch';
  }

  toggleProne() {
    if (this.stance === 'prone') this.stance = 'stand';
    else this.stance = 'prone';
  }
}
