export class CampaignManager {
  constructor(aiManager, uiManager) {
    this.aiMgr = aiManager;
    this.ui = uiManager;
    this.currentMissionIndex = 1;
    this.isMissionActive = false;
    this.objectiveKillsNeeded = 8;
    this.killsCount = 0;

    this.missions = {
      1: { name: 'OPERATION BLACK STORM', targetKills: 8, desc: 'Clear enemy guard posts in city ruins' },
      2: { name: 'BROKEN CONVOY', targetKills: 12, desc: 'Defend stranded transport convoy' },
      3: { name: 'NIGHT RAID', targetKills: 10, desc: 'Breach underground bunker & clear hostiles' },
      4: { name: 'DESERT STRIKE', targetKills: 15, desc: 'Assault enemy outposts with APC support' },
      5: { name: 'URBAN SIEGE', targetKills: 14, desc: 'Recapture skyscraper command tower' },
      6: { name: 'FINAL EXTRACTION', targetKills: 20, desc: 'Hold rooftop helipad until air extraction' }
    };
  }

  startMission(missionId = 1) {
    this.currentMissionIndex = missionId;
    const mission = this.missions[missionId] || this.missions[1];
    this.objectiveKillsNeeded = mission.targetKills;
    this.killsCount = 0;
    this.isMissionActive = true;

    this.aiMgr.spawnSquad(mission.targetKills, 'campaign');
    if (this.ui) {
      this.ui.setObjectiveText(`${mission.name}: CLEAR HOSTILES (${this.killsCount}/${this.objectiveKillsNeeded})`);
    }
  }

  onEnemyKilled() {
    if (!this.isMissionActive) return;
    this.killsCount++;
    const mission = this.missions[this.currentMissionIndex];

    if (this.ui) {
      this.ui.setObjectiveText(`${mission.name}: CLEAR HOSTILES (${this.killsCount}/${this.objectiveKillsNeeded})`);
    }

    if (this.killsCount >= this.objectiveKillsNeeded) {
      this.isMissionActive = false;
      setTimeout(() => {
        if (this.ui) this.ui.showVictoryScreen(this.killsCount, true);
      }, 1000);
    }
  }
}
