import * as THREE from 'three';

export class TrafficManager {
  constructor(scene, trafficNodes) {
    this.scene = scene;
    this.nodes = trafficNodes || [];
    this.vehicles = [];
    this.numVehicles = 8; // Number of traffic cars active

    this.spawnTrafficVehicles();
  }

  spawnTrafficVehicles() {
    const trafficColors = [0x445566, 0x888888, 0x113355, 0x553311, 0x224422];
    const vehicleGeo = new THREE.BoxGeometry(1.9, 1.4, 4.0);

    for (let i = 0; i < this.numVehicles; i++) {
      const node = this.nodes[i % this.nodes.length];
      if (!node) continue;

      const color = trafficColors[i % trafficColors.length];
      const mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.5, metalness: 0.3 });
      const mesh = new THREE.Mesh(vehicleGeo, mat);
      mesh.castShadow = true;

      // Roof Box
      const roofGeo = new THREE.BoxGeometry(1.6, 0.7, 2.0);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x111115, roughness: 0.2 });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(0, 0.9, -0.2);
      mesh.add(roof);

      // Interpolate initial position along route
      const alpha = (i / this.numVehicles);
      const startPos = node.start.clone().lerp(node.end, alpha);
      mesh.position.copy(startPos);

      // Facing Direction
      const dir = node.end.clone().sub(node.start).normalize();
      mesh.rotation.y = Math.atan2(dir.x, dir.z);

      this.scene.add(mesh);

      this.vehicles.push({
        mesh: mesh,
        startPos: node.start.clone(),
        endPos: node.end.clone(),
        dir: dir,
        speed: 12 + Math.random() * 6, // ~45-65 km/h
        radius: 2.2
      });
    }
  }

  update(dt, playerCar, soundManager) {
    this.vehicles.forEach(v => {
      // Move vehicle along its trajectory
      v.mesh.position.addScaledVector(v.dir, v.speed * dt);

      // Loop back when reaching end node
      const distToEnd = v.mesh.position.distanceTo(v.endPos);
      if (distToEnd < 5.0) {
        v.mesh.position.copy(v.startPos);
      }

      // Check Collision with Player Car
      if (playerCar) {
        const dx = playerCar.position.x - v.mesh.position.x;
        const dz = playerCar.position.z - v.mesh.position.z;
        const distSq = dx * dx + dz * dz;
        const minDist = v.radius + 1.2;

        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / (dist || 1);
          const nz = dz / (dist || 1);

          // Push player car away
          const overlap = minDist - dist;
          playerCar.position.x += nx * overlap;
          playerCar.position.z += nz * overlap;

          // Impact recoil & audio
          if (Math.abs(playerCar.speed) > 3) {
            playerCar.speed = -playerCar.speed * 0.4;
            if (soundManager) soundManager.playImpact(1.0);
          }
        }
      }
    });
  }
}
