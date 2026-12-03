using UnityEngine;
using UnityEngine.UI;
using BlockClassic.Core;

namespace BlockClassic.UI.Screens
{
    public class SplashScreenUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Splash; } }
        private float _timer;

        public override void OnShow()
        {
            base.OnShow();
            _timer = 0f;
        }

        private void Update()
        {
            _timer += Time.unscaledDeltaTime;
            if (_timer >= 1.8f && GameManager.Instance != null)
            {
                GameManager.Instance.NavigateTo(ScreenId.MainMenu);
            }
        }
    }

    public class MainMenuUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.MainMenu; } }
        public Text WeatherBadgeText;
        public Text CoinBalanceText;

        public void OnClickPlay() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.ModeSelection); }
        public void OnClickAchievements() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.Achievements); }
        public void OnClickThemes() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.ThemeSelection); }
        public void OnClickSettings() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.Settings); }
        public void OnClickPremium() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.Premium); }
    }

    public class ModeSelectionUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.ModeSelection; } }
        private ClassicDifficulty _selectedDifficulty = ClassicDifficulty.Normal;

        public void SelectDifficulty(int diffIndex) { _selectedDifficulty = (ClassicDifficulty)diffIndex; }
        public void LaunchClassic() { if (GameManager.Instance != null) GameManager.Instance.StartGame(GameMode.Classic, _selectedDifficulty); }
        public void LaunchNormal() { if (GameManager.Instance != null) GameManager.Instance.StartGame(GameMode.Normal, ClassicDifficulty.Normal); }
        public void LaunchHard() { if (GameManager.Instance != null) GameManager.Instance.StartGame(GameMode.Hard, ClassicDifficulty.Hard); }
        public void BackToMenu() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class GameplayHUD : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Gameplay; } }
        public Text ScoreText;
        public Text UnitsText;
        public Text ComboText;

        private void OnEnable() { GameEvents.OnScoreUpdated += HandleScore; }
        private void OnDisable() { GameEvents.OnScoreUpdated -= HandleScore; }

        private void HandleScore(GameMode mode, int score, int units, int combo)
        {
            if (ScoreText != null) ScoreText.text = score.ToString("N0");
            if (UnitsText != null) UnitsText.text = units.ToString();
            if (ComboText != null) ComboText.text = combo > 1 ? string.Format("COMBO x{0}", combo) : "";
        }

        public void OnClickPause() { if (GameManager.Instance != null) GameManager.Instance.SetPaused(true); }
    }

    public class PauseOverlayUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Pause; } }
        public void OnClickResume() { if (GameManager.Instance != null) GameManager.Instance.SetPaused(false); }
        public void OnClickRestart()
        {
            if (GameManager.Instance != null)
                GameManager.Instance.StartGame(GameManager.Instance.ActiveMode, GameManager.Instance.ActiveClassicDifficulty);
        }
        public void OnClickQuitToMenu() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class GameOverScreenUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.GameOver; } }
        public Text FinalScoreText;
        public Text NewRecordBadge;

        private void OnEnable() { GameEvents.OnGameOver += HandleOver; }
        private void OnDisable() { GameEvents.OnGameOver -= HandleOver; }

        private void HandleOver(GameMode mode, int finalScore, bool isNewRecord)
        {
            if (FinalScoreText != null) FinalScoreText.text = finalScore.ToString("N0");
            if (NewRecordBadge != null) NewRecordBadge.gameObject.SetActive(isNewRecord);
        }

        public void OnClickReplay()
        {
            if (GameManager.Instance != null)
                GameManager.Instance.StartGame(GameManager.Instance.ActiveMode, GameManager.Instance.ActiveClassicDifficulty);
        }

        public void OnClickWatchRewardedBonus()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.Ads.ShowRewardedAd(delegate(int coins)
                {
                    GameEvents.RaiseToast(string.Format("+{0} Bonus Coins Earned!", coins));
                });
            }
        }

        public void OnClickHome() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class AchievementScreenUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Achievements; } }
        public void OnClickBack() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class SettingsScreenUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Settings; } }
        public void ToggleSfx(bool val)
        {
            if (GameManager.Instance == null) return;
            GameManager.Instance.Save.Data.Settings.SfxEnabled = val;
            GameManager.Instance.Save.Save();
            if (GameManager.Instance.AudioManager != null) GameManager.Instance.AudioManager.ApplySettings(GameManager.Instance.Save.Data.Settings);
        }

        public void ToggleMusic(bool val)
        {
            if (GameManager.Instance == null) return;
            GameManager.Instance.Save.Data.Settings.MusicEnabled = val;
            GameManager.Instance.Save.Save();
            if (GameManager.Instance.AudioManager != null) GameManager.Instance.AudioManager.ApplySettings(GameManager.Instance.Save.Data.Settings);
        }

        public void ToggleWeather(bool val)
        {
            if (GameManager.Instance == null) return;
            GameManager.Instance.Save.Data.Settings.WeatherEffectsEnabled = val;
            GameManager.Instance.Save.Save();
        }

        public void OnClickBack() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class ThemeSelectionUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.ThemeSelection; } }
        public void OnSelectOrUnlockTheme(string themeId)
        {
            if (GameManager.Instance == null) return;
            if (!GameManager.Instance.Themes.IsUnlocked(themeId))
            {
                GameManager.Instance.Themes.TryUnlockTheme(themeId);
            }
            GameManager.Instance.Themes.SelectTheme(themeId);
        }
        public void OnClickBack() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }

    public class PremiumScreenUI : BaseScreenView
    {
        public override ScreenId Id { get { return ScreenId.Premium; } }
        public void OnClickPurchasePremium()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.IAP.PurchasePremiumSandbox(delegate(bool ok, string msg)
                {
                    GameEvents.RaiseToast(msg);
                });
            }
        }
        public void OnClickRestore()
        {
            if (GameManager.Instance != null)
            {
                GameManager.Instance.IAP.RestorePurchases(delegate(bool ok, string msg)
                {
                    GameEvents.RaiseToast(msg);
                });
            }
        }
        public void OnClickBack() { if (GameManager.Instance != null) GameManager.Instance.NavigateTo(ScreenId.MainMenu); }
    }
}
