import * as THREE from 'three';

export class Weapon {
  constructor(id, name, type, stats) {
    this.id = id;
    this.name = name;
    this.type = type;
    this.damage = stats.damage || 30;
    this.fireRate = stats.fireRate || 0.1; // seconds between shots
    this.clipSize = stats.clipSize || 30;
    this.ammoClip = this.clipSize;
    this.ammoReserve = stats.ammoReserve || 150;
    this.recoilForce = stats.recoil || 0.04;
    this.isAutomatic = stats.isAutomatic !== undefined ? stats.isAutomatic : true;
    this.range = stats.range || 200;

    this.optic = 'iron'; // iron, reddot, holo, scope4x, sniper8x
    this.barrel = 'standard'; // standard, suppressor
    this.skin = 'urban'; // urban, desert, stealth, gold

    this.lastFireTime = 0;
    this.isReloading = false;
    this.mesh = null;
    this.muzzleFlashMesh = null;

    // Animation states
    this.recoilPitch = 0;
    this.recoilOffset = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.reloadProgress = 0;

    this.create3DMesh();
  }

  create3DMesh() {
    this.mesh = new THREE.Group();

    // Material definitions based on skin
    let bodyColor = 0x2a2f35;
    let accentColor = 0x11161d;
    let metallic = 0.8;
    let roughness = 0.3;

    if (this.skin === 'desert') {
      bodyColor = 0xc2a679;
      accentColor = 0x544738;
    } else if (this.skin === 'stealth') {
      bodyColor = 0x121417;
      accentColor = 0x08090a;
      roughness = 0.1;
    } else if (this.skin === 'gold') {
      bodyColor = 0xffb700;
      accentColor = 0x1a1a1a;
      metallic = 0.95;
      roughness = 0.15;
    }

    const matMain = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: metallic, roughness: roughness });
    const matDark = new THREE.MeshStandardMaterial({ color: accentColor, metalness: 0.9, roughness: 0.2 });
    const matScope = new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.9, roughness: 0.1 });
    const matLens = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.6 });

    // Main Receiver Box
    const receiverGeo = new THREE.BoxGeometry(0.08, 0.12, 0.45);
    const receiver = new THREE.Mesh(receiverGeo, matMain);
    this.mesh.add(receiver);

    // Barrel Cylinder
    const barrelLength = this.id === 'apex' ? 0.8 : (this.id === 'spectre' ? 0.3 : 0.55);
    const barrelGeo = new THREE.CylinderGeometry(0.018, 0.018, barrelLength, 12);
    barrelGeo.rotateX(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, matDark);
    barrel.position.set(0, 0.02, -barrelLength / 2 - 0.2);
    this.mesh.add(barrel);

    // Suppressor Attachment
    if (this.barrel === 'suppressor') {
      const suppGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.22, 12);
      suppGeo.rotateX(Math.PI / 2);
      const supp = new THREE.Mesh(suppGeo, matDark);
      supp.position.set(0, 0.02, -barrelLength - 0.25);
      this.mesh.add(supp);
    }

    // Magazine
    const magHeight = this.id === 'titan' ? 0.22 : 0.28;
    const magGeo = new THREE.BoxGeometry(0.04, magHeight, 0.09);
    const mag = new THREE.Mesh(magGeo, matDark);
    mag.position.set(0, -0.12, -0.05);
    mag.rotation.x = 0.2;
    this.mesh.add(mag);

    // Grip
    const gripGeo = new THREE.BoxGeometry(0.05, 0.18, 0.07);
    const grip = new THREE.Mesh(gripGeo, matDark);
    grip.position.set(0, -0.14, 0.1);
    grip.rotation.x = -0.3;
    this.mesh.add(grip);

    // Stock
    const stockGeo = new THREE.BoxGeometry(0.06, 0.14, 0.3);
    const stock = new THREE.Mesh(stockGeo, matMain);
    stock.position.set(0, 0.01, 0.32);
    this.mesh.add(stock);

    // Optic Attachment Scope Mesh
    if (this.optic === 'reddot' || this.optic === 'holo') {
      const sightGeo = new THREE.BoxGeometry(0.06, 0.07, 0.12);
      const sight = new THREE.Mesh(sightGeo, matScope);
      sight.position.set(0, 0.09, -0.05);
      this.mesh.add(sight);

      const lensGeo = new THREE.PlaneGeometry(0.04, 0.04);
      const lens = new THREE.Mesh(lensGeo, matLens);
      lens.position.set(0, 0.09, -0.1);
      this.mesh.add(lens);
    } else if (this.optic === 'scope4x' || this.optic === 'sniper8x') {
      const scopeLength = this.optic === 'sniper8x' ? 0.35 : 0.22;
      const scopeGeo = new THREE.CylinderGeometry(0.035, 0.035, scopeLength, 16);
      scopeGeo.rotateX(Math.PI / 2);
      const scope = new THREE.Mesh(scopeGeo, matScope);
      scope.position.set(0, 0.1, -0.05);
      this.mesh.add(scope);

      const lensGeo = new THREE.CircleGeometry(0.032, 16);
      const lens = new THREE.Mesh(lensGeo, matLens);
      lens.position.set(0, 0.1, -0.05 - scopeLength / 2);
      this.mesh.add(lens);
    }

    // Muzzle Flash Spark Mesh
    const flashGeo = new THREE.ConeGeometry(0.08, 0.25, 8);
    flashGeo.rotateX(-Math.PI / 2);
    const flashMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0 });
    this.muzzleFlashMesh = new THREE.Mesh(flashGeo, flashMat);
    this.muzzleFlashMesh.position.set(0, 0.02, -barrelLength - 0.25);
    this.mesh.add(this.muzzleFlashMesh);

    // Initial positioning in FPS view
    this.mesh.position.set(0.18, -0.18, -0.38);
  }

  triggerMuzzleFlash() {
    if (!this.muzzleFlashMesh) return;
    this.muzzleFlashMesh.material.opacity = 0.9;
    this.muzzleFlashMesh.scale.set(1 + Math.random() * 0.4, 1 + Math.random() * 0.4, 1 + Math.random() * 0.4);
    setTimeout(() => {
      if (this.muzzleFlashMesh) this.muzzleFlashMesh.material.opacity = 0;
    }, 40);
  }

  update(delta, isWalking, isSprinting, isADS) {
    if (!this.mesh) return;

    // Smooth Recoil Decay
    this.recoilPitch = THREE.MathUtils.lerp(this.recoilPitch, 0, delta * 15);
    this.recoilOffset = THREE.MathUtils.lerp(this.recoilOffset, 0, delta * 15);

    // Procedural Idle / Walk Sway
    const time = performance.now() * 0.003;
    const swaySpeed = isSprinting ? 12 : (isWalking ? 8 : 3);
    const swayAmount = isADS ? 0.002 : (isSprinting ? 0.035 : (isWalking ? 0.015 : 0.005));

    this.swayX = Math.sin(time * swaySpeed) * swayAmount;
    this.swayY = Math.cos(time * swaySpeed * 2) * (swayAmount * 0.5);

    // Base position
    const targetX = isADS ? 0.0 : 0.18;
    const targetY = isADS ? -0.09 : -0.18;
    const targetZ = isADS ? -0.22 : -0.38;

    this.mesh.position.x = THREE.MathUtils.lerp(this.mesh.position.x, targetX + this.swayX, delta * 12);
    this.mesh.position.y = THREE.MathUtils.lerp(this.mesh.position.y, targetY + this.swayY - this.recoilOffset, delta * 12);
    this.mesh.position.z = THREE.MathUtils.lerp(this.mesh.position.z, targetZ + this.recoilOffset, delta * 12);

    this.mesh.rotation.x = this.recoilPitch;
    this.mesh.rotation.y = this.swayX * 0.5;
  }
}
