import * as THREE from 'three';

export class Vehicle {
  constructor(id, name, type, position) {
    this.id = id;
    this.name = name;
    this.type = type; // 'apc', 'jeep', 'truck', 'heli'
    this.position = position.clone();
    this.rotationY = 0;
    this.speed = 0;
    this.maxSpeed = type === 'jeep' ? 22 : (type === 'apc' ? 14 : 10);
    this.driver = null;

    this.mesh = null;
    this.turretMesh = null;
    this.create3DMesh();
  }

  create3DMesh() {
    this.mesh = new THREE.Group();

    const matArmor = new THREE.MeshStandardMaterial({ color: 0x3a4238, roughness: 0.5, metalness: 0.6 }); // Military Olive Dark
    const matDark = new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.8, metalness: 0.4 });
    const matTire = new THREE.MeshStandardMaterial({ color: 0x0d0f11, roughness: 0.9 });
    const matGlass = new THREE.MeshPhysicalMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.4, roughness: 0.1 });

    if (this.type === 'apc') {
      // Panther APC Body
      const bodyGeo = new THREE.BoxGeometry(2.4, 1.4, 5.2);
      const body = new THREE.Mesh(bodyGeo, matArmor);
      body.position.y = 0.9;
      this.mesh.add(body);

      // Sloped front nose
      const noseGeo = new THREE.BoxGeometry(2.4, 1.0, 1.2);
      const nose = new THREE.Mesh(noseGeo, matArmor);
      nose.position.set(0, 0.7, 2.8);
      nose.rotation.x = -0.3;
      this.mesh.add(nose);

      // Mounted HMG Turret
      this.turretMesh = new THREE.Group();
      const turretBaseGeo = new THREE.CylinderGeometry(0.6, 0.7, 0.5, 12);
      const turretBase = new THREE.Mesh(turretBaseGeo, matDark);
      this.turretMesh.add(turretBase);

      const barrelGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8);
      barrelGeo.rotateX(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeo, matDark);
      barrel.position.set(0, 0.2, 0.9);
      this.turretMesh.add(barrel);

      this.turretMesh.position.set(0, 1.8, 0.4);
      this.mesh.add(this.turretMesh);

      // 8 Heavy Armored Wheels
      for (let i = 0; i < 4; i++) {
        const z = -1.8 + i * 1.2;
        const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.35, 16);
        wheelGeo.rotateZ(Math.PI / 2);

        const wLeft = new THREE.Mesh(wheelGeo, matTire);
        wLeft.position.set(-1.3, 0.45, z);
        this.mesh.add(wLeft);

        const wRight = new THREE.Mesh(wheelGeo, matTire);
        wRight.position.set(1.3, 0.45, z);
        this.mesh.add(wRight);
      }
    } else if (this.type === 'jeep') {
      // Recon Jeep
      const bodyGeo = new THREE.BoxGeometry(1.8, 0.8, 3.6);
      const body = new THREE.Mesh(bodyGeo, matArmor);
      body.position.y = 0.7;
      this.mesh.add(body);

      const windshieldGeo = new THREE.PlaneGeometry(1.6, 0.7);
      const windshield = new THREE.Mesh(windshieldGeo, matGlass);
      windshield.position.set(0, 1.3, 0.6);
      windshield.rotation.x = -0.3;
      this.mesh.add(windshield);

      // 4 Wheels
      const wheelPositions = [
        [-1.0, 0.4, 1.2], [1.0, 0.4, 1.2],
        [-1.0, 0.4, -1.2], [1.0, 0.4, -1.2]
      ];
      wheelPositions.forEach(pos => {
        const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 16);
        wheelGeo.rotateZ(Math.PI / 2);
        const w = new THREE.Mesh(wheelGeo, matTire);
        w.position.set(...pos);
        this.mesh.add(w);
      });
    } else if (this.type === 'heli') {
      // Cobra Combat Helicopter
      const fusGeo = new THREE.BoxGeometry(1.8, 2.0, 7.0);
      const fus = new THREE.Mesh(fusGeo, matArmor);
      fus.position.y = 2.5;
      this.mesh.add(fus);

      // Rotor Blade Top
      const rotorGeo = new THREE.BoxGeometry(0.15, 0.05, 8.0);
      const rotor = new THREE.Mesh(rotorGeo, matDark);
      rotor.position.set(0, 3.7, 0);
      this.mesh.add(rotor);
      this.topRotor = rotor;
    }

    this.mesh.position.copy(this.position);
  }

  update(delta) {
    if (this.topRotor) {
      this.topRotor.rotation.y += delta * 15;
    }

    if (this.driver) {
      // Driving physics
      this.position.x += Math.sin(this.rotationY) * this.speed * delta;
      this.position.z += Math.cos(this.rotationY) * this.speed * delta;
      this.mesh.position.copy(this.position);
      this.mesh.rotation.y = this.rotationY;
    }
  }
}
