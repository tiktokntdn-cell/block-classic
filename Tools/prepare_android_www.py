import os
import shutil
from PIL import Image, ImageDraw

ROOT = r"C:\Users\Home\.gemini\antigravity\scratch\BlockClassic"
DOCS = os.path.join(ROOT, "docs")
APP_DIR = os.path.join(ROOT, "android-app")
WWW = os.path.join(APP_DIR, "www")
RES_ICONS = os.path.join(APP_DIR, "res-icons")
SRC_ICON = os.path.join(ROOT, "Release", "Assets", "AppIcon_1024x1024_AppStore.png")

ANDROID_STORE_CSS = """/* Native Android Fullscreen & Google Play v1.0 Clean Store Edition */
html, body {
  position: fixed !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow: hidden !important;
  display: block !important;
  overscroll-behavior: none !important;
  background: #070b1a !important;
  -webkit-user-select: none;
  user-select: none;
}
.dev-inspector,
.floating-pc-toggle,
.hw-btn,
.mobile-status-bar,
.home-indicator-wrap,
#btnInstallApp,
#installGuideModal,
#menuAdBanner,
#interstitialOverlay,
#btnRewardedAd,
#menuVipBadge {
  display: none !important;
}
.workspace-stage,
.smartphone-shell,
.phone-bezel,
.phone-frame {
  position: fixed !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}
.phone-frame {
  background: linear-gradient(180deg, var(--bg-top) 0%, var(--bg-bot) 100%);
}
.screen {
  padding-top: max(10px, env(safe-area-inset-top, 10px)) !important;
  padding-bottom: 0 !important;
}
.touch-controls {
  padding: 8px 10px max(14px, env(safe-area-inset-bottom, 14px)) !important;
}
.hard-hint {
  top: 8px;
  bottom: auto;
  font-size: 10px;
  padding: 4px 10px;
}
"""

ANDROID_STORE_JS = """// Native Android Google Play v1.0 Clean Store Edition adjustments:
// - Keeps 100% of gameplay, 36 female Vietnamese MP3 voices, weather picker, themes & achievements
// - Removes dummy TEST AD interstitials and Sandbox IAP buttons so Google Play review passes cleanly
(function () {
  window.addEventListener("DOMContentLoaded", function () {
    // Prevent dummy Test Interstitial from ever showing in v1.0 Clean Store Edition
    if (window.BlockState && window.BlockState.data) {
      window.BlockState.data.isPremium = true;
    }

    // Repurpose the 4th Menu card cleanly into "Phiên bản / Thông tin" (no fake Sandbox purchase)
    var premBtn = document.querySelector('#screen-menu button[data-nav="premium"]');
    if (premBtn) {
      premBtn.classList.remove("gold-card");
      premBtn.innerHTML = '<span class="card-ico">✨</span><span>Thông tin</span><small>Bản v1.0 Miễn phí</small>';
    }

    var premScreen = document.getElementById("screen-premium");
    if (premScreen) {
      var h2 = premScreen.querySelector(".sub-header h2");
      if (h2) h2.textContent = "THÔNG TIN GAME";
      var hero = premScreen.querySelector(".premium-hero");
      if (hero) {
        hero.innerHTML = `
          <div class="crown-orb">🎮</div>
          <h3>BLOCK CLASSIC v1.0</h3>
          <p class="prem-sub">3D Vibrant Edition • Chơi 100% Miễn Phí &amp; Offline</p>
          <ul class="prem-perks">
            <li>✅ 3 Chế độ chơi: Classic Thuần Cổ Điển, Normal Đá Quý, Hard Tháp Trụ 3D</li>
            <li>✅ Giao diện tự đổi theo thời tiết thực tế (chọn được từng khu vực VN)</li>
            <li>✅ 36 câu thoại giọng nữ Tiếng Việt vui nhộn + Nhạc nền Melody nhẹ nhàng</li>
            <li>✅ 100% Offline, không bắt buộc đăng nhập, không quảng cáo làm phiền</li>
          </ul>
          <a class="btn-secondary" href="https://tiktokntdn-cell.github.io/block-classic/privacy.html" target="_blank" rel="noopener" style="text-decoration:none;display:block;text-align:center;">🔒 Chính sách quyền riêng tư</a>
          <button class="btn-primary-glow btn-3d-juicy" id="btnBackFromAbout">← Quay lại Màn Hình Chính</button>
        `;
        var backBtn = document.getElementById("btnBackFromAbout");
        if (backBtn) {
          backBtn.addEventListener("click", function () {
            var navBtn = premScreen.querySelector('[data-nav="menu"]');
            if (navBtn) navBtn.click();
          });
        }
      }
    }
  });
})();
"""

def build_www():
    if os.path.exists(WWW):
        shutil.rmtree(WWW)
    shutil.copytree(DOCS, WWW)

    # Remove PWA-only files not needed inside native Capacitor APK/AAB
    for fname in ("sw.js", "manifest.json", "privacy.html"):
        fpath = os.path.join(WWW, fname)
        if os.path.exists(fpath):
            os.remove(fpath)

    # Write native Android Store CSS & JS
    with open(os.path.join(WWW, "android-store.css"), "w", encoding="utf-8") as f:
        f.write(ANDROID_STORE_CSS)
    with open(os.path.join(WWW, "android-store.js"), "w", encoding="utf-8") as f:
        f.write(ANDROID_STORE_JS)

    # Patch index.html to include android-store.css + android-store.js and strip serviceWorker registration
    idx_path = os.path.join(WWW, "index.html")
    with open(idx_path, "r", encoding="utf-8") as f:
        html = f.read()

    # Remove serviceWorker + PWA install inline script block
    marker = "  <script>\n    if ('serviceWorker' in navigator)"
    if marker in html:
        html = html[:html.index(marker)] + "  <script src=\"android-store.js\"></script>\n</body>\n</html>\n"
    else:
        html = html.replace("</body>", "  <script src=\"android-store.js\"></script>\n</body>")

    html = html.replace(
        "</head>",
        '  <link rel="stylesheet" href="android-store.css" />\n</head>'
    )
    with open(idx_path, "w", encoding="utf-8") as f:
        f.write(html)

    mp3_count = len([x for x in os.listdir(os.path.join(WWW, "audio", "voices")) if x.endswith(".mp3")])
    print(f"Prepared android-app/www cleanly ({mp3_count} MP3 voice clips included).")

def build_icons():
    if os.path.exists(RES_ICONS):
        shutil.rmtree(RES_ICONS)
    img = Image.open(SRC_ICON).convert("RGBA")
    densities = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, size in densities.items():
        out_dir = os.path.join(RES_ICONS, folder)
        os.makedirs(out_dir, exist_ok=True)
        sq = img.resize((size, size), Image.Resampling.LANCZOS)
        sq.save(os.path.join(out_dir, "ic_launcher.png"))
        sq.save(os.path.join(out_dir, "ic_launcher_foreground.png"))

        # Round launcher icon
        mask = Image.new("L", (size, size), 0)
        draw = ImageDraw.Draw(mask)
        draw.ellipse((0, 0, size - 1, size - 1), fill=255)
        rnd = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        rnd.paste(sq, (0, 0), mask)
        rnd.save(os.path.join(out_dir, "ic_launcher_round.png"))

    print("Generated all 5 Android mipmap launcher icon densities (mdpi -> xxxhdpi).")

if __name__ == "__main__":
    build_www()
    build_icons()
