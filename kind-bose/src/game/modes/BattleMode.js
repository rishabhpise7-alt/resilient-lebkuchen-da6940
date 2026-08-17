export class BattleMode {
  constructor(aiManager, uiManager) {
    this.aiMgr = aiManager;
    this.ui = uiManager;
    this.isActive = false;
    this.targetKills = 25;
    this.gameType = 'tdm';
    this.botCount = 10;
  }

  startBattle(gameType = 'tdm', botCount = 10) {
    this.gameType = gameType;
    this.botCount = botCount;
    this.isActive = true;

    this.aiMgr.spawnSquad(botCount, 'battle');
    if (this.ui) {
      this.ui.setObjectiveText(`BATTLE MODE (${gameType.toUpperCase()}): REACH ${this.targetKills} TEAM KILLS`);
      this.ui.updateScores(0, 0);
    }
  }

  update() {
    if (!this.isActive) return;

    if (this.ui) {
      this.ui.updateScores(this.aiMgr.blueKills, this.aiMgr.redKills);
    }

    if (this.aiMgr.blueKills >= this.targetKills) {
      this.isActive = false;
      if (this.ui) this.ui.showVictoryScreen(this.aiMgr.blueKills, true);
    } else if (this.aiMgr.redKills >= this.targetKills) {
      this.isActive = false;
      if (this.ui) this.ui.showVictoryScreen(this.aiMgr.blueKills, false);
    }
  }
}
