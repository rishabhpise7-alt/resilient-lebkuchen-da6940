using UnityEngine;
using UnityEngine.UI;
using TMPro;

namespace RPStudios.RPFrontline
{
    public class UIManager : MonoBehaviour
    {
        public static UIManager Instance { get; private set; }

        [Header("UI Panels")]
        public GameObject introPanel;
        public GameObject mainMenuPanel;
        public GameObject hudPanel;
        public GameObject summaryPanel;

        [Header("HUD Elements")]
        public Image healthBarFill;
        public Image armorBarFill;
        public TextMeshProUGUI ammoClipText;
        public TextMeshProUGUI ammoReserveText;
        public TextMeshProUGUI blueScoreText;
        public TextMeshProUGUI redScoreText;
        public GameObject hitMarkerObject;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Start()
        {
            ShowScreen("mainmenu");
        }

        public void ShowScreen(string screenName)
        {
            if (introPanel) introPanel.SetActive(screenName == "intro");
            if (mainMenuPanel) mainMenuPanel.SetActive(screenName == "mainmenu");
            if (hudPanel) hudPanel.SetActive(screenName == "hud");
            if (summaryPanel) summaryPanel.SetActive(screenName == "summary");
        }

        public void UpdateScores(int blue, int red)
        {
            if (blueScoreText) blueScoreText.text = blue.ToString();
            if (redScoreText) redScoreText.text = red.ToString();
        }

        public void ShowHitmarker(bool isHeadshot)
        {
            if (hitMarkerObject != null)
            {
                hitMarkerObject.SetActive(true);
                Invoke(nameof(HideHitmarker), 0.15f);
            }
        }

        private void HideHitmarker()
        {
            if (hitMarkerObject != null) hitMarkerObject.SetActive(false);
        }

        public void ShowVictoryScreen(bool isVictory)
        {
            ShowScreen("summary");
        }
    }
}
