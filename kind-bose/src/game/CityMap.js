import * as THREE from 'three';

export class CityMap {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.streetLights = [];
    this.trafficNodes = [];
    this.checkpoints = [];

    // Map Dimensions (500m x 500m Open City Grid)
    this.mapWidth = 500;
    this.mapLength = 500;

    this.buildOpenCity();
  }

  buildOpenCity() {
    // 1. Terrain Ground Base
    const groundGeo = new THREE.PlaneGeometry(800, 800);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x0c0d12, roughness: 0.9 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Multi-lane Asphalt Road Grid System
    this.buildRoadNetwork();

    // 3. Buildings, Skyscrapers & Industrial District
    this.buildCityBlocks();

    // 4. Highway Overpass & Tunnel Section
    this.buildOverpassAndTunnel();

    // 5. Streetlights, Trees & Props
    this.buildStreetInfrastructure();

    // 6. Race Checkpoints Loop (10 Checkpoint Gates around the City Loop)
    this.buildRaceCheckpoints();
  }

  buildRoadNetwork() {
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.7, metalness: 0.1 });
    const markMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 }); // Yellow center line
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff }); // White lanes

    // Main Avenues & Cross Streets (Road Width = 18m)
    const roadWidth = 18;
    const roads = [
      // Central Highway (Z Axis)
      { x: 0, z: 0, w: roadWidth, h: 460, rot: 0 },
      // East Avenue (Z Axis)
      { x: 140, z: 0, w: roadWidth, h: 460, rot: 0 },
      // West Avenue (Z Axis)
      { x: -140, z: 0, w: roadWidth, h: 460, rot: 0 },
      // North Cross Street (X Axis)
      { x: 0, z: -150, w: 460, h: roadWidth, rot: 0 },
      // South Cross Street (X Axis)
      { x: 0, z: 150, w: 460, h: roadWidth, rot: 0 },
      // Mid Cross Street (X Axis)
      { x: 0, z: 0, w: 460, h: roadWidth, rot: 0 }
    ];

    roads.forEach(r => {
      const roadGeo = new THREE.PlaneGeometry(r.w, r.h);
      const roadMesh = new THREE.Mesh(roadGeo, roadMat);
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.position.set(r.x, 0.02, r.z);
      roadMesh.receiveShadow = true;
      this.scene.add(roadMesh);

      // Yellow Center Line
      const isZAxis = r.w < r.h;
      const stripeCount = Math.floor(r.h / 12);
      for (let i = -stripeCount / 2; i < stripeCount / 2; i++) {
        const dashGeo = new THREE.PlaneGeometry(isZAxis ? 0.35 : 2.5, isZAxis ? 2.5 : 0.35);
        const dash = new THREE.Mesh(dashGeo, markMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(
          r.x + (isZAxis ? 0 : i * 12),
          0.03,
          r.z + (isZAxis ? i * 12 : 0)
        );
        this.scene.add(dash);
      }
    });

    // Generate Traffic Lane Nodes along main avenues
    this.trafficNodes = [
      // Central Avenue Lane 1 (Southbound)
      { start: new THREE.Vector3(-4, 0, -200), end: new THREE.Vector3(-4, 0, 200) },
      // Central Avenue Lane 2 (Northbound)
      { start: new THREE.Vector3(4, 0, 200), end: new THREE.Vector3(4, 0, -200) },
      // East Avenue Lane 1 (Southbound)
      { start: new THREE.Vector3(136, 0, -200), end: new THREE.Vector3(136, 0, 200) },
      // West Avenue Lane 2 (Northbound)
      { start: new THREE.Vector3(-136, 0, 200), end: new THREE.Vector3(-136, 0, -200) }
    ];
  }

  buildCityBlocks() {
    const buildingColors = [0x1a1e29, 0x271f2d, 0x192825, 0x2c261e, 0x1d2024];

    // City Block Regions (4 Quadrants)
    const blocks = [
      { cx: -70, cz: -75, w: 100, d: 110 },
      { cx: 70, cz: -75, w: 100, d: 110 },
      { cx: -70, cz: 75, w: 100, d: 110 },
      { cx: 70, cz: 75, w: 100, d: 110 },
      { cx: -190, cz: 0, w: 60, d: 260 },
      { cx: 190, cz: 0, w: 60, d: 260 }
    ];

    blocks.forEach((b, blockIdx) => {
      // Create cluster of buildings per block
      const subGridX = 2;
      const subGridZ = 2;
      const cellW = b.w / subGridX;
      const cellD = b.d / subGridZ;

      for (let ix = 0; ix < subGridX; ix++) {
        for (let iz = 0; iz < subGridZ; iz++) {
          const bx = b.cx - b.w / 2 + cellW * (ix + 0.5);
          const bz = b.cz - b.d / 2 + cellD * (iz + 0.5);

          const h = 25 + Math.random() * 55;
          const bw = cellW - 6;
          const bd = cellD - 6;

          const color = buildingColors[(blockIdx + ix + iz) % buildingColors.length];
          const bMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.4, metalness: 0.6 });
          const bGeo = new THREE.BoxGeometry(bw, h, bd);
          const building = new THREE.Mesh(bGeo, bMat);
          building.position.set(bx, h / 2, bz);
          building.castShadow = true;
          building.receiveShadow = true;
          this.scene.add(building);

          // Add glowing window accents
          const winGeo = new THREE.PlaneGeometry(bw * 0.8, h * 0.7);
          const winMat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.15 });
          const winFront = new THREE.Mesh(winGeo, winMat);
          winFront.position.set(bx, h / 2, bz + bd / 2 + 0.05);
          this.scene.add(winFront);

          // Collider bounds
          this.colliders.push({ position: new THREE.Vector3(bx, 0, bz), radius: Math.max(bw, bd) / 2 + 1.2 });
        }
      }
    });
  }

  buildOverpassAndTunnel() {
    // Overpass Bridge across East Avenue (z = 0, y = 8m)
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x33353d, roughness: 0.5, metalness: 0.5 });
    const bridgeGeo = new THREE.BoxGeometry(18, 1.2, 80);
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(140, 8, 0);
    bridge.castShadow = true;
    this.scene.add(bridge);

    // Support Pillars
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x22242b });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 8), pillarMat);
    p1.position.set(132, 4, -30);
    const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 8), pillarMat);
    p2.position.set(148, 4, 30);
    this.scene.add(p1);
    this.scene.add(p2);

    // Tunnel Structure on West Avenue (z = -150 to -70)
    const tunnelMat = new THREE.MeshStandardMaterial({ color: 0x18191f, side: THREE.DoubleSide });
    const tunnelGeo = new THREE.CylinderGeometry(14, 14, 80, 16, 1, true, 0, Math.PI);
    const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
    tunnel.rotation.x = Math.PI / 2;
    tunnel.rotation.z = Math.PI;
    tunnel.position.set(-140, 0, -110);
    this.scene.add(tunnel);

    // Tunnel Amber Lights inside
    for (let tz = -140; tz <= -80; tz += 20) {
      const lightGeo = new THREE.SphereGeometry(0.4, 8, 8);
      const lightMat = new THREE.MeshBasicMaterial({ color: 0xff6d00 });
      const lightMesh = new THREE.Mesh(lightGeo, lightMat);
      lightMesh.position.set(-140, 7.5, tz);
      this.scene.add(lightMesh);
    }
  }

  buildStreetInfrastructure() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x444652, metalness: 0.8 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xffecb3 });
    const treeFoliageMat = new THREE.MeshStandardMaterial({ color: 0x143820, roughness: 0.9 });
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x3d2716, roughness: 0.9 });

    // Place Streetlights and Trees along sidewalks
    for (let z = -200; z <= 200; z += 40) {
      // East Avenue Streetlights
      const lightPosL = new THREE.Vector3(129, 0, z);
      const lightPosR = new THREE.Vector3(151, 0, z);

      [lightPosL, lightPosR].forEach(pos => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7), poleMat);
        pole.position.set(pos.x, 3.5, pos.z);
        this.scene.add(pole);

        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), lampMat);
        lamp.position.set(pos.x, 7, pos.z);
        this.scene.add(lamp);

        const pLight = new THREE.PointLight(0xffecb3, 0.7, 22);
        pLight.position.set(pos.x, 6.8, pos.z);
        pLight.visible = false; // Enabled in MEDIUM/HIGH graphics
        this.scene.add(pLight);
        this.streetLights.push(pLight);
      });

      // Roadside Trees
      if (z % 80 === 0) {
        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 3.5), treeTrunkMat);
        trunk.position.y = 1.75;
        const foliage = new THREE.Mesh(new THREE.ConeGeometry(2.8, 6.5, 8), treeFoliageMat);
        foliage.position.y = 5.5;
        treeGroup.add(trunk);
        treeGroup.add(foliage);
        treeGroup.position.set(-151, 0, z);
        this.scene.add(treeGroup);
      }
    }
  }

  buildRaceCheckpoints() {
    // 10 Checkpoints forming a grand city race circuit loop
    const cpCoords = [
      new THREE.Vector3(0, 0, -140),
      new THREE.Vector3(140, 0, -140),
      new THREE.Vector3(140, 0, -50),
      new THREE.Vector3(140, 0, 50),
      new THREE.Vector3(140, 0, 140),
      new THREE.Vector3(0, 0, 140),
      new THREE.Vector3(-140, 0, 140),
      new THREE.Vector3(-140, 0, 50),
      new THREE.Vector3(-140, 0, -50),
      new THREE.Vector3(-140, 0, -140)
    ];

    const gateMat = new THREE.MeshBasicMaterial({ color: 0xff1e38, transparent: true, opacity: 0.35, side: THREE.DoubleSide });

    cpCoords.forEach((pos, idx) => {
      const gateGeo = new THREE.PlaneGeometry(18, 5);
      const gateMesh = new THREE.Mesh(gateGeo, gateMat);
      gateMesh.position.set(pos.x, 2.5, pos.z);

      // Align gate normal facing next checkpoint
      const nextPos = cpCoords[(idx + 1) % cpCoords.length];
      const dir = nextPos.clone().sub(pos).normalize();
      gateMesh.rotation.y = Math.atan2(dir.x, dir.z);

      this.scene.add(gateMesh);

      this.checkpoints.push({
        id: idx,
        position: pos.clone(),
        radius: 12.0
      });
    });
  }

  setGraphicsQuality(mode) {
    const enableLights = (mode === 'MEDIUM' || mode === 'HIGH');
    this.streetLights.forEach(light => {
      light.visible = enableLights;
    });
  }

  getPlayerSpawn() {
    return { position: new THREE.Vector3(0, 0, -180), heading: 0 };
  }
}
