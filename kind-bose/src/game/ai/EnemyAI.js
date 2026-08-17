import * as THREE from 'three';

export class EnemyAI {
  constructor(id, faction = 1, position = new THREE.Vector3()) {
    this.id = id;
    this.faction = faction; // 0 = Allied (Blue), 1 = Hostile (Red)
    this.position = position.clone();
    this.targetPos = position.clone();

    this.health = 100;
    this.maxHealth = 100;
    this.isDead = false;

    this.state = 'patrol'; // patrol, alert, attack, cover, retreat
    this.speed = 4.2;
    this.fireRate = 0.25;
    this.lastFireTime = 0;
    this.accuracy = 0.7;

    this.mesh = null;
    this.headMesh = null;
    this.weaponMesh = null;

    this.create3DSoldierMesh();
  }

  create3DSoldierMesh() {
    this.mesh = new THREE.Group();

    // Color based on faction: Allied (Blue/Grey) vs Hostile (Red/Dark Camo)
    const camoColor = this.faction === 0 ? 0x2b3846 : 0x422d26;
    const vestColor = this.faction === 0 ? 0x151f2b : 0x241814;
    const helmetColor = this.faction === 0 ? 0x00e5ff : 0xff3b30;

    const matCamo = new THREE.MeshStandardMaterial({ color: camoColor, roughness: 0.6 });
    const matVest = new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.4, metalness: 0.7 });
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.5 });
    const matHelmet = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.3 });
    const matVisor = new THREE.MeshBasicMaterial({ color: helmetColor });

    // Torso & Body
    const torsoGeo = new THREE.BoxGeometry(0.5, 0.75, 0.3);
    const torso = new THREE.Mesh(torsoGeo, matCamo);
    torso.position.y = 1.05;
    this.mesh.add(torso);

    // Armor Vest
    const vestGeo = new THREE.BoxGeometry(0.54, 0.5, 0.34);
    const vest = new THREE.Mesh(vestGeo, matVest);
    vest.position.y = 1.1;
    this.mesh.add(vest);

    // Head
    const headGeo = new THREE.BoxGeometry(0.24, 0.26, 0.24);
    this.headMesh = new THREE.Mesh(headGeo, matSkin);
    this.headMesh.position.y = 1.6;
    this.mesh.add(this.headMesh);

    // Tactical Helmet & Goggles
    const helmetGeo = new THREE.BoxGeometry(0.28, 0.16, 0.28);
    const helmet = new THREE.Mesh(helmetGeo, matHelmet);
    helmet.position.y = 1.72;
    this.mesh.add(helmet);

    const visorGeo = new THREE.BoxGeometry(0.22, 0.06, 0.08);
    const visor = new THREE.Mesh(visorGeo, matVisor);
    visor.position.set(0, 1.62, 0.12);
    this.mesh.add(visor);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.22);
    const legL = new THREE.Mesh(legGeo, matCamo);
    legL.position.set(-0.14, 0.35, 0);
    this.mesh.add(legL);

    const legR = new THREE.Mesh(legGeo, matCamo);
    legR.position.set(0.14, 0.35, 0);
    this.mesh.add(legR);

    // Rifle Weapon Mesh
    const rifleGeo = new THREE.BoxGeometry(0.08, 0.12, 0.7);
    const matGun = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.2 });
    this.weaponMesh = new THREE.Mesh(rifleGeo, matGun);
    this.weaponMesh.position.set(0.25, 1.05, 0.35);
    this.mesh.add(this.weaponMesh);

    this.mesh.position.copy(this.position);
  }

  takeDamage(amount) {
    if (this.isDead) return false;
    this.health -= amount;
    if (this.health <= 0) {
      this.health = 0;
      this.isDead = true;
      this.triggerDeathAnimation();
      return true; // killed
    }
    return false;
  }

  triggerDeathAnimation() {
    if (!this.mesh) return;
    // Collapse / ragdoll fall backward
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.15;
  }

  update(delta, playerPos, soundSynthesizer) {
    if (this.isDead) return null;

    const distToPlayer = this.position.distanceTo(playerPos);

    // AI Perception & State Transitions
    if (distToPlayer < 45) {
      this.state = 'attack';
    } else if (distToPlayer < 80) {
      this.state = 'alert';
    } else {
      this.state = 'patrol';
    }

    if (this.state === 'attack') {
      // Rotate towards player
      const angle = Math.atan2(playerPos.x - this.position.x, playerPos.z - this.position.z);
      this.mesh.rotation.y = angle;

      // Move closer if too far
      if (distToPlayer > 18) {
        const moveVector = new THREE.Vector3().subVectors(playerPos, this.position).normalize();
        this.position.x += moveVector.x * this.speed * delta;
        this.position.z += moveVector.z * this.speed * delta;
        this.mesh.position.copy(this.position);
      }

      // Shoot at player burst fire
      const now = performance.now() * 0.001;
      if (now - this.lastFireTime > this.fireRate) {
        this.lastFireTime = now;
        if (soundSynthesizer && Math.random() < 0.7) {
          soundSynthesizer.playGunshot('viper', false);
        }
        // Check hit probability
        if (Math.random() < this.accuracy * (1 - distToPlayer / 100)) {
          return { hitPlayer: true, damage: 12 };
        }
      }
    }

    return null;
  }
}
