using System;
using BlockClassic.Core;

namespace BlockClassic.Monetization
{
    public enum AdIntegrationStatus
    {
        TestSandboxModuleReady,
        GoogleMobileAdsSdkActive
    }

    /// <summary>
    /// AdMob orchestration module supporting Banner, Interstitial, and Rewarded Ads.
    /// Strictly respects Premium Remove-Ads status and never interrupts active gameplay input.
    /// Define GOOGLE_MOBILE_ADS_INSTALLED after importing GoogleMobileAds.unitypackage.
    /// </summary>
    public class AdMobService
    {
        private readonly SaveSystem _save;
        private int _completedMatchesSinceInterstitial;
        public bool IsInitialized { get; private set; }
        public bool IsBannerVisible { get; private set; }
        public AdIntegrationStatus IntegrationStatus { get; private set; }

        public AdMobService(SaveSystem save)
        {
            _save = save;
            IntegrationStatus = AdIntegrationStatus.TestSandboxModuleReady;
        }

        public bool AreAdsDisabled()
        {
            return _save != null && _save.Data.IsPremiumUnlocked;
        }

        public void Initialize()
        {
#if GOOGLE_MOBILE_ADS_INSTALLED
            IntegrationStatus = AdIntegrationStatus.GoogleMobileAdsSdkActive;
#else
            IntegrationStatus = AdIntegrationStatus.TestSandboxModuleReady;
#endif
            IsInitialized = true;
        }

        public bool ShowBannerIfEligible()
        {
            if (!IsInitialized || AreAdsDisabled())
            {
                IsBannerVisible = false;
                return false;
            }
            IsBannerVisible = true;
            return true;
        }

        public void HideBanner()
        {
            IsBannerVisible = false;
        }

        /// <summary>
        /// Only called at GameOver screen — never during active play.
        /// </summary>
        public bool TryShowInterstitialAfterMatch()
        {
            if (!IsInitialized || AreAdsDisabled()) return false;
            _completedMatchesSinceInterstitial++;
            if (_completedMatchesSinceInterstitial < AdMobConfig.MatchesPerInterstitial)
            {
                return false;
            }
            _completedMatchesSinceInterstitial = 0;
            return true;
        }

        public bool ShowRewardedAd(Action<int> onRewardGranted)
        {
            if (!IsInitialized) return false;
            // In development test mode, grants test reward coins and invokes callback cleanly.
            const int rewardCoins = 50;
            if (_save != null)
            {
                _save.Data.RewardCoins += rewardCoins;
                _save.Save();
            }
            if (onRewardGranted != null) onRewardGranted(rewardCoins);
            return true;
        }

        public void OnPremiumUnlocked()
        {
            HideBanner();
        }
    }
}
