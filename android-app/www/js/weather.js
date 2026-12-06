// Real-Time Weather Engine powered by Open-Meteo + Real Location (GPS -> IP Region fallback) + Vietnamese City Name
// Automatically updates on startup, every 5 minutes, and when returning to the app!
// Uses WMO code + real precipitation (mm) + cloud_cover (%) + is_day + local clock so it never falsely shows rain on dry sunny days.
window.BlockWeather = (function () {
  const NAMES_VI = ["Trời Nắng", "Nhiều Mây", "Trời Mưa", "Mưa Lớn", "Giông Bão", "Đêm Sao"];
  const CLASSES = ["weather-sunny", "weather-cloudy", "weather-rain", "weather-heavyrain", "weather-thunderstorm", "weather-night"];
  const ICONS = ["☀️", "☁️", "🌧️", "⛈️", "⚡", "🌙"];
  const MOODS = [
    "☀️ Trời nắng đẹp — Xếp gạch lấy năng lượng thôi!",
    "☁️ Trời nhiều mây dịu mát — Phá kỷ lục cực êm!",
    "🌧️ Khu vực của bạn đang có mưa — Nghe tiếng mưa cực chill!",
    "⛈️ Khu vực đang mưa lớn — Ở nhà nổ tháp 3D cho ấm tay!",
    "⚡ Khu vực đang có giông bão — Combo nổ banh nóc luôn!",
    "🌙 Trời đã tối với bầu trời sao — Thư giãn vài ván nhé!"
  ];

  let current = {
    condition: 0,
    source: "Đang cập nhật...",
    tempC: null,
    precipMm: 0,
    cloudPct: 0,
    cityName: "Đang định vị...",
    updatedTimeStr: "",
    isPreviewOverride: false
  };

  let canvas = null;
  let ctx = null;
  let drops = [];
  let splashes = [];
  let clouds = [];
  let stars = [];
  let motes = [];
  let shootingStars = [];
  let bolts = [];
  let lightningAlpha = 0;
  let nextLightning = 2.6;
  let nextMeteor = 3.2;
  let autoRefreshTimer = null;

  function formatHHMM(dateObj) {
    const d = dateObj || new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  // Accurate tropical-aware mapping using WMO code + real precipitation (mm) + cloud cover (%) + is_day
  function mapRealWeather(code, isDay, precipMm, cloudPct) {
    const p = Number(precipMm) || 0;
    const cl = Number(cloudPct) || 0;

    // 1. Thunderstorm (WMO 95, 96, 99)
    if (code >= 95) return 4;
    // 2. Heavy Rain (WMO 65, 67, 82 or >= 4mm/h)
    if (code === 65 || code === 67 || code === 82 || p >= 4.0) return 3;
    // 3. Real Measurable Rain (WMO 53-63, 66, 80, 81, or precipitation >= 0.4mm)
    // Note: WMO 51 with < 0.4mm trace humidity in tropical zones is treated by cloud cover so dry mornings don't falsely rain!
    if ((code >= 53 && code <= 63) || code === 66 || code === 80 || code === 81 || p >= 0.4) return 2;
    // 4. Nighttime (real sunset/sunrise from Open-Meteo is_day === 0)
    if (!isDay) return 5;
    // 5. Cloudy / Overcast (WMO 2, 3, 45, 48 or high cloud cover >= 65%)
    if (code === 3 || code === 45 || code === 48 || cl >= 65) return 1;
    // 6. Sunny / Bright Day
    return 0;
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    resize();

    for (let i = 0; i < 160; i++) {
      drops.push({ x: Math.random() * 440, y: Math.random() * 840, len: 12 + Math.random() * 18, spd: 380 + Math.random() * 340 });
    }
    for (let i = 0; i < 9; i++) {
      clouds.push({ x: Math.random() * 460, y: 45 + Math.random() * 230, r: 36 + Math.random() * 44, spd: 6 + Math.random() * 14, layer: i % 2 });
    }
    for (let i = 0; i < 85; i++) {
      stars.push({ x: Math.random() * 420, y: Math.random() * 460, r: 0.7 + Math.random() * 1.7, phase: Math.random() * Math.PI * 2 });
    }
    for (let i = 0; i < 36; i++) {
      motes.push({ x: Math.random() * 400, y: Math.random() * 800, r: 1.4 + Math.random() * 2.6, vy: -14 - Math.random() * 22, phase: Math.random() * 6 });
    }

    // Immediate offline-safe state while real-time sync fetches in the background (<1s)
    const saved = window.BlockState.data.lastWeather;
    const now = Date.now();
    const isFreshCache = saved && typeof saved.condition === "number" && saved.updatedAt && (now - saved.updatedAt) < 1000 * 60 * 60 * 3;
    if (isFreshCache) {
      current = {
        condition: saved.condition,
        source: "Lưu Offline",
        tempC: saved.tempC,
        precipMm: saved.precipMm || 0,
        cloudPct: saved.cloudPct || 0,
        cityName: saved.cityName || saved.label || "Vị trí gần nhất",
        updatedTimeStr: saved.updatedTimeStr || "",
        isPreviewOverride: false
      };
    } else {
      const hr = new Date().getHours();
      const night = hr < 6 || hr >= 18;
      current = {
        condition: night ? 5 : 0,
        source: navigator.onLine ? "Đang đồng bộ..." : "Mặc định Offline",
        tempC: null,
        precipMm: 0,
        cloudPct: 0,
        cityName: navigator.onLine ? "Đang lấy vị trí..." : "Chế độ Offline",
        updatedTimeStr: formatHHMM(),
        isPreviewOverride: false
      };
    }

    notifyUI();

    // ALWAYS auto-sync real-time weather on startup if online!
    if (navigator.onLine) {
      syncAutoRealTime(false);
    }

    // Auto-refresh real-time weather every 5 minutes + whenever user returns to app
    if (autoRefreshTimer) clearInterval(autoRefreshTimer);
    autoRefreshTimer = setInterval(() => {
      if (navigator.onLine && !current.isPreviewOverride) {
        syncAutoRealTime(false);
      }
    }, 5 * 60 * 1000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && navigator.onLine && !current.isPreviewOverride) {
        syncAutoRealTime(false);
      }
    });
  }

  function resize() {
    if (!canvas) return;
    canvas.width = canvas.clientWidth || 376;
    canvas.height = canvas.clientHeight || 796;
  }

  async function resolveVietnameseCityName(lat, lon, fallbackName) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&localityLanguage=vi`;
      const res = await fetch(url);
      if (res.ok) {
        const g = await res.json();
        const area = g.locality || g.city || g.principalSubdivision;
        const prov = g.principalSubdivision || g.city;
        if (area && prov && area !== prov) return `${area}, ${prov}`;
        if (prov || area) return prov || area;
      }
    } catch (e) {}
    return fallbackName || "Khu vực hiện tại";
  }

  async function fetchIpRegionCoords() {
    const providers = [
      {
        url: "https://get.geojs.io/v1/ip/geo.json",
        parse: (j) => ({ lat: parseFloat(j.latitude), lon: parseFloat(j.longitude), name: j.city || j.region })
      },
      {
        url: "https://ipwho.is/",
        parse: (j) => ({ lat: parseFloat(j.latitude), lon: parseFloat(j.longitude), name: j.city || j.region })
      }
    ];
    for (const p of providers) {
      try {
        const r = await fetch(p.url);
        if (!r.ok) continue;
        const j = await r.json();
        const parsed = p.parse(j);
        if (!isNaN(parsed.lat) && !isNaN(parsed.lon)) return parsed;
      } catch (e) {}
    }
    return null;
  }

  async function fetchRealOpenMeteo(lat, lon, fallbackCity, sourceTag) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,weather_code,is_day,precipitation,cloud_cover&timezone=auto`;
    const [wResp, viCity] = await Promise.all([
      fetch(url),
      resolveVietnameseCityName(lat, lon, fallbackCity)
    ]);
    if (!wResp.ok) throw new Error("Open-Meteo HTTP " + wResp.status);
    const json = await wResp.json();
    if (!json || !json.current) throw new Error("Invalid Open-Meteo payload");

    const cur = json.current;
    const cond = mapRealWeather(cur.weather_code, cur.is_day === 1, cur.precipitation, cur.cloud_cover);
    const timeStr = formatHHMM();

    current = {
      condition: cond,
      source: sourceTag || "Thời tiết thực",
      tempC: cur.temperature_2m,
      precipMm: cur.precipitation || 0,
      cloudPct: cur.cloud_cover || 0,
      cityName: viCity,
      updatedTimeStr: timeStr,
      isPreviewOverride: false
    };

    window.BlockState.data.lastWeather = {
      condition: cond,
      tempC: current.tempC,
      precipMm: current.precipMm,
      cloudPct: current.cloudPct,
      cityName: viCity,
      updatedTimeStr: timeStr,
      updatedAt: Date.now()
    };
    window.BlockState.save();
    window.BlockState.unlockAchievement("weather_sync");
    notifyUI();
    return current;
  }

  // Smart real-time sync:
  // 1. If user chose a manual area (e.g. "Nhơn Trạch, Đồng Nai") and didn't explicitly ask for GPS -> ALWAYS fetch real Open-Meteo for their chosen area!
  // 2. If requestExactGps === true -> clear manual pin & ask browser GPS (fallback to IP region).
  // 3. Otherwise -> GPS if already granted, else IP region.
  async function syncAutoRealTime(requestExactGps) {
    if (!navigator.onLine) {
      notifyUI();
      return current;
    }

    current.isPreviewOverride = false;

    const savedLoc = window.BlockState.data.savedLocation;
    if (!requestExactGps && savedLoc && typeof savedLoc.lat === "number" && typeof savedLoc.lon === "number") {
      try {
        return await fetchRealOpenMeteo(savedLoc.lat, savedLoc.lon, savedLoc.name, "Thời tiết thực");
      } catch (e) {}
    }

    if (requestExactGps) {
      window.BlockState.data.savedLocation = null;
      window.BlockState.save();
    }

    const tryGps = () => new Promise((resolve) => {
      if (!navigator.geolocation) { resolve(null); return; }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: false, timeout: 4500, maximumAge: 300000 }
      );
    });

    let coords = null;
    let sourceTag = "Thời tiết thực (Khu vực)";

    if (requestExactGps) {
      coords = await tryGps();
      if (coords) sourceTag = "Thời tiết thực (GPS)";
    } else if (navigator.permissions && navigator.geolocation) {
      try {
        const perm = await navigator.permissions.query({ name: "geolocation" });
        if (perm.state === "granted") {
          coords = await tryGps();
          if (coords) sourceTag = "Thời tiết thực (GPS)";
        }
      } catch (e) {}
    }

    if (!coords) {
      const ipLoc = await fetchIpRegionCoords();
      if (ipLoc) {
        coords = { lat: ipLoc.lat, lon: ipLoc.lon, name: ipLoc.name };
        sourceTag = "Thời tiết thực";
      }
    }

    if (coords) {
      try {
        return await fetchRealOpenMeteo(coords.lat, coords.lon, coords.name, sourceTag);
      } catch (e) {}
    }

    notifyUI();
    return current;
  }

  async function selectManualLocation(lat, lon, displayName) {
    window.BlockState.data.savedLocation = { lat: Number(lat), lon: Number(lon), name: displayName };
    window.BlockState.save();
    current.isPreviewOverride = false;
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${Number(lat).toFixed(4)}&longitude=${Number(lon).toFixed(4)}&current=temperature_2m,weather_code,is_day,precipitation,cloud_cover&timezone=auto`;
      const wResp = await fetch(url);
      if (!wResp.ok) throw new Error("Open-Meteo HTTP " + wResp.status);
      const json = await wResp.json();
      const cur = json.current;
      const cond = mapRealWeather(cur.weather_code, cur.is_day === 1, cur.precipitation, cur.cloud_cover);
      const timeStr = formatHHMM();
      current = {
        condition: cond,
        source: "Thời tiết thực",
        tempC: cur.temperature_2m,
        precipMm: cur.precipitation || 0,
        cloudPct: cur.cloud_cover || 0,
        cityName: displayName,
        updatedTimeStr: timeStr,
        isPreviewOverride: false
      };
      window.BlockState.data.lastWeather = {
        condition: cond,
        tempC: current.tempC,
        precipMm: current.precipMm,
        cloudPct: current.cloudPct,
        cityName: displayName,
        updatedTimeStr: timeStr,
        updatedAt: Date.now()
      };
      window.BlockState.save();
      window.BlockState.unlockAchievement("weather_sync");
      notifyUI();
      return current;
    } catch (e) {
      notifyUI();
      return current;
    }
  }

  async function searchLocations(query) {
    if (!query || query.trim().length < 2) return [];
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=vi&format=json`;
    const r = await fetch(url);
    if (!r.ok) return [];
    const j = await r.json();
    return (j.results || []).map(item => ({
      name: item.admin1 && item.admin1 !== item.name ? `${item.name}, ${item.admin1}` : item.name,
      country: item.country || "",
      lat: item.latitude,
      lon: item.longitude
    }));
  }

  function syncWithGeolocation() {
    return syncAutoRealTime(true);
  }

  function setVisualPreview(condIndex) {
    current = {
      condition: condIndex,
      source: "Xem thử thủ công",
      tempC: current.tempC,
      precipMm: 0,
      cloudPct: 0,
      cityName: current.cityName,
      updatedTimeStr: formatHHMM(),
      isPreviewOverride: true
    };
    if (condIndex === 4) nextLightning = 0.25;
    notifyUI();
  }

  function spawnLightningBolt(w, h) {
    const pts = [];
    let x = w * (0.2 + Math.random() * 0.6);
    let y = 0;
    pts.push({ x, y });
    while (y < h * 0.58) {
      x += (Math.random() - 0.5) * 46;
      y += 22 + Math.random() * 34;
      pts.push({ x, y });
    }
    bolts.push({ pts, alpha: 1.0 });
  }

  function getLocalizedSource(src) {
    if (!window.BlockI18n) return src;
    if (src === "Thời tiết thực (GPS)") return window.BlockI18n.t("wSrcLiveGps");
    if (src === "Thời tiết thực" || src === "Thời tiết thực (Khu vực)") return window.BlockI18n.t("wSrcLive");
    if (src === "Lưu Offline") return window.BlockI18n.t("wSrcOffline");
    if (src === "Xem thử thủ công") return window.BlockI18n.t("wSrcPreview");
    if (src === "Mặc định Offline") return window.BlockI18n.t("wSrcDefault");
    return window.BlockI18n.t("wSrcSyncing");
  }

  function getLocalizedCity(city) {
    if (!window.BlockI18n) return city;
    if (!city || city === "Đang định vị..." || city === "Đang lấy vị trí...") return window.BlockI18n.t("wCityLocating");
    if (city === "Chế độ Offline") return window.BlockI18n.t("wCityOffline");
    if (city === "Khu vực hiện tại" || city === "Vị trí gần nhất") return window.BlockI18n.t("wCityFallback");
    return city;
  }

  function notifyUI() {
    const iconEl = document.getElementById("wIcon");
    const mainEl = document.getElementById("wMain");
    const srcEl = document.getElementById("wSrc");
    const moodEl = document.getElementById("weatherMoodBanner");
    const setSrc = document.getElementById("settingsWeatherSource");
    const setDesc = document.getElementById("settingsWeatherDesc");
    const devW = document.getElementById("devWeather");
    const frame = document.getElementById("phoneFrame");

    if (frame) {
      CLASSES.forEach(cls => frame.classList.remove(cls));
      if (window.BlockState.data.settings.weather) {
        frame.classList.add(CLASSES[current.condition]);
      }
    }

    const lang = window.BlockI18n ? window.BlockI18n.getLang() : "vi";
    const locNames = (window.BlockI18n && window.BlockI18n.t("weatherNames")) || NAMES_VI;
    const locMoods = (window.BlockI18n && window.BlockI18n.t("weatherMoods")) || MOODS;
    const wName = locNames[current.condition] || NAMES_VI[current.condition];
    const wMood = locMoods[current.condition] || MOODS[current.condition];
    const locCity = getLocalizedCity(current.cityName);

    const tempStr = current.tempC !== null && current.tempC !== undefined ? ` ${Math.round(current.tempC)}°C` : "";
    const shortCity = locCity ? locCity.split(",")[0] : "";
    const timeBadge = current.updatedTimeStr ? ` • ${current.updatedTimeStr}` : "";

    if (iconEl) iconEl.textContent = ICONS[current.condition];
    if (mainEl) mainEl.textContent = `${wName}${tempStr}`;
    if (srcEl) srcEl.textContent = current.isPreviewOverride
      ? (lang === "en" ? "Preview • Tap for Live" : "Xem thử • Bấm để về thực tế")
      : `📍 ${shortCity}${timeBadge}`;

    if (moodEl) {
      moodEl.textContent = current.isPreviewOverride
        ? `${wMood} (${lang === "en" ? "Preview" : "Đang xem thử"})`
        : `📍 ${locCity}${tempStr} — ${wMood}`;
    }

    if (setSrc) setSrc.textContent = getLocalizedSource(current.source);
    if (setDesc) {
      setDesc.textContent = lang === "en"
        ? `📍 ${locCity} • ${wName}${tempStr} (Clouds ${current.cloudPct}%, Rain ${current.precipMm}mm) • Updated ${current.updatedTimeStr || "--:--"}`
        : `📍 ${locCity} • ${wName}${tempStr} (Mây ${current.cloudPct}%, Mưa ${current.precipMm}mm) • Cập nhật lúc ${current.updatedTimeStr || "--:--"}`;
    }
    if (devW) devW.textContent = `${wName}${tempStr} (${shortCity})`;

    if (window.BlockAudio) window.BlockAudio.updateWeatherAmbience(current.condition);
  }

  function render(dt) {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!window.BlockState.data.settings.weather) return;
    const c = current.condition;
    const now = performance.now() * 0.001;
    const hr = new Date().getHours();

    // 1. Dynamic Real-Time Sky Gradient (even Sunny shifts subtly between Dawn / Noon / Golden Sunset!)
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (c === 0) {
      if (hr >= 16 && hr < 18) {
        // Golden afternoon sunset tint
        grad.addColorStop(0, "rgba(180, 83, 9, 0.36)");
        grad.addColorStop(0.55, "rgba(249, 115, 22, 0.18)");
        grad.addColorStop(1, "rgba(76, 29, 149, 0.24)");
      } else {
        grad.addColorStop(0, "rgba(14, 116, 184, 0.44)");
        grad.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
        grad.addColorStop(1, "rgba(245, 158, 11, 0.22)");
      }
    } else if (c === 1) {
      grad.addColorStop(0, "rgba(100, 116, 139, 0.34)");
      grad.addColorStop(0.6, "rgba(71, 85, 105, 0.16)");
      grad.addColorStop(1, "rgba(30, 41, 59, 0.24)");
    } else if (c === 2) {
      grad.addColorStop(0, "rgba(14, 58, 99, 0.48)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0.28)");
    } else if (c === 3) {
      grad.addColorStop(0, "rgba(15, 23, 58, 0.62)");
      grad.addColorStop(1, "rgba(7, 13, 30, 0.42)");
    } else if (c === 4) {
      grad.addColorStop(0, "rgba(30, 15, 65, 0.68)");
      grad.addColorStop(1, "rgba(10, 8, 26, 0.50)");
    } else {
      grad.addColorStop(0, "rgba(4, 9, 32, 0.62)");
      grad.addColorStop(0.5, "rgba(24, 24, 72, 0.30)");
      grad.addColorStop(1, "rgba(13, 148, 136, 0.14)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. SUNNY: Rotating Golden God-Rays + Sun Halo + Floating Light Motes
    if (c === 0) {
      const sx = w * 0.84, sy = 94;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(now * 0.08);
      for (let i = 0; i < 10; i++) {
        ctx.rotate((Math.PI * 2) / 10);
        const ray = ctx.createLinearGradient(0, 0, 0, 260);
        ray.addColorStop(0, "rgba(253, 224, 71, 0.22)");
        ray.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(10, 0);
        ctx.lineTo(36, 260);
        ctx.lineTo(-36, 260);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const sunGrad = ctx.createRadialGradient(sx, sy, 8, sx, sy, 135);
      sunGrad.addColorStop(0, "rgba(254, 249, 195, 0.84)");
      sunGrad.addColorStop(0.28, "rgba(251, 191, 36, 0.38)");
      sunGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sx, sy, 135, 0, Math.PI * 2);
      ctx.fill();

      for (const m of motes) {
        m.y += m.vy * dt;
        m.x += Math.sin(now * 1.4 + m.phase) * 10 * dt;
        if (m.y < -10) { m.y = h + 10; m.x = Math.random() * w; }
        ctx.fillStyle = "rgba(254, 240, 138, 0.38)";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. NIGHT: Crescent Moon + Twinkling Stars + Shooting Stars + Aurora
    if (c === 5) {
      ctx.save();
      const aur = ctx.createLinearGradient(0, 80, w, 240);
      aur.addColorStop(0, "rgba(45, 212, 191, 0)");
      aur.addColorStop(0.45, "rgba(45, 212, 191, 0.14)");
      aur.addColorStop(0.75, "rgba(129, 140, 248, 0.16)");
      aur.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = aur;
      ctx.beginPath();
      ctx.moveTo(0, 160 + Math.sin(now) * 14);
      ctx.bezierCurveTo(w * 0.35, 95 + Math.cos(now * 0.8) * 18, w * 0.7, 210 + Math.sin(now * 0.9) * 16, w, 135);
      ctx.lineTo(w, 225);
      ctx.lineTo(0, 240);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (const s of stars) {
        const a = 0.25 + 0.7 * Math.abs(Math.sin(now * 1.8 + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x % w, s.y % (h * 0.62), s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const mx = w * 0.80, my = 104;
      const mHalo = ctx.createRadialGradient(mx, my, 12, mx, my, 68);
      mHalo.addColorStop(0, "rgba(226, 232, 240, 0.36)");
      mHalo.addColorStop(1, "rgba(129, 140, 248, 0)");
      ctx.fillStyle = mHalo;
      ctx.beginPath(); ctx.arc(mx, my, 68, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.arc(mx, my, 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#080f2b";
      ctx.beginPath(); ctx.arc(mx + 8, my - 5, 18, 0, Math.PI * 2); ctx.fill();

      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        shootingStars.push({ x: w * (0.3 + Math.random() * 0.65), y: 50 + Math.random() * 140, vx: -280, vy: 135, life: 0.75 });
        nextMeteor = 3.5 + Math.random() * 4.5;
      }
      for (const ms of shootingStars) {
        ms.x += ms.vx * dt;
        ms.y += ms.vy * dt;
        ms.life -= dt;
        ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0, ms.life).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ms.x, ms.y);
        ctx.lineTo(ms.x - ms.vx * 0.12, ms.y - ms.vy * 0.12);
        ctx.stroke();
      }
      shootingStars = shootingStars.filter(m => m.life > 0);
    }

    // 4. CLOUDS
    if (c === 1 || c === 2 || c === 3 || c === 4) {
      for (const cl of clouds) {
        cl.x += cl.spd * (c >= 3 ? 1.8 : 1.0) * dt;
        if (cl.x - cl.r * 1.5 > w + 40) cl.x = -cl.r * 1.6;
        ctx.fillStyle = c === 4
          ? (cl.layer ? "rgba(76, 29, 149, 0.24)" : "rgba(51, 65, 85, 0.28)")
          : (c === 1 ? "rgba(226, 232, 240, 0.18)" : "rgba(148, 163, 184, 0.18)");
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        ctx.arc(cl.x + cl.r * 0.68, cl.y + 8, cl.r * 0.76, 0, Math.PI * 2);
        ctx.arc(cl.x - cl.r * 0.58, cl.y + 10, cl.r * 0.66, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. RAIN / HEAVY RAIN / THUNDERSTORM
    if (c === 2 || c === 3 || c === 4) {
      const count = c === 2 ? 75 : 155;
      const windX = c === 2 ? -55 : -115;
      ctx.strokeStyle = c === 2 ? "rgba(125, 211, 252, 0.42)" : "rgba(186, 230, 253, 0.58)";
      ctx.lineWidth = c === 2 ? 1.1 : 1.5;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const d = drops[i];
        d.y += d.spd * (c === 2 ? 1.0 : 1.48) * dt;
        d.x += windX * dt;
        if (d.y > h - 18) {
          if (Math.random() < 0.25) splashes.push({ x: d.x, y: h - 20, r: 1.5, alpha: 0.6 });
          d.y = -20;
          d.x = Math.random() * (w + 120);
        }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + windX * 0.032, d.y + d.len);
      }
      ctx.stroke();

      for (const sp of splashes) {
        sp.r += 18 * dt;
        sp.alpha -= 2.0 * dt;
        ctx.strokeStyle = `rgba(186, 230, 253, ${Math.max(0, sp.alpha).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      splashes = splashes.filter(s => s.alpha > 0);
    }

    // 6. THUNDERSTORM LIGHTNING
    if (c === 4) {
      nextLightning -= dt;
      if (nextLightning <= 0) {
        lightningAlpha = 0.58;
        spawnLightningBolt(w, h);
        nextLightning = 3.2 + Math.random() * 5.0;
        if (window.BlockAudio) window.BlockAudio.playThunder();
      }
      for (const b of bolts) {
        b.alpha -= dt * 3.2;
        ctx.save();
        ctx.strokeStyle = `rgba(240, 249, 255, ${Math.max(0, b.alpha).toFixed(2)})`;
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        b.pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
        ctx.stroke();
        ctx.restore();
      }
      bolts = bolts.filter(b => b.alpha > 0);

      if (lightningAlpha > 0) {
        ctx.fillStyle = `rgba(224, 231, 255, ${lightningAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
        lightningAlpha = Math.max(0, lightningAlpha - dt * 3.0);
      }
    }
  }

  return { init, resize, syncAutoRealTime, syncWithGeolocation, selectManualLocation, searchLocations, fetchRealOpenMeteo, setVisualPreview, notifyUI, render, get current() { return current; } };
})();
