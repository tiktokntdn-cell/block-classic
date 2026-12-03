# Android Build, Keystore Signing & Google Play Release Guide (Windows 11)

## 1. Prerequisites on Windows 11
1. Install **Unity Hub** + **Unity 2022.3.42f1 LTS** (or Unity 6) with the **Android Build Support** module (includes OpenJDK, Android SDK & NDK, and IL2CPP).
   - *Storage tip:* Ensure at least **12–15 GB free** on the drive where Unity Editor is installed (e.g., `D:\UnityEditors`).
2. Open the project folder: `BlockClassic/` in Unity Hub.
3. In Unity's top menu bar, click **`Block Classic → 1. Build Main Scene`** to auto-assemble `Assets/Scenes/BlockClassicMain.unity`.

## 2. Configure Production Signing (Android Keystore)
1. Open **Edit → Project Settings → Player → Android → Publishing Settings**.
2. Click **Keystore Manager → Keystore → Create New → Anywhere**.
3. Save `blockclassic-release.keystore` securely (NEVER commit the `.keystore` or passwords to Git!).
4. Create an alias (e.g. `blockclassic_release`) with a strong password.
5. Verify **Player Settings**:
   - Package Name: `com.blockclassicstudio.blockclassic`
   - Minimum API Level: **Android 7.0 (API 24)**
   - Target API Level: **API 34 (Android 14)**
   - Scripting Backend: **IL2CPP**
   - Target Architectures: **ARMv7 + ARM64** (required by Google Play)

## 3. Build Release `.aab` (Android App Bundle)
- Option A (One-click menu): **`Block Classic → 2. Build Android AAB`** → outputs `Builds/Android/BlockClassic.aab`.
- Option B (Manual): **File → Build Settings → Android → Check "Build App Bundle (Google Play)" → Build**.

## 4. Google Play Console Submission Checklist
1. Create app in [Google Play Console](https://play.google.com/console).
2. Upload `BlockClassic.aab` to **Internal Testing** first, then **Production**.
3. Complete **Data Safety Form** (Location: Approximate, Optional, Not Shared; Ads: AdMob; Purchases: Google Play Billing).
4. Upload `Release/Assets/AppIcon_512.png`, Feature Graphic (1024x500), and portrait phone screenshots.
5. Link `Release/PrivacyPolicy.md` hosted on your public HTTPS page.
6. Verify In-App Product ID `com.blockclassicstudio.blockclassic.premium_remove_ads` is created and **Active** in Play Console → Monetize → Products → In-app products.
