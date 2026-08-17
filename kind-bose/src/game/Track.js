import * as THREE from 'three';

export class Track {
  constructor(scene) {
    this.scene = scene;
    this.checkpoints = [];
    this.colliders = []; // Boundary walls and building bounding shapes
    this.streetLights = [];

    // Track Ribbon Path (Closed Circuit Loop)
    const points = [
      new THREE.Vector3(0, 0, -50),
      new THREE.Vector3(90, 0, -50),
      new THREE.Vector3(160, 0, 10),
      new THREE.Vector3(150, 0, 120),
      new THREE.Vector3(50, 0, 170),
      new THREE.Vector3(-50, 0, 170),
      new THREE.Vector3(-150, 0, 110),
      new THREE.Vector3(-150, 0, -20),
      new THREE.Vector3(-80, 0, -80)
    ];

    this.curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
    this.trackWidth = 14;

    this.buildTrackEnvironment();
  }

  buildTrackEnvironment() {
    // 1. Ground Grass Plane
    const groundGeo = new THREE.PlaneGeometry(600, 600);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x121c14, roughness: 0.95 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Asphalt Track Road Ribbon
    const numSegments = 240;
    const sampledPoints = this.curve.getSpacedPoints(numSegments);
    
    // Generate Road Geometry
    const roadGeo = new THREE.BufferGeometry();
    const vertices = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= numSegments; i++) {
      const p = sampledPoints[i % numSegments];
      const tangent = this.curve.getTangentAt((i % numSegments) / numSegments);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Left and right road boundary points
      const leftPt = p.clone().add(normal.clone().multiplyScalar(this.trackWidth / 2));
      const rightPt = p.clone().add(normal.clone().multiplyScalar(-this.trackWidth / 2));

      vertices.push(leftPt.x, 0.02, leftPt.z);
      vertices.push(rightPt.x, 0.02, rightPt.z);

      uvs.push(0, i / 5);
      uvs.push(1, i / 5);

      if (i < numSegments) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2);
        indices.push(base + 1, base + 3, base + 2);
      }
    }

    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    roadGeo.setIndex(indices);
    roadGeo.computeVertexNormals();

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x222226,
      roughness: 0.8,
      metalness: 0.1
    });

    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    this.scene.add(roadMesh);

    // 3. Center Yellow Dashed Line & Outer Barriers
    this.buildRoadMarkingsAndBarriers(sampledPoints, numSegments);

    // 4. Start / Finish Line Banner Archway
    this.buildStartFinishLine();

    // 5. Checkpoints
    this.buildCheckpoints();

    // 6. City Buildings & Streetlights
    this.buildCityScenery(sampledPoints, numSegments);
  }

  buildRoadMarkingsAndBarriers(sampledPoints, numSegments) {
    const curbMat1 = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
    const curbMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x3a3d45, roughness: 0.6 });

    for (let i = 0; i < numSegments; i += 2) {
      const p = sampledPoints[i];
      const tangent = this.curve.getTangentAt(i / numSegments);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Yellow Center Dash
      if (i % 4 === 0) {
        const dashGeo = new THREE.BoxGeometry(0.3, 0.04, 2.5);
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.position.set(p.x, 0.04, p.z);
        dash.rotation.y = Math.atan2(-tangent.z, tangent.x) + Math.PI / 2;
        this.scene.add(dash);
      }

      // Concrete Wall Colliders along outer boundaries
      const leftWallPos = p.clone().add(normal.clone().multiplyScalar(this.trackWidth / 2 + 0.8));
      const rightWallPos = p.clone().add(normal.clone().multiplyScalar(-this.trackWidth / 2 - 0.8));

      const wallGeo = new THREE.BoxGeometry(0.6, 1.2, 3.2);
      const leftWall = new THREE.Mesh(wallGeo, barrierMat);
      leftWall.position.set(leftWallPos.x, 0.6, leftWallPos.z);
      leftWall.rotation.y = Math.atan2(-tangent.z, tangent.x) + Math.PI / 2;
      this.scene.add(leftWall);

      const rightWall = new THREE.Mesh(wallGeo, barrierMat);
      rightWall.position.set(rightWallPos.x, 0.6, rightWallPos.z);
      rightWall.rotation.y = leftWall.rotation.y;
      this.scene.add(rightWall);

      // Save collider boxes
      this.colliders.push({ position: leftWallPos, radius: 1.4 });
      this.colliders.push({ position: rightWallPos, radius: 1.4 });

      // Alternating Red & White Curbs
      const curbMat = (i % 4 === 0) ? curbMat1 : curbMat2;
      const curbGeo = new THREE.BoxGeometry(0.8, 0.1, 2.8);
      
      const curbL = new THREE.Mesh(curbGeo, curbMat);
      curbL.position.set(p.x + normal.x * (this.trackWidth / 2 + 0.3), 0.05, p.z + normal.z * (this.trackWidth / 2 + 0.3));
      curbL.rotation.y = leftWall.rotation.y;
      this.scene.add(curbL);

      const curbR = new THREE.Mesh(curbGeo, curbMat);
      curbR.position.set(p.x - normal.x * (this.trackWidth / 2 + 0.3), 0.05, p.z - normal.z * (this.trackWidth / 2 + 0.3));
      curbR.rotation.y = leftWall.rotation.y;
      this.scene.add(curbR);
    }
  }

  buildStartFinishLine() {
    const startPoint = this.curve.getPointAt(0.0);
    const tangent = this.curve.getTangentAt(0.0);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    // Start / Finish Line Strip on Asphalt
    const stripGeo = new THREE.PlaneGeometry(this.trackWidth, 2.5);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = Math.atan2(normal.z, normal.x);
    strip.position.set(startPoint.x, 0.03, startPoint.z);
    this.scene.add(strip);

    // Archway Pillars & Banner
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1a22, metalness: 0.8, roughness: 0.3 });
    const bannerMat = new THREE.MeshBasicMaterial({ color: 0xff1e38 });

    const pillarGeo = new THREE.CylinderGeometry(0.4, 0.4, 6, 16);
    const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
    leftPillar.position.set(startPoint.x + normal.x * (this.trackWidth / 2 + 1), 3, startPoint.z + normal.z * (this.trackWidth / 2 + 1));
    this.scene.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
    rightPillar.position.set(startPoint.x - normal.x * (this.trackWidth / 2 + 1), 3, startPoint.z - normal.z * (this.trackWidth / 2 + 1));
    this.scene.add(rightPillar);

    const topBannerGeo = new THREE.BoxGeometry(this.trackWidth + 3, 1.2, 0.5);
    const topBanner = new THREE.Mesh(topBannerGeo, bannerMat);
    topBanner.position.set(startPoint.x, 5.5, startPoint.z);
    topBanner.rotation.y = Math.atan2(-tangent.z, tangent.x) + Math.PI / 2;
    this.scene.add(topBanner);
  }

  buildCheckpoints() {
    // 5 Checkpoints spaced evenly around the closed loop
    const tValues = [0.0, 0.2, 0.4, 0.6, 0.8];
    const gateMat = new THREE.MeshBasicMaterial({ color: 0x00e676, transparent: true, opacity: 0.35, side: THREE.DoubleSide });

    tValues.forEach((t, index) => {
      const p = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Checkpoint Beam Gate Mesh
      const gateGeo = new THREE.PlaneGeometry(this.trackWidth + 2, 5);
      const gateMesh = new THREE.Mesh(gateGeo, gateMat);
      gateMesh.position.set(p.x, 2.5, p.z);
      gateMesh.rotation.y = Math.atan2(-tangent.z, tangent.x) + Math.PI / 2;
      this.scene.add(gateMesh);

      this.checkpoints.push({
        id: index,
        position: p.clone(),
        tangent: tangent.clone(),
        radius: this.trackWidth / 2 + 2,
        tValue: t
      });
    });
  }

  buildCityScenery(sampledPoints, numSegments) {
    const buildingMat1 = new THREE.MeshStandardMaterial({ color: 0x1e222d, roughness: 0.4, metalness: 0.6 });
    const buildingMat2 = new THREE.MeshStandardMaterial({ color: 0x2a1e28, roughness: 0.5, metalness: 0.5 });
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x1b432a, roughness: 0.9 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 });

    // Place Buildings and Trees along the track surroundings
    for (let i = 0; i < numSegments; i += 12) {
      const p = sampledPoints[i];
      const tangent = this.curve.getTangentAt(i / numSegments);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Buildings
      const offsetDist = 28 + (i % 5) * 8;
      const bPosL = p.clone().add(normal.clone().multiplyScalar(offsetDist));
      const bPosR = p.clone().add(normal.clone().multiplyScalar(-offsetDist));

      const bHeight = 25 + (i % 7) * 8;
      const bGeo = new THREE.BoxGeometry(16, bHeight, 16);
      
      const bL = new THREE.Mesh(bGeo, (i % 2 === 0) ? buildingMat1 : buildingMat2);
      bL.position.set(bPosL.x, bHeight / 2, bPosL.z);
      bL.castShadow = true;
      this.scene.add(bL);

      const bR = new THREE.Mesh(bGeo, (i % 2 === 0) ? buildingMat2 : buildingMat1);
      bR.position.set(bPosR.x, bHeight / 2, bPosR.z);
      bR.castShadow = true;
      this.scene.add(bR);

      // Trees near road margins
      if (i % 6 === 0) {
        const treePos = p.clone().add(normal.clone().multiplyScalar(this.trackWidth / 2 + 5));
        const trunkGeo = new THREE.CylinderGeometry(0.3, 0.4, 3);
        const foliageGeo = new THREE.ConeGeometry(2.5, 6, 8);

        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.5;
        const foliage = new THREE.Mesh(foliageGeo, treeMat);
        foliage.position.y = 5;

        treeGroup.add(trunk);
        treeGroup.add(foliage);
        treeGroup.position.set(treePos.x, 0, treePos.z);
        this.scene.add(treeGroup);
      }

      // Streetlights along side
      if (i % 8 === 0) {
        const lightPos = p.clone().add(normal.clone().multiplyScalar(this.trackWidth / 2 + 1.8));
        const poleGeo = new THREE.CylinderGeometry(0.12, 0.15, 6);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x555566, metalness: 0.8 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(lightPos.x, 3, lightPos.z);
        this.scene.add(pole);

        // Glowing Lamp Bulb
        const lampGeo = new THREE.SphereGeometry(0.35, 12, 12);
        const lampMat = new THREE.MeshBasicMaterial({ color: 0xffe0b2 });
        const lamp = new THREE.Mesh(lampGeo, lampMat);
        lamp.position.set(lightPos.x, 6, lightPos.z);
        this.scene.add(lamp);

        // Point Light for Medium graphics
        const pointLight = new THREE.PointLight(0xffb703, 0.8, 18);
        pointLight.position.set(lightPos.x, 5.8, lightPos.z);
        pointLight.visible = false; // Enabled dynamically on MEDIUM quality
        this.scene.add(pointLight);

        this.streetLights.push(pointLight);
      }
    }
  }

  setGraphicsQuality(isMediumQuality) {
    this.streetLights.forEach(light => {
      light.visible = isMediumQuality;
    });
  }

  getStartPosition() {
    const p = this.curve.getPointAt(0.0);
    const tangent = this.curve.getTangentAt(0.0);
    const heading = Math.atan2(-tangent.x, -tangent.z);
    return { position: p, heading: heading };
  }
}
