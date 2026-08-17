import * as THREE from 'three';
import { EnemyAI } from './EnemyAI.js';

export class AIManager {
  constructor(scene, soundSynthesizer) {
    this.scene = scene;
    this.sound = soundSynthesizer;
    this.aiUnits = [];
    this.blueKills = 0;
    this.redKills = 0;
  }

  spawnSquad(count = 10, mode = 'battle') {
    this.clearAll();

    for (let i = 0; i < count; i++) {
      const faction = i % 2 === 0 ? 1 : 0; // Alternating Enemy (1) vs Allied (0)
      const radius = 30 + Math.random() * 50;
      const angle = (i / count) * Math.PI * 2;

      const spawnPos = new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );

      const ai = new EnemyAI(i, faction, spawnPos);
      this.aiUnits.push(ai);
      this.scene.add(ai.mesh);
    }
  }

  clearAll() {
    this.aiUnits.forEach(unit => {
      if (unit.mesh) this.scene.remove(unit.mesh);
    });
    this.aiUnits = [];
  }

  update(delta, playerPos, playerController) {
    let attackResult = null;

    this.aiUnits.forEach(unit => {
      if (!unit.isDead) {
        const res = unit.update(delta, playerPos, this.sound);
        if (res && res.hitPlayer && playerController) {
          playerController.takeDamage(res.damage);
          attackResult = res;
        }
      }
    });

    return attackResult;
  }

  checkRaycastHits(raycaster) {
    const activeMeshes = this.aiUnits
      .filter(u => !u.isDead)
      .map(u => u.mesh);

    const intersects = raycaster.intersectObjects(activeMeshes, true);
    if (intersects.length > 0) {
      const hitObj = intersects[0].object;

      // Find parent AI unit
      const hitUnit = this.aiUnits.find(u => {
        let parent = hitObj;
        while (parent) {
          if (parent === u.mesh) return true;
          parent = parent.parent;
        }
        return false;
      });

      if (hitUnit) {
        const isHeadshot = (hitObj === hitUnit.headMesh);
        const killed = hitUnit.takeDamage(isHeadshot ? 100 : 35);
        if (killed) {
          if (hitUnit.faction === 1) this.blueKills++;
          else this.redKills++;
        }
        return { hitUnit, isHeadshot, killed };
      }
    }
    return null;
  }
}
