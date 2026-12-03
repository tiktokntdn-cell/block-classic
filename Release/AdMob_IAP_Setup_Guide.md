# AdMob & In-App Purchase (IAP) Production Integration Guide

> **Honest Development Status:** During development on Windows 11 without live store credentials, `AdMobService.cs` and `IAPService.cs` operate strictly in **Official Google Test Ad / Local Sandbox Mode**. No fake production keys are embedded.

## 1. Google AdMob Setup
1. Create an account at [Google AdMob](https://admob.google.com) and register both your **Android** and **iOS** apps.
2. Create 3 Ad Units per platform:
   - **Banner** (shown only on Menu / Mode Selection / Game Over — never during gameplay)
   - **Interstitial** (shown only after every 2nd completed match at Game Over — never during active input)
   - **Rewarded** (opt-in "+50 Bonus Coins" button on Game Over screen)
3. Download and import the official **Google Mobile Ads Unity Plugin** (`GoogleMobileAds.unitypackage`).
4. Open **Assets → Google Mobile Ads → Settings** and enter your Android & iOS App IDs.
5. Update `Assets/Scripts/Monetization/AdMobConfig.cs` with your production Ad Unit IDs and set `UseTestAdsOnly = false` only for Release builds.
6. Add `GOOGLE_MOBILE_ADS_INSTALLED` to **Player Settings → Scripting Define Symbols**.

## 2. Unity In-App Purchasing (One-Time Premium)
1. Package `com.unity.purchasing` (`4.11.0`) is already listed in `Packages/manifest.json`.
2. In both **Google Play Console** and **App Store Connect**, create a **Non-Consumable** product with exact ID:
   - `com.blockclassicstudio.blockclassic.premium_remove_ads`
3. Enable **Services → In-App Purchasing** in Unity Editor and connect your Google Play Public License Key.
4. Add `UNITY_PURCHASING_CONFIGURED` to **Player Settings → Scripting Define Symbols** and wire `IAPService.cs` callbacks to `IStoreController.InitiatePurchase(GameConstants.ProductRemoveAdsPremium)`.
5. Verify **Restore Purchases** button on iOS (mandatory for Apple App Review Guideline 3.1.1).
