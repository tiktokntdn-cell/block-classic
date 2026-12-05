using System;

namespace BlockClassic.Core
{
    public enum GameMode
    {
        Classic = 0,
        Normal = 1,
        Hard = 2
    }

    public enum ClassicDifficulty
    {
        Easy = 0,
        Normal = 1,
        Hard = 2
    }

    public enum WeatherCondition
    {
        Sunny = 0,
        Cloudy = 1,
        Rain = 2,
        HeavyRain = 3,
        Thunderstorm = 4,
        Night = 5
    }

    public enum WeatherDataSource
    {
        None = 0,
        LiveOpenMeteo = 1,
        CachedOffline = 2,
        DefaultFallback = 3
    }

    public enum ScreenId
    {
        Splash = 0,
        MainMenu = 1,
        ModeSelection = 2,
        Gameplay = 3,
        Pause = 4,
        GameOver = 5,
        Achievements = 6,
        Settings = 7,
        ThemeSelection = 8,
        Premium = 9
    }

    public static class GameConstants
    {
        public const string GameTitle = "BLOCK CLASSIC";
        public const string AppVersion = "1.0.0";
        public const string SaveFileName = "block_classic_save_v1.json";

        // Classic Mode Grid
        public const int ClassicWidth = 10;
        public const int ClassicHeight = 20;

        // Normal Mode Grid (Jewel Cascade - Normal.mp4 reference)
        public const int NormalWidth = 12;
        public const int NormalHeight = 20;

        // Hard Mode 3D Cylinder (Mahjong Tower - Hard.mp4 reference)
        public const int HardCylinderColumns = 24;
        public const int HardCylinderRings = 16;

        // Open-Meteo Real-time Weather API
        public const string OpenMeteoEndpoint = "https://api.open-meteo.com/v1/forecast";
        public const int WeatherRefreshIntervalSeconds = 900; // 15 minutes

        // IAP Product IDs & Reference Pricing
        public const string ProductRemoveAdsPremium = "com.blockclassicstudio.blockclassic.premium_remove_ads";
        public const string PremiumPriceUsdLabel = "$4.99";
        public const string PremiumPriceVndLabel = "119.000đ";
    }
}
