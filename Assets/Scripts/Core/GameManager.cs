using System;
using UnityEngine;
using BlockClassic.Audio;
using BlockClassic.Monetization;
using BlockClassic.Weather;

namespace BlockClassic.Core
{
    /// <summary>
    /// Root orchestrator MonoBehaviour for BLOCK CLASSIC.
    /// Coordinates SaveSystem, Themes, Achievements, Weather, Audio, AdMob/IAP, and the 3 Game Modes.
    /// </summary>
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        public SaveSystem Save { get; private set; }
        public ThemeManager Themes { get; private set; }
        public AchievementManager Achievements { get; private set; }
        public AdMobService Ads { get; private set; }
        public IAPService IAP { get; private set; }

        [Header("Scene Controllers")]
        public WeatherService WeatherService;
        public AudioManager AudioManager;

        public GameMode ActiveMode { get; private set; }
        public ClassicDifficulty ActiveClassicDifficulty { get; private set; }
        public ScreenId CurrentScreen { get; private set; }
        public bool IsPlaying { get; private set; }
        public bool IsPaused { get; private set; }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            Application.targetFrameRate = 60;
            Screen.sleepTimeout = SleepTimeout.NeverSleep;

            Save = new SaveSystem(Application.persistentDataPath);
            Save.Load();

            Themes = new ThemeManager(Save);
            Achievements = new AchievementManager(Save);
            Ads = new AdMobService(Save);
            IAP = new IAPService(Save, Ads);

            ActiveClassicDifficulty = (ClassicDifficulty)Save.Data.Settings.SelectedClassicDifficulty;
            CurrentScreen = ScreenId.Splash;
        }

        private void Start()
        {
            Ads.Initialize();
            IAP.Initialize();

            if (WeatherService != null)
            {
                WeatherService.Initialize(Save, Achievements);
            }

            NavigateTo(ScreenId.Splash);
        }

        public void NavigateTo(ScreenId screen)
        {
            CurrentScreen = screen;
            IsPlaying = (screen == ScreenId.Gameplay);
            if (screen != ScreenId.Pause)
            {
                IsPaused = false;
                Time.timeScale = 1f;
            }

            // Never show banner/interstitial during active play manipulation
            if (Ads != null)
            {
                if (screen == ScreenId.MainMenu || screen == ScreenId.ModeSelection || screen == ScreenId.GameOver)
                {
                    Ads.ShowBannerIfEligible();
                }
                else
                {
                    Ads.HideBanner();
                }
            }

            GameEvents.RaiseScreenChanged(screen);
        }

        public void StartGame(GameMode mode, ClassicDifficulty classicDifficulty)
        {
            ActiveMode = mode;
            ActiveClassicDifficulty = classicDifficulty;
            Save.Data.Settings.SelectedClassicDifficulty = (int)classicDifficulty;
            Save.Save();

            IsPaused = false;
            IsPlaying = true;
            Time.timeScale = 1f;

            if (AudioManager != null)
            {
                AudioManager.SetActiveMode(mode);
            }

            NavigateTo(ScreenId.Gameplay);
        }

        public void SetPaused(bool paused)
        {
            IsPaused = paused;
            Time.timeScale = paused ? 0f : 1f;
            NavigateTo(paused ? ScreenId.Pause : ScreenId.Gameplay);
        }

        public void CompleteSession(int finalScore)
        {
            IsPlaying = false;
            bool isRecord = Save.RecordScore(ActiveMode, finalScore, ActiveClassicDifficulty);
            Achievements.EvaluateAfterProgress(ActiveMode, finalScore, 0, 0, ActiveClassicDifficulty);

            if (AudioManager != null)
            {
                AudioManager.PlayGameOver(isRecord);
            }

            GameEvents.RaiseGameOver(ActiveMode, finalScore, isRecord);
            NavigateTo(ScreenId.GameOver);

            // Safe interstitial opportunity between matches (never during active input)
            if (Ads != null)
            {
                Ads.TryShowInterstitialAfterMatch();
            }
        }
    }
}
