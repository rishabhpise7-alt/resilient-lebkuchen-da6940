import * as THREE from 'three';

export class WarzoneMap {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.targetDummies = [];
    this.overheadHelis = [];
    this.particleSystems = [];

    this.buildMap();
  }

  buildMap() {
    this.createSkyAndLighting();
    this.createTerrainAndRiver();
    this.createDestroyedCity();
    this.createMilitaryBase();
    this.createUndergroundBunker();
    this.createForestAndHills();
    this.createShootingRange();
    this.createAtmosphereEffects();
  }

  createSkyAndLighting() {
    // Atmospheric Sky hemisphere & Fog
    this.scene.background = new THREE.Color(0x1a2330);
    this.scene.fog = new THREE.FogExp2(0x1a2330, 0.008);

    // Sun Directional Light (Dynamic Shadows)
    const sunLight = new THREE.DirectionalLight(0xfff0dd, 1.4);
    sunLight.position.set(100, 150, 80);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 300;
    const d = 120;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    this.scene.add(sunLight);

    // Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0x405570, 0.7);
    this.scene.add(ambientLight);
  }

  createTerrainAndRiver() {
    // Main Ground Terrain
    const groundGeo = new THREE.PlaneGeometry(500, 500);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x222a22, roughness: 0.9, metalness: 0.1 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Asphalt Main Road Network
    const roadGeo = new THREE.PlaneGeometry(16, 350);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.8 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.position.set(0, 0.02, 0);
    road.receiveShadow = true;
    this.scene.add(road);

    // River Bed & Water
    const riverGeo = new THREE.PlaneGeometry(40, 500);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x0f2d3a, roughness: 0.1, metalness: 0.8, transparent: true, opacity: 0.8 });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(-90, -0.2, 0);
    this.scene.add(river);

    // Steel Girder Bridge
    const bridgeGeo = new THREE.BoxGeometry(18, 1.2, 45);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x30363d, metalness: 0.7, roughness: 0.3 });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(-90, 0.6, 0);
    bridge.rotation.y = Math.PI / 2;
    bridge.castShadow = true;
    bridge.receiveShadow = true;
    this.scene.add(bridge);
  }

  createDestroyedCity() {
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x4a525d, roughness: 0.7 });
    const matRubble = new THREE.MeshStandardMaterial({ color: 0x2e343d, roughness: 0.9 });

    // Ruined Skyscrapers & Buildings
    const buildings = [
      { x: 40, z: 40, w: 22, h: 35, d: 20 },
      { x: 75, z: 25, w: 18, h: 48, d: 18 },
      { x: 45, z: 80, w: 25, h: 28, d: 22 },
      { x: 85, z: 75, w: 20, h: 40, d: 20 },
      { x: 30, z: -40, w: 24, h: 32, d: 22 }
    ];

    buildings.forEach(b => {
      const bGeo = new THREE.BoxGeometry(b.w, b.h, b.d);
      const building = new THREE.Mesh(bGeo, matConcrete);
      building.position.set(b.x, b.h / 2, b.z);
      building.castShadow = true;
      building.receiveShadow = true;
      this.scene.add(building);
      this.colliders.push(building);

      // Rubble piles around building base
      for (let r = 0; r < 5; r++) {
        const rGeo = new THREE.DodecahedronGeometry(1.2 + Math.random() * 1.5);
        const rubble = new THREE.Mesh(rGeo, matRubble);
        rubble.position.set(
          b.x + (Math.random() - 0.5) * b.w * 1.2,
          0.8,
          b.z + (Math.random() - 0.5) * b.d * 1.2
        );
        rubble.castShadow = true;
        this.scene.add(rubble);
      }
    });
  }

  createMilitaryBase() {
    const matSandbag = new THREE.MeshStandardMaterial({ color: 0x8c7853, roughness: 0.9 });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x1d2127, metalness: 0.8, roughness: 0.2 });

    // Base Outpost Perimeter Walls
    const baseCenter = new THREE.Vector3(-40, 0, 50);

    // Sandbag Bunkers
    for (let i = 0; i < 4; i++) {
      const bGeo = new THREE.BoxGeometry(6, 1.6, 1.2);
      const bunker = new THREE.Mesh(bGeo, matSandbag);
      const angle = (i / 4) * Math.PI * 2;
      bunker.position.set(baseCenter.x + Math.cos(angle) * 16, 0.8, baseCenter.z + Math.sin(angle) * 16);
      bunker.rotation.y = angle;
      bunker.castShadow = true;
      this.scene.add(bunker);
      this.colliders.push(bunker);
    }

    // Watchtower
    const towerGeo = new THREE.CylinderGeometry(1.2, 1.8, 12, 8);
    const tower = new THREE.Mesh(towerGeo, matMetal);
    tower.position.set(baseCenter.x - 20, 6, baseCenter.z - 20);
    tower.castShadow = true;
    this.scene.add(tower);
    this.colliders.push(tower);

    // Radar Dish Top
    const dishGeo = new THREE.SphereGeometry(2.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const dish = new THREE.Mesh(dishGeo, matMetal);
    dish.position.set(baseCenter.x - 20, 12.5, baseCenter.z - 20);
    dish.rotation.x = 0.5;
    this.scene.add(dish);
  }

  createUndergroundBunker() {
    // Entrance Shaft to Bunker
    const entranceGeo = new THREE.BoxGeometry(10, 6, 18);
    const matBunker = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.6 });
    const entrance = new THREE.Mesh(entranceGeo, matBunker);
    entrance.position.set(0, 0, -80);
    entrance.castShadow = true;
    this.scene.add(entrance);
    this.colliders.push(entrance);

    // Red Emergency Light inside shaft
    const redLight = new THREE.PointLight(0xff0022, 2, 15);
    redLight.position.set(0, 2, -80);
    this.scene.add(redLight);
  }

  createForestAndHills() {
    const matPine = new THREE.MeshStandardMaterial({ color: 0x19331e, roughness: 0.8 });
    const matTrunk = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9 });

    // Evergreen Pine Trees in Forest Zone
    for (let i = 0; i < 40; i++) {
      const x = -100 - Math.random() * 80;
      const z = -40 + (Math.random() - 0.5) * 180;

      const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 3, 8);
      const trunk = new THREE.Mesh(trunkGeo, matTrunk);
      trunk.position.set(x, 1.5, z);
      trunk.castShadow = true;
      this.scene.add(trunk);

      const foliageGeo = new THREE.ConeGeometry(3.5, 9, 8);
      const foliage = new THREE.Mesh(foliageGeo, matPine);
      foliage.position.set(x, 6, z);
      foliage.castShadow = true;
      this.scene.add(foliage);
    }
  }

  createShootingRange() {
    const rangePos = new THREE.Vector3(50, 0, -90);

    // Shooting Range Backstop Wall
    const wallGeo = new THREE.BoxGeometry(30, 8, 2);
    const matWall = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.7 });
    const wall = new THREE.Mesh(wallGeo, matWall);
    wall.position.set(rangePos.x, 4, rangePos.y - 40);
    this.scene.add(wall);

    // Distance Targets (25m, 50m, 100m)
    [15, 30, 45].forEach((dist, idx) => {
      const dummyGeo = new THREE.BoxGeometry(0.8, 1.6, 0.1);
      const matDummy = new THREE.MeshStandardMaterial({ color: 0xff9d00, roughness: 0.4 });
      const dummy = new THREE.Mesh(dummyGeo, matDummy);
      dummy.position.set(rangePos.x - 5 + idx * 5, 0.8, rangePos.y - dist);
      dummy.castShadow = true;
      this.scene.add(dummy);
      this.targetDummies.push(dummy);
    });
  }

  createAtmosphereEffects() {
    // Overhead Helicopter Flying Mesh
    const heliGroup = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(2, 2.2, 8);
    const matHeli = new THREE.MeshStandardMaterial({ color: 0x12161c, metalness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, matHeli);
    heliGroup.add(body);

    const rotorGeo = new THREE.BoxGeometry(0.2, 0.05, 10);
    const rotor = new THREE.Mesh(rotorGeo, matHeli);
    rotor.position.y = 1.4;
    heliGroup.add(rotor);

    heliGroup.position.set(-60, 65, -30);
    this.scene.add(heliGroup);
    this.overheadHelis.push({ group: heliGroup, rotor });
  }

  update(delta) {
    // Animate Overhead Helicopters
    this.overheadHelis.forEach(h => {
      h.rotor.rotation.y += delta * 20;
      h.group.position.x += delta * 8;
      if (h.group.position.x > 250) h.group.position.x = -250;
    });
  }
}
