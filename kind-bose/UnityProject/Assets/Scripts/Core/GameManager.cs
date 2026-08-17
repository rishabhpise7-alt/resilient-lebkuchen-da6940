using System.Collections;
using UnityEngine;

namespace RPStudios.RPFrontline
{
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        [Header("Game Mode Settings")]
        public enum GameMode { Campaign, BattleSkirmish, TrainingRange }
        public GameMode currentMode = GameMode.Campaign;

        [Header("Score & Objectives")]
        public int blueTeamKills = 0;
        public int redTeamKills = 0;
        public int targetKills = 25;
        public int currentMissionId = 1;

        private void Awake()
        {
            if (Instance == null)
            {
                Instance = this;
                DontDestroyOnLoad(gameObject);
            }
            else
            {
                Destroy(gameObject);
            }
        }

        private void Start()
        {
            Application.targetFrameRate = 60;
            Debug.Log("RP FRONTLINE: BLACK STORM — Initialized by RP STUDIOS in Unity");
        }

        public void RegisterKill(int faction)
        {
            if (faction == 0) blueTeamKills++; // Allied
            else redTeamKills++;              // Hostile

            if (UIManager.Instance != null)
            {
                UIManager.Instance.UpdateScores(blueTeamKills, redTeamKills);
            }

            CheckWinCondition();
        }

        private void CheckWinCondition()
        {
            if (blueTeamKills >= targetKills)
            {
                if (UIManager.Instance != null) UIManager.Instance.ShowVictoryScreen(true);
            }
            else if (redTeamKills >= targetKills)
            {
                if (UIManager.Instance != null) UIManager.Instance.ShowVictoryScreen(false);
            }
        }
    }
}
