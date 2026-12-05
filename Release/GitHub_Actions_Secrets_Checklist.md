# Hướng Dẫn Kích Hoạt GitHub Pages (Link Privacy Policy) & GitHub Actions Build Android/iOS

## 1. Lấy Link Privacy Policy Miễn Phí (`https://...`) trong 30 giây
1. Đẩy thư mục `BlockClassic` lên GitHub (có thể tạo repo mới tại https://github.com/new).
2. Vào **Repository → Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` → chọn thư mục **`/docs`** → bấm **Save**.
3. Sau ~30 giây, link chính sách quyền riêng tư của anh sẽ hoạt động ngay tại:
   - `https://<ten-github-cua-anh>.github.io/<ten-repo>/privacy.html`
4. Dán trực tiếp link này vào cả **Google Play Console** và **App Store Connect** (hỗ trợ sẵn chuyển đổi Tiếng Việt / English).

---

## 2. Danh Sách Secrets Cần Nạp Để Build Tự Động Android + iOS Trên Cloud
Vào **GitHub Repo → Settings → Secrets and variables → Actions → New repository secret**:

### Nhóm 1 — Unity License (Bắt buộc)
- `UNITY_LICENSE` — Nội dung file `.ulf` kích hoạt Unity Personal/Pro
- `UNITY_EMAIL` — Email tài khoản Unity
- `UNITY_PASSWORD` — Mật khẩu tài khoản Unity

### Nhóm 2 — Ký file Android `.aab` (CH Play)
- `ANDROID_KEYSTORE_BASE64` — Chuỗi Base64 của file `blockclassic-release.keystore` (trên Windows PowerShell chạy: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("blockclassic-release.keystore")) | Set-Clipboard`)
- `ANDROID_KEYSTORE_PASS` — Mật khẩu Keystore
- `ANDROID_KEYALIAS_NAME` — Tên alias (ví dụ `blockclassic_release`)
- `ANDROID_KEYALIAS_PASS` — Mật khẩu alias

### Nhóm 3 — Ký file iOS `.ipa` & Đẩy TestFlight (App Store — Chạy trên máy Mac `macos-14` của GitHub)
- `APPLE_TEAM_ID` — Team ID 10 ký tự trong Apple Developer Membership
- `APPLE_CERT_BASE64` — Base64 chứng chỉ Apple Distribution (`.p12`)
- `APPLE_CERT_PASSWORD` — Mật khẩu file `.p12`
- `APPLE_PROVISIONING_PROFILE_BASE64` — Base64 file App Store Distribution `.mobileprovision`
- `APPSTORE_API_KEY_ID`, `APPSTORE_ISSUER_ID`, `APPSTORE_API_PRIVATE_KEY` — Tạo tại App Store Connect → Users and Access → Integrations → App Store Connect API (nếu muốn tự đẩy lên TestFlight)

## 3. Chạy Build 1 Chạm
Vào tab **Actions** trên GitHub → chọn **`Build BLOCK CLASSIC (Android AAB + Remote macOS iOS IPA)`** → bấm **Run workflow** → chọn `android`, `ios` hoặc `both` → tải file `.aab` / `.ipa` về hoặc nhận trực tiếp trên TestFlight!
