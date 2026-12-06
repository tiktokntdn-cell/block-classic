// Offline persistence, Achievements, Themes, AdMob Test State & Premium IAP mirror of Unity C# SaveSystem
window.BlockState = (function () {
  const STORAGE_KEY = "block_classic_save_v2_1pt";

  const THEMES = [
    { id: "obsidian_neon", name: "Obsidian Neon", nameVi: "Hắc Diện Neon", desc: "Sleek glassmorphism with cyan & electric violet accents.", descVi: "Kính mờ hiện đại kết hợp ánh sáng xanh lam & tím neon rực rỡ.", cost: 0, grad: "linear-gradient(135deg,#38bdf8,#a855f7)" },
    { id: "royal_jewel", name: "Royal Jewel", nameVi: "Đá Quý Hoàng Gia", desc: "Vibrant gemstone brilliance inspired by Normal Jewel Mode.", descVi: "Ánh sáng đá quý đa sắc lấp lánh cảm hứng từ chế độ Đá Quý.", cost: 0, grad: "linear-gradient(135deg,#f59e0b,#ec4899)" },
    { id: "jade_temple", name: "Jade Temple", nameVi: "Đền Ngọc Bích", desc: "Imperial ivory & jade ceramics from 3D Mahjong Tower.", descVi: "Gốm ngọc bích & đỏ son hoàng gia lấy cảm hứng từ Tháp 3D.", cost: 250, grad: "linear-gradient(135deg,#10b981,#ef4444)" },
    { id: "aurora_glass", name: "Aurora Borealis", nameVi: "Cực Quang Pha Lê", desc: "Ethereal northern lights with frost crystal reflections.", descVi: "Dải cực quang huyền ảo hòa quyện ánh pha lê băng giá.", cost: 450, grad: "linear-gradient(135deg,#2dd4bf,#818cf8)" },
    { id: "solar_gold", name: "Solar Sovereign", nameVi: "Hoàng Kim Mặt Trời", desc: "Luxury black-and-gold studio aesthetic for champions.", descVi: "Phong cách đen vàng sang trọng dành riêng cho nhà vô địch.", cost: 750, grad: "linear-gradient(135deg,#fbbf24,#fb7185)" }
  ];

  const ACHIEVEMENTS = [
    { id: "first_clear", title: "Phá Gạch Đầu Tiên", titleEn: "First Clear", desc: "Xóa hàng hoặc phá vòng 3D đầu tiên (1 hàng = 1 điểm).", descEn: "Clear your first row or 3D ring (1 row = 1 pt).", reward: 50 },
    { id: "classic_5k", title: "Cao Thủ Classic", titleEn: "Classic Pro", desc: "Đạt 15 điểm (xóa 15 hàng) ở chế độ Classic.", descEn: "Score 15 pts (15 rows) in Classic mode.", reward: 100 },
    { id: "classic_hard_master", title: "Tốc Độ Ánh Sáng", titleEn: "Speed Master", desc: "Đạt 10 điểm ở Classic độ khó Hard.", descEn: "Score 10 pts in Classic Hard difficulty.", reward: 150 },
    { id: "normal_cascade_3", title: "Chuỗi Đá Quý x3", titleEn: "Jewel Cascade x3", desc: "Tạo chuỗi combo x3 liên hoàn ở chế độ Normal.", descEn: "Trigger a 3x chain cascade in Normal mode.", reward: 120 },
    { id: "normal_10k", title: "Vua Đá Quý", titleEn: "Jewel Monarch", desc: "Đạt 20 điểm ở chế độ Normal Jewel.", descEn: "Score 20 pts in Normal Jewel mode.", reward: 200 },
    { id: "hard_first_ring", title: "Phá Vòng 3D", titleEn: "3D Ring Breaker", desc: "Phá hủy vòng trụ 3D 360° đầu tiên ở Hard 3D.", descEn: "Destroy your first 360° ring in Hard 3D.", reward: 150 },
    { id: "hard_chain_rings", title: "Động Đất Tháp 3D", titleEn: "Tower Quake", desc: "Phá 2+ vòng cùng lúc (+Chủ đề Đền Ngọc Bích).", descEn: "Destroy 2+ rings at once (+Jade Temple theme).", reward: 250, unlockTheme: "jade_temple" },
    { id: "hard_10_rings", title: "Bậc Thầy Tháp 3D", titleEn: "3D Tower Master", desc: "Phá tổng cộng 10 vòng trụ 3D.", descEn: "Destroy 10 total 3D tower rings.", reward: 300 },
    { id: "weather_sync", title: "Thợ Săn Thời Tiết", titleEn: "Weather Hunter", desc: "Đồng bộ thời tiết thực tế từ Open-Meteo.", descEn: "Sync live real-time weather via Open-Meteo.", reward: 75 },
    { id: "veteran_10", title: "Chiến Binh Bền Bỉ", titleEn: "Dedicated Player", desc: "Hoàn thành 10 ván chơi.", descEn: "Complete 10 total matches.", reward: 200 }
  ];

  const COUNTRIES = [
    { code: "VN", flag: "🇻🇳", nameVi: "Việt Nam", nameEn: "Vietnam" },
    { code: "US", flag: "🇺🇸", nameVi: "Mỹ", nameEn: "USA" },
    { code: "JP", flag: "🇯🇵", nameVi: "Nhật Bản", nameEn: "Japan" },
    { code: "KR", flag: "🇰🇷", nameVi: "Hàn Quốc", nameEn: "South Korea" },
    { code: "SG", flag: "🇸🇬", nameVi: "Singapore", nameEn: "Singapore" },
    { code: "TH", flag: "🇹🇭", nameVi: "Thái Lan", nameEn: "Thailand" },
    { code: "TW", flag: "🇹🇼", nameVi: "Đài Loan", nameEn: "Taiwan" },
    { code: "GB", flag: "🇬🇧", nameVi: "Anh", nameEn: "UK" },
    { code: "FR", flag: "🇫🇷", nameVi: "Pháp", nameEn: "France" },
    { code: "DE", flag: "🇩🇪", nameVi: "Đức", nameEn: "Germany" },
    { code: "AU", flag: "🇦🇺", nameVi: "Úc", nameEn: "Australia" },
    { code: "CA", flag: "🇨🇦", nameVi: "Canada", nameEn: "Canada" },
    { code: "BR", flag: "🇧🇷", nameVi: "Brazil", nameEn: "Brazil" },
    { code: "ID", flag: "🇮🇩", nameVi: "Indonesia", nameEn: "Indonesia" },
    { code: "PH", flag: "🇵🇭", nameVi: "Philippines", nameEn: "Philippines" },
    { code: "IN", flag: "🇮🇳", nameVi: "Ấn Độ", nameEn: "India" }
  ];

  // Global Benchmark Champions across 3 modes (so players immediately see country flags & climb to #1!)
  const GLOBAL_BENCHMARKS = {
    classic: [
      { name: "MinhTuan_VN", country: "VN", score: 22 },
      { name: "SakuraBlocks", country: "JP", score: 18 },
      { name: "AlexStacker", country: "US", score: 15 },
      { name: "JiHoon_KR", country: "KR", score: 12 },
      { name: "ChloeSG", country: "SG", score: 9 },
      { name: "NongBeam", country: "TH", score: 6 },
      { name: "LucasFR", country: "FR", score: 4 }
    ],
    normal: [
      { name: "JewelQueen_JP", country: "JP", score: 26 },
      { name: "HoangNam99", country: "VN", score: 21 },
      { name: "LiamAU", country: "AU", score: 17 },
      { name: "Hana_KR", country: "KR", score: 14 },
      { name: "MayaUS", country: "US", score: 10 },
      { name: "WeiChen_TW", country: "TW", score: 7 },
      { name: "SofiaBR", country: "BR", score: 4 }
    ],
    hard: [
      { name: "TowerKing_KR", country: "KR", score: 20 },
      { name: "QuocBao_DN", country: "VN", score: 16 },
      { name: "Kenji3D", country: "JP", score: 13 },
      { name: "MaxDE", country: "DE", score: 10 },
      { name: "EmmaUK", country: "GB", score: 7 },
      { name: "NoahCA", country: "CA", score: 5 },
      { name: "RinaID", country: "ID", score: 3 }
    ]
  };

  function getCountryMeta(code) {
    return COUNTRIES.find(c => c.code === code) || COUNTRIES[0];
  }

  function detectDefaultLang() {
    try {
      const nav = (navigator.language || "vi").toLowerCase();
      return nav.startsWith("vi") ? "vi" : "en";
    } catch (e) {
      return "vi";
    }
  }

  function defaultData() {
    const defLang = detectDefaultLang();
    return {
      bestClassic: [0, 0, 0],
      bestNormal: 0,
      bestHard: 0,
      totalGames: 0,
      totalClassicLines: 0,
      totalNormalCascades: 0,
      totalHardRings: 0,
      coins: 150,
      isPremium: false,
      matchesSinceAd: 0,
      unlockedAchievements: [],
      unlockedThemes: ["obsidian_neon", "royal_jewel"],
      playerProfile: {
        name: defLang === "vi" ? "Bạn" : "Player",
        country: defLang === "vi" ? "VN" : "US"
      },
      settings: {
        lang: defLang,
        sfx: true,
        music: true,
        weather: true,
        vibration: true,
        voiceTaunt: true,
        classicDifficulty: 1,
        activeTheme: "obsidian_neon"
      },
      lastWeather: null,
      savedLocation: null
    };
  }

  let data = defaultData();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        data = Object.assign(defaultData(), parsed);
        data.settings = Object.assign(defaultData().settings, parsed.settings || {});
        data.playerProfile = Object.assign(defaultData().playerProfile, parsed.playerProfile || {});
      }
    } catch (e) {
      data = defaultData();
    }
    return data;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function reset() {
    data = defaultData();
    save();
  }

  function unlockAchievement(id, onUnlock) {
    if (data.unlockedAchievements.includes(id)) return false;
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if (!def) return false;
    data.unlockedAchievements.push(id);
    data.coins += def.reward;
    if (def.unlockTheme && !data.unlockedThemes.includes(def.unlockTheme)) {
      data.unlockedThemes.push(def.unlockTheme);
    }
    save();
    if (onUnlock) onUnlock(def);
    return true;
  }

  function recordScore(mode, score, diffIdx) {
    let isRecord = false;
    data.totalGames++;
    if (mode === "classic") {
      if (score > (data.bestClassic[diffIdx] || 0)) {
        data.bestClassic[diffIdx] = score;
        isRecord = true;
      }
    } else if (mode === "normal") {
      if (score > data.bestNormal) {
        data.bestNormal = score;
        isRecord = true;
      }
    } else if (mode === "hard") {
      if (score > data.bestHard) {
        data.bestHard = score;
        isRecord = true;
      }
    }
    save();
    return isRecord;
  }

  function getBestClassicOverall() {
    return Math.max(data.bestClassic[0] || 0, data.bestClassic[1] || 0, data.bestClassic[2] || 0);
  }

  function getTopGlobalScore(mode) {
    if (mode === "all") {
      return GLOBAL_BENCHMARKS.classic[0].score + GLOBAL_BENCHMARKS.normal[0].score + GLOBAL_BENCHMARKS.hard[0].score;
    }
    const list = GLOBAL_BENCHMARKS[mode] || GLOBAL_BENCHMARKS.classic;
    return list[0] ? list[0].score : 20;
  }

  function getLeaderboard(mode) {
    const prof = data.playerProfile || { name: "Bạn", country: "VN" };
    let entries = [];
    let myScore = 0;

    if (mode === "all") {
      myScore = getBestClassicOverall() + (data.bestNormal || 0) + (data.bestHard || 0);
      const count = Math.min(GLOBAL_BENCHMARKS.classic.length, GLOBAL_BENCHMARKS.normal.length, GLOBAL_BENCHMARKS.hard.length);
      for (let i = 0; i < count; i++) {
        const ref = GLOBAL_BENCHMARKS.classic[i];
        entries.push({
          name: ref.name,
          country: ref.country,
          score: GLOBAL_BENCHMARKS.classic[i].score + GLOBAL_BENCHMARKS.normal[i].score + GLOBAL_BENCHMARKS.hard[i].score,
          isSelf: false
        });
      }
    } else {
      myScore = mode === "classic" ? getBestClassicOverall() : (mode === "normal" ? (data.bestNormal || 0) : (data.bestHard || 0));
      entries = (GLOBAL_BENCHMARKS[mode] || []).map(e => ({ name: e.name, country: e.country, score: e.score, isSelf: false }));
    }

    const isEn = data.settings && data.settings.lang === "en";
    const defSelfName = isEn ? "Player" : "Bạn";
    const rawName = (prof.name && prof.name.trim()) ? prof.name.trim() : defSelfName;
    const displaySelfName = (rawName === "Bạn" || rawName === "Player") ? defSelfName : rawName;

    entries.push({
      name: displaySelfName,
      country: prof.country || "VN",
      score: myScore,
      isSelf: true
    });

    entries.sort((a, b) => (b.score - a.score) || (a.isSelf ? -1 : 1));
    return entries.map((e, idx) => Object.assign({}, e, { rank: idx + 1 }));
  }

  load();
  return {
    THEMES,
    ACHIEVEMENTS,
    COUNTRIES,
    GLOBAL_BENCHMARKS,
    getCountryMeta,
    getTopGlobalScore,
    getLeaderboard,
    get data() { return data; },
    load,
    save,
    reset,
    unlockAchievement,
    recordScore,
    getBestClassicOverall
  };
})();
