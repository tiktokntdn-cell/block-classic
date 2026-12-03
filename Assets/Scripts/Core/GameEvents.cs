using System;

namespace BlockClassic.Core
{
    public static class GameEvents
    {
        public static event Action<ScreenId> OnScreenChanged;
        public static event Action<GameMode, int, int, int> OnScoreUpdated; // mode, score, lines/rings, combo
        public static event Action<GameMode, int, bool> OnGameOver;        // mode, finalScore, isNewRecord
        public static event Action<string, string, int> OnAchievementUnlocked; // id, title, coinReward
        public static event Action<string> OnThemeChanged;
        public static event Action<WeatherCondition, WeatherDataSource, float, string> OnWeatherUpdated;
        public static event Action<bool> OnPremiumStatusChanged;
        public static event Action<string> OnToastMessage;

        public static void RaiseScreenChanged(ScreenId screen)
        {
            if (OnScreenChanged != null) OnScreenChanged(screen);
        }

        public static void RaiseScoreUpdated(GameMode mode, int score, int clearedUnits, int combo)
        {
            if (OnScoreUpdated != null) OnScoreUpdated(mode, score, clearedUnits, combo);
        }

        public static void RaiseGameOver(GameMode mode, int finalScore, bool isNewRecord)
        {
            if (OnGameOver != null) OnGameOver(mode, finalScore, isNewRecord);
        }

        public static void RaiseAchievementUnlocked(string id, string title, int rewardCoins)
        {
            if (OnAchievementUnlocked != null) OnAchievementUnlocked(id, title, rewardCoins);
        }

        public static void RaiseThemeChanged(string themeId)
        {
            if (OnThemeChanged != null) OnThemeChanged(themeId);
        }

        public static void RaiseWeatherUpdated(WeatherCondition condition, WeatherDataSource source, float tempCelsius, string locationLabel)
        {
            if (OnWeatherUpdated != null) OnWeatherUpdated(condition, source, tempCelsius, locationLabel);
        }

        public static void RaisePremiumStatusChanged(bool isPremium)
        {
            if (OnPremiumStatusChanged != null) OnPremiumStatusChanged(isPremium);
        }

        public static void RaiseToast(string message)
        {
            if (OnToastMessage != null) OnToastMessage(message);
        }
    }
}
