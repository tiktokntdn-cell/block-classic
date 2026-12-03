using System;

namespace BlockClassic.Monetization
{
    /// <summary>
    /// Official Google AdMob Test Ad Unit IDs used exclusively during development.
    /// Replace with production IDs in Release build per Release/AdMob_IAP_Setup_Guide.md.
    /// </summary>
    public static class AdMobConfig
    {
        public const bool UseTestAdsOnly = true;

        // Official Google AdMob Test IDs - Android
        public const string AndroidBannerTestId = "ca-app-pub-3940256099942544/6300978111";
        public const string AndroidInterstitialTestId = "ca-app-pub-3940256099942544/1033173712";
        public const string AndroidRewardedTestId = "ca-app-pub-3940256099942544/5224354917";

        // Official Google AdMob Test IDs - iOS
        public const string IosBannerTestId = "ca-app-pub-3940256099942544/2934735716";
        public const string IosInterstitialTestId = "ca-app-pub-3940256099942544/4411468910";
        public const string IosRewardedTestId = "ca-app-pub-3940256099942544/1712485313";

        // Minimum matches between interstitial impressions
        public const int MatchesPerInterstitial = 2;
    }
}
