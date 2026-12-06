// Bilingual Internationalization (🇻🇳 Tiếng Việt & 🇬🇧 English) for Global Google Play Release
// Automatically matches the player's phone language on first launch + 1-tap switcher on Menu & Settings!
window.BlockI18n = (function () {
  const DICT = {
    vi: {
      langLabel: "🇻🇳 VI",
      playNow: "▶ CHƠI NGAY",
      cardAch: "Thành tích",
      cardThemes: "Chủ đề",
      cardSettings: "Cài đặt",
      cardSettingsSub: "Ngôn ngữ & Giọng",
      cardPrem: "Premium",
      cardPremSub: "Gỡ quảng cáo",
      modesHeader: "CHỌN CHẾ ĐỘ",
      classicTag: "MODE 1 • CỔ ĐIỂN THUẦN TÚY",
      classicDesc: "Xếp gạch cổ điển thuần túy, không trồi đáy, bóng định vị mượt mà & 3 tốc độ.",
      classicBtn: "▶ CHƠI CLASSIC",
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
      btnResume: "▶ Tiếp Tục",
      btnRestart: "↻ Chơi Lại",
      btnPauseSettings: "⚙️ Cài Đặt",
      btnQuitMenu: "🏠 Màn Hình Chính",
      goRecord: "✨ Kỷ lục mới!",
      goTitle: "Kết Thúc",
      goScoreSub: "Điểm cuối cùng (1 hàng = 1 điểm)",
      btnReplay: "↻ Chơi Lại Ván Mới",
      btnChangeMode: "🎮 Đổi Chế Độ",
      achHeader: "THÀNH TÍCH",
      settingsHeader: "CÀI ĐẶT",
      themesHeader: "CHỦ ĐỀ GIAO DIỆN",
      optLangTitle: "🌐 Ngôn ngữ & Giọng nói",
      optLangDesc: "Đổi giao diện + giọng đọc Tiếng Việt / English",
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
      weatherPreviewTitle: "Thử Hiệu Ứng Thời Tiết (Preview)",
      btnTestVoice: "🎀 Nghe thử 1 câu thoại!",
      btnReset: "🗑 Đặt lại dữ liệu offline",
      locTitle: "📍 Chọn Khu Vực Thời Tiết",
      locNote: "Nhập tên huyện, xã, tỉnh/thành phố hoặc chọn nhanh bên dưới để đồng bộ thời tiết thực chính xác nhất:",
      locPlaceholder: "Ví dụ: Nhơn Trạch, Hà Nội, Tokyo...",
      btnLocGps: "📡 Tự động định vị GPS",
      btnClose: "Đóng ✕",
      themeActive: "Đang dùng",
      themeUse: "Chọn",
      lbHeader: "BẢNG XẾP HẠNG TOÀN CẦU",
      lbBtnMenu: "🌍 Bảng Xếp Hạng Toàn Cầu",
      lbTabAll: "Tổng",
      lbNamePlaceholder: "Tên của bạn...",
      lbSaveProfile: "Lưu",
      lbPtsUnit: "điểm",
      lbNote: "Vượt Top #1 để kích nổ Pháo Bông Vô Địch Toàn Cầu! (Bản v1.1 trên CH Play sẽ tự đồng bộ trực tuyến Google Play Games.)",
      weatherNames: ["Trời Nắng", "Nhiều Mây", "Trời Mưa", "Mưa Lớn", "Giông Bão", "Đêm Sao"],
      weatherMoods: [
        "☀️ Trời nắng đẹp — Xếp gạch lấy năng lượng thôi!",
        "☁️ Trời dịu mát nhiều mây — Chơi siêu thư giãn!",
        "🌧️ Ngoài trời đang mưa — Ở nhà xếp gạch quá chill!",
        "⛈️ Mưa to gió lớn — Tránh mưa làm ván tháp 3D!",
        "⚡ Sấm sét giông bão — Combo cháy như tia chớp!",
        "🌙 Đêm đầy sao tĩnh lặng — Cày kỷ lục mới thôi!"
      ],
      langSwitchedToast: "🇻🇳 Đã chuyển sang Tiếng Việt!"
    },
    en: {
      langLabel: "🇬🇧 EN",
      playNow: "▶ PLAY NOW",
      cardAch: "Awards",
      cardThemes: "Themes",
      cardSettings: "Settings",
      cardSettingsSub: "Language & Voice",
      cardPrem: "Premium",
      cardPremSub: "Remove Ads",
      modesHeader: "SELECT MODE",
      classicTag: "MODE 1 • PURE CLASSIC",
      classicDesc: "Authentic timeless block stacking with smooth ghost guide, Hold & 3 speeds.",
      classicBtn: "▶ PLAY CLASSIC",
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
      btnResume: "▶ Resume",
      btnRestart: "↻ Restart",
      btnPauseSettings: "⚙️ Settings",
      btnQuitMenu: "🏠 Main Menu",
      goRecord: "✨ New Record!",
      goTitle: "Game Over",
      goScoreSub: "Final Score (1 cleared row = 1 pt)",
      btnReplay: "↻ Play Again",
      btnChangeMode: "🎮 Change Mode",
      achHeader: "ACHIEVEMENTS",
      settingsHeader: "SETTINGS",
      themesHeader: "THEMES",
      optLangTitle: "🌐 Language & Voice",
      optLangDesc: "Switch UI & fun voice lines (English / Tiếng Việt)",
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
      btnTestVoice: "🎀 Preview 1 Voice Line!",
      btnReset: "🗑 Reset Offline Data",
      locTitle: "📍 Choose Weather Location",
      locNote: "Search any city worldwide or pick a quick preset below to sync live real-time weather:",
      locPlaceholder: "e.g. New York, Tokyo, Nhon Trach...",
      btnLocGps: "📡 Auto-Detect GPS",
      btnClose: "Close ✕",
      themeActive: "Active",
      themeUse: "Use",
      lbHeader: "GLOBAL LEADERBOARD",
      lbBtnMenu: "🌍 Global Leaderboard",
      lbTabAll: "Total",
      lbNamePlaceholder: "Your nickname...",
      lbSaveProfile: "Save",
      lbPtsUnit: "pts",
      lbNote: "Beat Rank #1 to launch Champion Fireworks! (Google Play Games live sync enabled in CH Play v1.1.)",
      weatherNames: ["Sunny", "Cloudy", "Rain", "Heavy Rain", "Storm", "Starry Night"],
      weatherMoods: [
        "☀️ Bright sunny vibes — Stack blocks & shine!",
        "☁️ Cool cloudy sky — Super chill puzzle session!",
        "🌧️ Rainy outside — Cozy up and clear some rows!",
        "⛈️ Heavy downpour — Perfect time for 3D Tower!",
        "⚡ Thunderstorm mode — Strike combos like lightning!",
        "🌙 Calm starry night — Chase a new high score!"
      ],
      langSwitchedToast: "🇬🇧 Switched to English + Cute English Voice!"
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

    setText("#btnQuickLang", t("langLabel"));
    setText("#btnPlayMain span", t("playNow"));

    // Menu 4 cards (keep Android clean info card intact if present)
    setText('#screen-menu button[data-nav="achievements"] span:nth-of-type(2)', t("cardAch"));
    setText('#screen-menu button[data-nav="themes"] span:nth-of-type(2)', t("cardThemes"));
    setText('#screen-menu button[data-nav="settings"] span:nth-of-type(2)', t("cardSettings"));
    setText('#screen-menu button[data-nav="settings"] small', t("cardSettingsSub"));

    // Mode Selection screen
    setText("#screen-modes .sub-header h2", t("modesHeader"));
    setText(".mode-classic .mode-tag", t("classicTag"));
    setText(".mode-classic .mode-desc", t("classicDesc"));
    setText("#launchClassicBtn", t("classicBtn"));
    setText(".mode-normal .mode-tag", t("normalTag"));
    setText(".mode-normal .mode-desc", t("normalDesc"));
    setText("#launchNormalBtn", t("normalBtn"));
    setText(".mode-hard .mode-tag", t("hardTag"));
    setText(".mode-hard .mode-desc", t("hardDesc"));
    setText("#launchHardBtn", t("hardBtn"));

    // Gameplay HUD
    const hudStats = document.querySelectorAll("#screen-gameplay .hud-stat span");
    if (hudStats[0]) hudStats[0].textContent = t("hudScore");
    if (hudStats[2]) hudStats[2].textContent = t("hudLevel");
    setText("#screen-gameplay .hud-mini-preview span", t("hudNext"));
    setText("#riseBarWrap .rise-bar-head span", t("riseLabel"));
    setText("#hardHint", t("hardHint"));
    setText("#ctrlDrop", t("btnDrop"));

    // Pause & Game Over
    setText("#screen-pause h2", t("pauseTitle"));
    setText("#btnResume", t("btnResume"));
    setText("#btnRestart", t("btnRestart"));
    setText("#btnPauseSettings", t("btnPauseSettings"));
    setText("#btnQuitMenu", t("btnQuitMenu"));
    setText("#goRecordBadge", t("goRecord"));
    setText("#screen-gameover h2", t("goTitle"));
    setText("#screen-gameover .go-score-box span", t("goScoreSub"));
    setText("#btnReplay", t("btnReplay"));
    setText('#screen-gameover button[data-nav="modes"]', t("btnChangeMode"));
    setText('#screen-gameover button[data-nav="menu"]', t("btnQuitMenu"));

    // Headers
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

    // Settings rows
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
    setText("#btnTestVoiceLine", t("btnTestVoice"));
    setText("#btnResetProgress", t("btnReset"));

    // Location modal
    setText("#locationModal h3", t("locTitle"));
    setText("#locationModal .small-note", t("locNote"));
    const locIn = document.getElementById("locSearchInput");
    if (locIn) locIn.placeholder = t("locPlaceholder");
    setText("#btnLocUseGps", t("btnLocGps"));
    setText("#btnCloseLocModal", t("btnClose"));

    // Settings lang pills active state
    document.querySelectorAll(".lang-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  function setLang(lang, speakSample) {
    const clean = lang === "en" ? "en" : "vi";
    if (window.BlockState && window.BlockState.data && window.BlockState.data.settings) {
      window.BlockState.data.settings.lang = clean;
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
