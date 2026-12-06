// Offline persistence, Achievements, Themes, AdMob Test State & Premium IAP mirror of Unity C# SaveSystem
window.BlockState = (function () {
  const STORAGE_KEY = "block_classic_save_v2_1pt";

  const THEMES = [
    { id: "obsidian_neon", name: "Obsidian Neon", desc: "Sleek glassmorphism with cyan & electric violet accents.", cost: 0, grad: "linear-gradient(135deg,#38bdf8,#a855f7)" },
    { id: "royal_jewel", name: "Royal Jewel", desc: "Vibrant gemstone brilliance inspired by Normal Jewel Mode.", cost: 0, grad: "linear-gradient(135deg,#f59e0b,#ec4899)" },
    { id: "jade_temple", name: "Jade Temple", desc: "Imperial ivory & jade ceramics from 3D Mahjong Tower.", cost: 250, grad: "linear-gradient(135deg,#10b981,#ef4444)" },
    { id: "aurora_glass", name: "Aurora Borealis", desc: "Ethereal northern lights with frost crystal reflections.", cost: 450, grad: "linear-gradient(135deg,#2dd4bf,#818cf8)" },
    { id: "solar_gold", name: "Solar Sovereign", desc: "Luxury black-and-gold studio aesthetic for champions.", cost: 750, grad: "linear-gradient(135deg,#fbbf24,#fb7185)" }
  ];

  const ACHIEVEMENTS = [
    { id: "first_clear", title: "Phá Gạch Đầu Tiên", titleEn: "First Clear", desc: "Xóa hàng hoặc phá vòng 3D đầu tiên (1 hàng = 1 điểm).", descEn: "Clear your first row or 3D ring (1 row = 1 pt).", reward: 50 },
    { id: "classic_5k", title: "Cao Thủ Classic", titleEn: "Classic Pro", desc: "Đạt 15 điểm (xóa 15 hàng) ở chế độ Classic.", descEn: "Score 15 pts (15 rows) in Classic mode.", reward: 100 },
    { id: "classic_hard_master", title: "Tốc Độ Ánh Sáng", titleEn: "Speed Master", desc: "Đạt 10 điểm ở Classic độ khó Hard.", descEn: "Score 10 pts in Classic Hard difficulty.", reward: 150 },
    { id: "normal_cascade_3", title: "Chuỗi Đá Quý x3", titleEn: "Jewel Cascade x3", desc: "Tạo chuỗi combo x3 liên hoàn ở chế độ Normal.", descEn: "Trigger a 3x chain cascade in Normal mode.", reward: 120 },
    { id: "normal_10k", title: "Vua Đá Quý", titleEn: "Jewel Monarch", desc: "Đạt 20 điểm ở chế độ Normal Jewel.", descEn: "Score 20 pts in Normal Jewel mode.", reward: 200 },
    { id: "hard_first_ring", title: "Phá Vòng 3D", titleEn: "3D Ring Breaker", desc: "Phá hủy vòng trụ 3D 360° đầu tiên ở Hard 3D.", descEn: "Destroy your first 360° ring in Hard 3D.", reward: 150 },
    { id: "hard_chain_rings", title: "Động Đất Tháp 3D", titleEn: "Tower Quake", desc: "Phá 2+ vòng cùng lúc (+Chủ đề Jade Temple).", descEn: "Destroy 2+ rings at once (+Jade Temple theme).", reward: 250, unlockTheme: "jade_temple" },
    { id: "hard_10_rings", title: "Bậc Thầy Tháp 3D", titleEn: "3D Tower Master", desc: "Phá tổng cộng 10 vòng trụ 3D.", descEn: "Destroy 10 total 3D tower rings.", reward: 300 },
    { id: "weather_sync", title: "Thợ Săn Thời Tiết", titleEn: "Weather Hunter", desc: "Đồng bộ thời tiết thực tế từ Open-Meteo.", descEn: "Sync live real-time weather via Open-Meteo.", reward: 75 },
    { id: "veteran_10", title: "Chiến Binh Bền Bỉ", titleEn: "Dedicated Player", desc: "Hoàn thành 10 ván chơi.", descEn: "Complete 10 total matches.", reward: 200 }
  ];

  function detectDefaultLang() {
    try {
      const nav = (navigator.language || "vi").toLowerCase();
      return nav.startsWith("vi") ? "vi" : "en";
    } catch (e) {
      return "vi";
    }
  }

  function defaultData() {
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
      settings: {
        lang: detectDefaultLang(),
        sfx: true,
        music: true,
        weather: true,
        vibration: true,
        voiceTaunt: true,
        classicDifficulty: 1,
        activeTheme: "obsidian_neon"
      },
      lastWeather: null,
      savedLocation: null // { lat, lon, name } when user selects a specific area (e.g. Nhơn Trạch, Đồng Nai)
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

  load();
  return {
    THEMES,
    ACHIEVEMENTS,
    get data() { return data; },
    load,
    save,
    reset,
    unlockAchievement,
    recordScore,
    getBestClassicOverall
  };
})();
