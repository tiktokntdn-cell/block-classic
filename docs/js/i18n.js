// 100% Complete Bilingual Internationalization (🇻🇳 Tiếng Việt & 🇬🇧 English) for BLOCK CLASSIC
// Automatically translates EVERY screen, button, setting, modal, theme, toast & voice clip!
window.BlockI18n = (function () {
  const DICT = {
    vi: {
      langLabel: "🇻🇳 VI",
      splashVer: "v1.1.0 • Phiên Bản 3D Rực Rỡ + Giọng Vui Nhộn",
      heroBadge: "✨ Phiên Bản 3D Rực Rỡ",
      playNow: "▶ CHƠI NGAY",
      btnInstallApp: "📲 Cài App Vào Điện Thoại (Toàn Màn Hình)",
      cardAch: "Thành tích",
      cardThemes: "Chủ đề",
      cardSettings: "Cài đặt",
      cardSettingsSub: "Ngôn ngữ & Giọng",
      cardPrem: "Premium",
      cardPremSub: "Gỡ quảng cáo",
      cardPremUnlocked: "Đã mở khóa!",
      adTag: "QUẢNG CÁO THỬ",
      adBannerText: "Quảng cáo thử nghiệm Google AdMob",
      modesHeader: "CHỌN CHẾ ĐỘ",
      classicTag: "MODE 1 • CỔ ĐIỂN THUẦN TÚY",
      classicDesc: "Xếp gạch cổ điển thuần túy, không trồi đáy, bóng định vị mượt mà & 3 tốc độ.",
      classicBtn: "▶ CHƠI CLASSIC",
      diffEasy: "Dễ",
      diffNormal: "Thường",
      diffHard: "Khó",
      normalTag: "MODE 2 • ĐÁ QUÝ ĐA TẦNG",
      normalDesc: "Khối đá quý vát cạnh phát sáng nhiều tầng, vỡ mảnh pha lê & chuỗi combo rực rỡ.",
      normalBtn: "▶ CHƠI NORMAL",
      hardTag: "MODE 3 • THÁP TRỤ 3D RỰC RỠ",
      hardDesc: "Tháp trụ tròn 360° khối màu nổi 3D cực cháy, xoay tự do & nổ tung vòng tròn vật lý!",
      hardBtn: "▶ CHƠI HARD 3D",
      bestLabel: "Kỷ lục:",
      hudScore: "ĐIỂM",
      hudLines: "HÀNG",
      hudRings: "VÒNG",
      hudLevel: "CẤP",
      hudNext: "TIẾP",
      riseLabel: "⬆️ Đáy sắp trồi lên",
      hardHint: "Kéo tay hoặc bấm ◀ ▶ xoay tháp 360° • Lấp kín vòng để NỔ THÁP!",
      btnDrop: "⤓ THẢ",
      pauseTitle: "Tạm Dừng",
      pauseNormal: "Normal • Đá Quý Đa Tầng",
      pauseHard: "Hard • Tháp Trụ 3D 360°",
      btnResume: "▶ Tiếp Tục",
      btnRestart: "↻ Chơi Lại",
      btnPauseSettings: "⚙️ Cài Đặt",
      btnQuitMenu: "🏠 Màn Hình Chính",
      goRecord: "✨ Kỷ lục mới!",
      goTitle: "Kết Thúc",
      goScoreSub: "Điểm cuối cùng (1 hàng = 1 điểm)",
      btnReplay: "↻ Chơi Lại Ván Mới",
      btnRewardedAd: "🎬 Xem Quảng Cáo Thử (+50 🪙)",
      btnChangeMode: "🎮 Đổi Chế Độ",
      interTag: "QUẢNG CÁO THỬ NGHIỆM ADMOB",
      interTitle: "Quảng Cáo Thử Nghiệm",
      interNote: "Không bao giờ hiện khi đang thao tác chơi. Nâng cấp Premium để tắt vĩnh viễn.",
      interClose: "Đóng Quảng Cáo ✕",
      achHeader: "THÀNH TÍCH",
      settingsHeader: "CÀI ĐẶT",
      themesHeader: "CHỦ ĐỀ GIAO DIỆN",
      optLangTitle: "🌐 Ngôn ngữ & Giọng nói",
      optLangDesc: "Đổi toàn bộ giao diện + giọng đọc Việt / Anh",
      optVoiceTitle: "🎀 Giọng Nữ / Em Bé Vui Nhộn",
      optVoiceDesc: "Phát câu chọc ghẹo & cổ vũ mỗi khi xóa hàng",
      optSfxTitle: "Âm thanh hiệu ứng (SFX)",
      optSfxDesc: "Tiếng nổ khối, xoay gạch & hiệu ứng",
      optMusicTitle: "Nhạc nền Melody",
      optMusicDesc: "Nhạc nền điện tử nhẹ nhàng êm ái",
      optWeatherTitle: "Hiệu ứng thời tiết thực",
      optWeatherDesc: "Nắng, mây, mưa, giông sét & sao đêm",
      optVibTitle: "Rung phản hồi (Haptic)",
      optVibDesc: "Rung nhẹ trên điện thoại khi thả khối",
      weatherPanelTitle: "Thời Tiết Thực (Open-Meteo)",
      btnSyncWeather: "📍 Chọn khu vực / Đồng bộ thời tiết thực",
      weatherPreviewTitle: "Thử Hiệu Ứng Thời Tiết (Xem thử)",
      wChip0: "☀️ Nắng",
      wChip1: "☁️ Mây",
      wChip2: "🌧️ Mưa",
      wChip3: "⛈️ Mưa to",
      wChip4: "⚡ Giông",
      wChip5: "🌙 Đêm",
      btnTestVoice: "🎀 Nghe thử 1 câu thoại!",
      btnRateSet: "⭐ Đánh giá 5 sao & Viết góp ý (+50 🪙)",
      btnReset: "🗑 Đặt lại dữ liệu offline",
      locTitle: "📍 Chọn Khu Vực Thời Tiết",
      locNote: "Nhập tên huyện, xã, tỉnh/thành phố hoặc chọn nhanh bên dưới để đồng bộ thời tiết thực chính xác nhất:",
      locPlaceholder: "Ví dụ: Nhơn Trạch, Hà Nội, Tokyo...",
      btnLocGps: "📡 Tự động định vị GPS",
      btnClose: "Đóng ✕",
      rateTag1: "🔥 Tháp 3D Cực Cuốn",
      rateTag2: "🎀 Giọng Hài",
      rateTag3: "☀️ Thời Tiết Đẹp",
      rateTag4: "💡 Góp Ý Mới",
      premHeader: "PREMIUM VIP",
      premSub: "Mua 1 lần • Sở hữu vĩnh viễn • Không thu phí tháng",
      premPerk1: "✅ Xóa vĩnh viễn toàn bộ Banner & Interstitial Ads",
      premPerk2: "✅ Tặng ngay +500 Xu mở khóa Chủ đề 3D",
      premPerk3: "✅ Huy hiệu VIP Vương Miện độc quyền",
      premPerk4: "✅ Chơi 100% Offline không cần mạng",
      premSandbox: "Chế độ Sandbox thử nghiệm: Mô phỏng thanh toán 1 lần khi chưa gắn khóa Google Play / App Store thật.",
      premBuyBtn: "💎 Mở Khóa Premium — 119.000đ ($4.99)",
      premBoughtBtn: "✅ ĐÃ MỞ KHÓA PREMIUM",
      premRestoreBtn: "↻ Khôi phục giao dịch",
      themeActive: "Đang dùng",
      themeUse: "Chọn",
      lbHeader: "BẢNG XẾP HẠNG TOÀN CẦU",
      lbBtnMenu: "🌍 Bảng Xếp Hạng Toàn Cầu",
      lbTabAll: "Tổng",
      lbNamePlaceholder: "Tên của bạn...",
      lbSaveProfile: "Lưu",
      lbPtsUnit: "điểm",
      lbNote: "Vượt Top #1 để kích nổ Pháo Bông Vô Địch Toàn Cầu! (Bản v1.1 trên CH Play sẽ tự đồng bộ trực tuyến Google Play Games.)",
      wSrcLive: "Thời tiết thực",
      wSrcLiveGps: "Thời tiết thực (GPS)",
      wSrcOffline: "Lưu Offline",
      wSrcSyncing: "Đang đồng bộ...",
      wSrcPreview: "Xem thử thủ công",
      wSrcDefault: "Mặc định Offline",
      wCityLocating: "Đang định vị...",
      wCityOffline: "Chế độ Offline",
      wCityFallback: "Khu vực hiện tại",
      weatherNames: ["Trời Nắng", "Nhiều Mây", "Trời Mưa", "Mưa Lớn", "Giông Bão", "Đêm Sao"],
      weatherMoods: [
        "☀️ Trời nắng đẹp — Xếp gạch lấy năng lượng thôi!",
        "☁️ Trời dịu mát nhiều mây — Chơi siêu thư giãn!",
        "🌧️ Ngoài trời đang mưa — Ở nhà xếp gạch quá chill!",
        "⛈️ Mưa to gió lớn — Tránh mưa làm ván tháp 3D!",
        "⚡ Sấm sét giông bão — Combo cháy như tia chớp!",
        "🌙 Đêm đầy sao tĩnh lặng — Cày kỷ lục mới thôi!"
      ],
      langSwitchedToast: "🇻🇳 Đã chuyển toàn bộ sang Tiếng Việt!",
      toastMusicOn: "🎵 Đã BẬT Nhạc Nền Melody!",
      toastMusicOff: "🔇 Đã TẮT Nhạc Nền",
      toastVoiceOn: "🗣️ Đã BẬT Giọng Nói Vui Nhộn!",
      toastVoiceOff: "🔇 Đã TẮT Giọng Nói",
      toastSavedProfile: "Đã lưu hồ sơ!",
      toastNeedCoins: "Còn thiếu {n} xu!",
      toastUnlockedTheme: "Đã mở khóa chủ đề {name}!",
      toastAchUnlock: "🏆 Thành tích: {title} (+{reward} 🪙)",
      toastLocFetching: "📍 Đang lấy thời tiết thực tại {name}...",
      toastLocShort: "Nhập ít nhất 2 ký tự (vd: Nhơn Trạch)",
      toastLocSearching: "Đang tìm khu vực...",
      toastLocNotFound: "Không tìm thấy, thử gõ không dấu (vd: Nhon Trach).",
      toastLocGps: "📡 Đang định vị GPS thời tiết thực...",
      toastLocLiveBack: "🌍 Đang cập nhật thời tiết thực tại khu vực đã chọn...",
      toastPreviewW: "Đã bật xem thử hiệu ứng thời tiết",
      toastReset: "Đã đặt lại dữ liệu lưu offline.",
      toastAdReward: "🎬 Hoàn thành Quảng Cáo Thử: +50 🪙!",
      toastPremBought: "👑 Đã mở khóa Premium (Sandbox)! Gỡ toàn bộ Ads + 500 🪙",
      toastPremRestored: "Đã khôi phục Premium trên máy.",
      toastPremNone: "Chưa có giao dịch Premium trước đó.",
      toastCascade: "⛓️ Đang chạy chuỗi tuần tự: Hủy → Rơi khối dư → Hủy tiếp!"
    },
    en: {
      langLabel: "🇬🇧 EN",
      splashVer: "v1.1.0 • 3D Vibrant Edition + Fun Voices",
      heroBadge: "✨ 3D Vibrant Edition",
      playNow: "▶ PLAY NOW",
      btnInstallApp: "📲 Install App to Phone (Fullscreen)",
      cardAch: "Awards",
      cardThemes: "Themes",
      cardSettings: "Settings",
      cardSettingsSub: "Language & Voice",
      cardPrem: "Premium",
      cardPremSub: "Remove Ads",
      cardPremUnlocked: "Unlocked!",
      adTag: "TEST AD",
      adBannerText: "Google AdMob Test Banner",
      modesHeader: "SELECT MODE",
      classicTag: "MODE 1 • PURE CLASSIC",
      classicDesc: "Authentic timeless block stacking with smooth ghost guide, Hold & 3 speeds.",
      classicBtn: "▶ PLAY CLASSIC",
      diffEasy: "Easy",
      diffNormal: "Normal",
      diffHard: "Hard",
      normalTag: "MODE 2 • MULTI-TIER JEWEL",
      normalDesc: "Glowing beveled gemstones with crystal shatters & cascading chain combos.",
      normalBtn: "▶ PLAY NORMAL",
      hardTag: "MODE 3 • 3D CYLINDER TOWER",
      hardDesc: "360° rotatable 3D neon block tower — complete full rings for explosive physics!",
      hardBtn: "▶ PLAY HARD 3D",
      bestLabel: "Best:",
      hudScore: "SCORE",
      hudLines: "LINES",
      hudRings: "RINGS",
      hudLevel: "LVL",
      hudNext: "NEXT",
      riseLabel: "⬆️ Floor rising",
      hardHint: "Drag or tap ◀ ▶ to orbit 360° • Complete a ring to BLAST!",
      btnDrop: "⤓ DROP",
      pauseTitle: "Paused",
      pauseNormal: "Normal • Jewel Cascade",
      pauseHard: "Hard • 3D Cylinder Tower",
      btnResume: "▶ Resume",
      btnRestart: "↻ Restart",
      btnPauseSettings: "⚙️ Settings",
      btnQuitMenu: "🏠 Main Menu",
      goRecord: "✨ New Record!",
      goTitle: "Game Over",
      goScoreSub: "Final Score (1 cleared row = 1 pt)",
      btnReplay: "↻ Play Again",
      btnRewardedAd: "🎬 Watch Test Ad (+50 🪙)",
      btnChangeMode: "🎮 Change Mode",
      interTag: "ADMOB TEST INTERSTITIAL",
      interTitle: "Test Interstitial Ad",
      interNote: "Never interrupts active gameplay. Upgrade to Premium to disable forever.",
      interClose: "Close Ad ✕",
      achHeader: "ACHIEVEMENTS",
      settingsHeader: "SETTINGS",
      themesHeader: "THEMES",
      optLangTitle: "🌐 Language & Voice",
      optLangDesc: "Switch entire UI & voice lines (English / Tiếng Việt)",
      optVoiceTitle: "🎀 Cute Fun Voice Lines",
      optVoiceDesc: "Cheerful teasing & encouragement on every clear",
      optSfxTitle: "Sound Effects (SFX)",
      optSfxDesc: "Block shatter, rotate & combo chimes",
      optMusicTitle: "Melody BGM",
      optMusicDesc: "Lightweight soothing arcade melody",
      optWeatherTitle: "Live Weather Effects",
      optWeatherDesc: "Sunny, clouds, rain, lightning & starry night",
      optVibTitle: "Haptic Vibration",
      optVibDesc: "Subtle vibration feedback on block drop",
      weatherPanelTitle: "Live Weather (Open-Meteo)",
      btnSyncWeather: "📍 Choose Location / Sync Live Weather",
      weatherPreviewTitle: "Preview Weather Themes",
      wChip0: "☀️ Sunny",
      wChip1: "☁️ Cloudy",
      wChip2: "🌧️ Rain",
      wChip3: "⛈️ Heavy",
      wChip4: "⚡ Storm",
      wChip5: "🌙 Night",
      btnTestVoice: "🎀 Preview 1 Voice Line!",
      btnRateSet: "⭐ Rate 5 Stars & Write Feedback (+50 🪙)",
      btnReset: "🗑 Reset Offline Data",
      locTitle: "📍 Choose Weather Location",
      locNote: "Search any city worldwide or pick a quick preset below to sync live real-time weather:",
      locPlaceholder: "e.g. New York, Tokyo, Nhon Trach...",
      btnLocGps: "📡 Auto-Detect GPS",
      btnClose: "Close ✕",
      rateTag1: "🔥 Epic 3D Tower",
      rateTag2: "🎀 Fun Voices",
      rateTag3: "☀️ Cool Weather",
      rateTag4: "💡 New Idea",
      premHeader: "PREMIUM VIP",
      premSub: "One-time purchase • Forever yours • No monthly fee",
      premPerk1: "✅ Permanently removes all Banner & Interstitial Ads",
      premPerk2: "✅ Instant +500 Coins bonus to unlock 3D Themes",
      premPerk3: "✅ Exclusive Golden VIP Crown badge",
      premPerk4: "✅ 100% Offline gameplay anywhere, anytime",
      premSandbox: "Sandbox Preview Mode: Simulates one-time unlock before real Google Play / App Store billing is linked.",
      premBuyBtn: "💎 Unlock Premium — $4.99",
      premBoughtBtn: "✅ PREMIUM UNLOCKED",
      premRestoreBtn: "↻ Restore Purchase",
      themeActive: "Active",
      themeUse: "Use",
      lbHeader: "GLOBAL LEADERBOARD",
      lbBtnMenu: "🌍 Global Leaderboard",
      lbTabAll: "Total",
      lbNamePlaceholder: "Your nickname...",
      lbSaveProfile: "Save",
      lbPtsUnit: "pts",
      lbNote: "Beat Rank #1 to launch Champion Fireworks! (Google Play Games live sync enabled in CH Play v1.1.)",
      wSrcLive: "Live Weather",
      wSrcLiveGps: "Live Weather (GPS)",
      wSrcOffline: "Offline Cache",
      wSrcSyncing: "Syncing...",
      wSrcPreview: "Manual Preview",
      wSrcDefault: "Offline Default",
      wCityLocating: "Locating...",
      wCityOffline: "Offline Mode",
      wCityFallback: "Current Area",
      weatherNames: ["Sunny", "Cloudy", "Rain", "Heavy Rain", "Storm", "Starry Night"],
      weatherMoods: [
        "☀️ Bright sunny vibes — Stack blocks & shine!",
        "☁️ Cool cloudy sky — Super chill puzzle session!",
        "🌧️ Rainy outside — Cozy up and clear some rows!",
        "⛈️ Heavy downpour — Perfect time for 3D Tower!",
        "⚡ Thunderstorm mode — Strike combos like lightning!",
        "🌙 Calm starry night — Chase a new high score!"
      ],
      langSwitchedToast: "🇬🇧 Switched entire game to English!",
      toastMusicOn: "🎵 Melody BGM Enabled!",
      toastMusicOff: "🔇 Melody BGM Muted",
      toastVoiceOn: "🗣️ Fun Voice Lines Enabled!",
      toastVoiceOff: "🔇 Voice Lines Muted",
      toastSavedProfile: "Profile saved!",
      toastNeedCoins: "Need {n} more coins!",
      toastUnlockedTheme: "Unlocked theme: {name}!",
      toastAchUnlock: "🏆 Achievement: {title} (+{reward} 🪙)",
      toastLocFetching: "📍 Fetching live weather for {name}...",
      toastLocShort: "Enter at least 2 characters (e.g. Tokyo)",
      toastLocSearching: "Searching locations...",
      toastLocNotFound: "No matches found. Try another spelling.",
      toastLocGps: "📡 Detecting GPS for live weather...",
      toastLocLiveBack: "🌍 Refreshing live weather for selected area...",
      toastPreviewW: "Weather visual preview activated",
      toastReset: "Offline progress has been reset.",
      toastAdReward: "🎬 Test Rewarded Ad complete: +50 🪙!",
      toastPremBought: "👑 Premium Unlocked (Sandbox)! Ads removed + 500 🪙",
      toastPremRestored: "Premium restored on this device.",
      toastPremNone: "No previous Premium purchase found.",
      toastCascade: "⛓️ Running 3-stage sequential cascade demo!"
    }
  };

  function getLang() {
    const saved = window.BlockState && window.BlockState.data && window.BlockState.data.settings && window.BlockState.data.settings.lang;
    if (saved === "vi" || saved === "en") return saved;
    const nav = (navigator.language || "vi").toLowerCase();
    return nav.startsWith("vi") ? "vi" : "en";
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key] !== undefined) ? DICT[lang][key] : DICT.vi[key];
  }

  function setText(selector, val) {
    const el = document.querySelector(selector);
    if (el && val !== undefined) el.textContent = val;
  }

  function applyDOM() {
    const lang = getLang();
    document.documentElement.lang = lang;

    // 1. Declarative data-i18n & data-i18n-ph attributes
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const val = t(el.dataset.i18n);
      if (typeof val === "string") el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const val = t(el.dataset.i18nPh);
      if (typeof val === "string") el.placeholder = val;
    });

    // 2. Explicit element bindings (covers both LivePreview & docs/PWA DOM)
    setText(".splash-ver", t("splashVer"));
    setText("#menuPremiumStatus", t("heroBadge"));
    setText("#btnQuickLang", t("langLabel"));
    setText("#btnPlayMain span", t("playNow"));
    setText("#btnInstallApp", t("btnInstallApp"));
    setText("#menuAdBanner .ad-tag", t("adTag"));
    setText("#menuAdBanner span:nth-of-type(2)", t("adBannerText"));

    // Menu cards
    setText('#screen-menu button[data-nav="achievements"] span:nth-of-type(2)', t("cardAch"));
    setText('#screen-menu button[data-nav="themes"] span:nth-of-type(2)', t("cardThemes"));
    setText('#screen-menu button[data-nav="settings"] span:nth-of-type(2)', t("cardSettings"));
    setText('#screen-menu button[data-nav="settings"] small', t("cardSettingsSub"));

    // Mode Selection screen
    setText("#screen-modes .sub-header h2", t("modesHeader"));
    setText(".mode-classic .mode-tag", t("classicTag"));
    setText(".mode-classic .mode-desc", t("classicDesc"));
    setText("#launchClassicBtn", t("classicBtn"));
    setText('#classicDiffRow button[data-diff="0"]', t("diffEasy"));
    setText('#classicDiffRow button[data-diff="1"]', t("diffNormal"));
    setText('#classicDiffRow button[data-diff="2"]', t("diffHard"));
    setText(".mode-normal .mode-tag", t("normalTag"));
    setText(".mode-normal .mode-desc", t("normalDesc"));
    setText("#launchNormalBtn", t("normalBtn"));
    setText(".mode-hard .mode-tag", t("hardTag"));
    setText(".mode-hard .mode-desc", t("hardDesc"));
    setText("#launchHardBtn", t("hardBtn"));
    document.querySelectorAll(".mode-best-lbl").forEach(el => { el.textContent = t("bestLabel") + " "; });

    // Gameplay HUD
    const hudStats = document.querySelectorAll("#screen-gameplay .hud-stat span");
    if (hudStats[0]) hudStats[0].textContent = t("hudScore");
    if (hudStats[2]) hudStats[2].textContent = t("hudLevel");
    setText("#screen-gameplay .hud-mini-preview span", t("hudNext"));
    setText("#riseBarWrap .rise-bar-head span", t("riseLabel"));
    setText("#hardHint", t("hardHint"));
    setText("#ctrlDrop", t("btnDrop"));

    // Pause, Game Over & Interstitial
    setText("#screen-pause h2", t("pauseTitle"));
    setText("#btnResume", t("btnResume"));
    setText("#btnRestart", t("btnRestart"));
    setText("#btnPauseSettings", t("btnPauseSettings"));
    setText("#btnQuitMenu", t("btnQuitMenu"));
    setText("#goRecordBadge", t("goRecord"));
    setText("#screen-gameover h2", t("goTitle"));
    setText("#screen-gameover .go-score-box span", t("goScoreSub"));
    setText("#btnReplay", t("btnReplay"));
    setText("#btnRewardedAd", t("btnRewardedAd"));
    setText('#screen-gameover button[data-nav="modes"]', t("btnChangeMode"));
    setText('#screen-gameover button[data-nav="menu"]', t("btnQuitMenu"));
    setText("#interstitialOverlay .ad-tag", t("interTag"));
    setText("#interstitialOverlay h3", t("interTitle"));
    setText("#interstitialOverlay .small-note", t("interNote"));
    setText("#btnCloseInterstitial", t("interClose"));

    // Headers & Leaderboard
    setText("#screen-achievements .sub-header h2", t("achHeader"));
    setText("#screen-settings .sub-header h2", t("settingsHeader"));
    setText("#screen-themes .sub-header h2", t("themesHeader"));
    setText("#screen-leaderboard .sub-header h2", t("lbHeader"));
    setText("#btnOpenLeaderboard", t("lbBtnMenu"));
    setText('#lbTabs button[data-lbtab="all"]', t("lbTabAll"));
    setText("#btnSaveLbProfile", t("lbSaveProfile"));
    setText("#lbFooterNote", t("lbNote"));
    const lbNameIn = document.getElementById("lbPlayerName");
    if (lbNameIn) lbNameIn.placeholder = t("lbNamePlaceholder");

    // Settings rows + Weather preview chips + Rate button
    setText("#lblOptLangTitle", t("optLangTitle"));
    setText("#lblOptLangDesc", t("optLangDesc"));
    setText("#lblOptVoiceTitle", t("optVoiceTitle"));
    setText("#lblOptVoiceDesc", t("optVoiceDesc"));
    setText("#lblOptSfxTitle", t("optSfxTitle"));
    setText("#lblOptSfxDesc", t("optSfxDesc"));
    setText("#lblOptMusicTitle", t("optMusicTitle"));
    setText("#lblOptMusicDesc", t("optMusicDesc"));
    setText("#lblOptWeatherTitle", t("optWeatherTitle"));
    setText("#lblOptWeatherDesc", t("optWeatherDesc"));
    setText("#lblOptVibTitle", t("optVibTitle"));
    setText("#lblOptVibDesc", t("optVibDesc"));
    setText("#lblWeatherPanelTitle", t("weatherPanelTitle"));
    setText("#btnSyncWeatherNow", t("btnSyncWeather"));
    setText("#lblWeatherPreviewTitle", t("weatherPreviewTitle"));
    for (let i = 0; i <= 5; i++) {
      setText(`.weather-preview-chips button[data-wpreview="${i}"]`, t("wChip" + i));
    }
    setText("#btnTestVoiceLine", t("btnTestVoice"));
    setText("#btnOpenRateFromSettings", t("btnRateSet"));
    setText("#btnResetProgress", t("btnReset"));

    // Premium Screen (when not replaced by Android About screen)
    setText("#screen-premium .prem-sub", t("premSub"));
    const perks = document.querySelectorAll("#screen-premium .prem-perks li");
    if (perks.length === 4 && document.getElementById("btnBuyPremium")) {
      perks[0].textContent = t("premPerk1");
      perks[1].textContent = t("premPerk2");
      perks[2].textContent = t("premPerk3");
      perks[3].textContent = t("premPerk4");
    }
    setText("#iapSandboxNotice", t("premSandbox"));
    setText("#btnRestorePremium", t("premRestoreBtn"));

    // Location & Rate Modals
    setText("#locationModal h3", t("locTitle"));
    setText("#locationModal .small-note", t("locNote"));
    const locIn = document.getElementById("locSearchInput");
    if (locIn) locIn.placeholder = t("locPlaceholder");
    setText("#btnLocUseGps", t("btnLocGps"));
    setText("#btnCloseLocModal", t("btnClose"));

    const tagKeys = ["rateTag1", "rateTag2", "rateTag3", "rateTag4"];
    document.querySelectorAll("#rateTagRow .rate-tag").forEach((el, i) => {
      if (tagKeys[i]) el.textContent = t(tagKeys[i]);
    });

    // Settings lang pills active state
    document.querySelectorAll(".lang-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  function setLang(lang, speakSample) {
    const clean = lang === "en" ? "en" : "vi";
    if (window.BlockState && window.BlockState.data) {
      if (window.BlockState.data.settings) {
        window.BlockState.data.settings.lang = clean;
      }
      if (window.BlockState.data.playerProfile) {
        const curName = window.BlockState.data.playerProfile.name;
        if (!curName || curName === "Bạn" || curName === "Player") {
          window.BlockState.data.playerProfile.name = clean === "en" ? "Player" : "Bạn";
        }
      }
      window.BlockState.save();
    }
    applyDOM();
    if (window.BlockWeather && window.BlockWeather.notifyUI) window.BlockWeather.notifyUI();
    if (typeof window.__refreshBlockUI === "function") window.__refreshBlockUI();
    if (speakSample && window.BlockVoice) {
      window.BlockVoice.speak("single", true);
    }
    return clean;
  }

  function toggleLang() {
    return setLang(getLang() === "vi" ? "en" : "vi", true);
  }

  return { getLang, t, applyDOM, setLang, toggleLang, DICT };
})();
