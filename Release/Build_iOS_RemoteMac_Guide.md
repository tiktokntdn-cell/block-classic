# iOS Build & App Store Release Guide (100% Developed on Windows 11 — Remote macOS/Xcode Pipeline)

You **do NOT need to buy a Mac** to develop and ship BLOCK CLASSIC to the Apple App Store. Complete 100% of coding, testing, and Android builds on Windows 11, then compile and sign the iOS binary on a remote macOS runner only at release time.

## Option A (Recommended): Automated Remote macOS Build via GitHub Actions (`macos-latest`)
1. Push this Git repository to a private GitHub repository.
2. Add the following secrets in **GitHub Repo → Settings → Secrets → Actions**:
   - `UNITY_LICENSE` (Unity Personal/Pro `.ulf` activation file)
   - `APPLE_CERT_BASE64` (Base64 of your Apple Distribution `.p12` certificate)
   - `APPLE_CERT_PASSWORD`
   - `APPLE_PROVISIONING_PROFILE_BASE64` (App Store Distribution `.mobileprovision`)
   - `APPSTORE_API_KEY_ID`, `APPSTORE_ISSUER_ID`, `APPSTORE_API_PRIVATE_KEY`
3. Create `.github/workflows/build-ios.yml` using `game-ci/unity-builder@v4` targeting `iOS` followed by `xcodebuild -exportArchive` and `xcrun altool --upload-app` on `runs-on: macos-14`.
4. Trigger the workflow manually from GitHub Actions — it builds the Unity Xcode project, signs the `.ipa`, and uploads directly to **TestFlight / App Store Connect**!

## Option B: Unity Cloud Build (Unity DevOps)
1. Link your Git repository in [Unity Cloud Dashboard](https://cloud.unity.com).
2. Create an **iOS Build Target** pointing to branch `main`.
3. Upload your Apple Distribution `.p12` and App Store `.mobileprovision` in Unity Cloud Build credentials.
4. Click **Build** → Download signed `.ipa` or auto-push to TestFlight.

## Option C: Rent a Remote macOS Cloud Desktop (MacinCloud / AWS EC2 Mac)
1. On Windows 11 Unity Editor, click **`Block Classic → 3. Export iOS Xcode Project`**.
2. Zip `Builds/iOS/XcodeProject` and transfer to your remote macOS instance.
3. Open `Unity-iPhone.xcodeproj` in Xcode:
   - Set **Team** & **Bundle Identifier** (`com.blockclassicstudio.blockclassic`).
   - Verify `NSLocationWhenInUseUsageDescription` is present in `Info.plist` (already configured in `ProjectSettings.asset`).
   - Verify `NSUserTrackingUsageDescription` is added if AdMob personalized ads are enabled.
   - Run **Product → Archive → Distribute App → App Store Connect**.

## App Store Connect Submission Checklist
1. Create app record with Bundle ID `com.blockclassicstudio.blockclassic`.
2. Create Non-Consumable IAP product ID: `com.blockclassicstudio.blockclassic.premium_remove_ads`.
3. Upload 1024x1024 App Icon (no alpha channel) and 6.7" + 5.5" Portrait Screenshots.
4. Copy metadata from `Release/AppStore_Metadata.md` and link hosted `Release/PrivacyPolicy.md`.
5. Submit TestFlight build for App Review.
