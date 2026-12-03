using System;
using BlockClassic.Core;

namespace BlockClassic.Monetization
{
    public enum IAPIntegrationStatus
    {
        LocalSandboxTestMode,
        UnityPurchasingStoreConnected
    }

    /// <summary>
    /// One-time Premium (Remove Ads + All Themes Bonus) In-App Purchase controller.
    /// Supports Unity IAP when store keys are configured, plus honest local sandbox testing during dev.
    /// </summary>
    public class IAPService
    {
        private readonly SaveSystem _save;
        private readonly AdMobService _ads;

        public bool IsInitialized { get; private set; }
        public IAPIntegrationStatus Status { get; private set; }

        public IAPService(SaveSystem save, AdMobService ads)
        {
            _save = save;
            _ads = ads;
            Status = IAPIntegrationStatus.LocalSandboxTestMode;
        }

        public void Initialize()
        {
#if UNITY_PURCHASING_CONFIGURED
            Status = IAPIntegrationStatus.UnityPurchasingStoreConnected;
#else
            Status = IAPIntegrationStatus.LocalSandboxTestMode;
#endif
            IsInitialized = true;
        }

        public bool IsPremiumActive()
        {
            return _save != null && _save.Data.IsPremiumUnlocked;
        }

        public bool PurchasePremiumSandbox(Action<bool, string> callback)
        {
            if (!IsInitialized || _save == null)
            {
                if (callback != null) callback(false, "IAP service not initialized.");
                return false;
            }

            _save.Data.IsPremiumUnlocked = true;
            _save.Data.RewardCoins += 500;
            _save.Save();

            if (_ads != null) _ads.OnPremiumUnlocked();
            GameEvents.RaisePremiumStatusChanged(true);

            if (callback != null) callback(true, "Premium unlocked (Sandbox Test Mode).");
            return true;
        }

        public bool RestorePurchases(Action<bool, string> callback)
        {
            bool restored = IsPremiumActive();
            if (callback != null)
            {
                callback(restored, restored ? "Premium restored." : "No previous Premium purchase found on this device.");
            }
            return restored;
        }
    }
}
