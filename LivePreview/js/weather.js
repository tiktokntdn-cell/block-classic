// Real-Time Weather System powered by Open-Meteo (with honest Cached Offline & Default Fallback handling)
// Drives BOTH rich animated sky scenery (sunbeams, parallax clouds, rain splashes, jagged forked lightning, shooting stars)
// AND live weather-reactive UI themes + mood banner across the entire game!
window.BlockWeather = (function () {
  const NAMES_VI = ["Trời Nắng", "Nhiều Mây", "Trời Mưa", "Mưa Lớn", "Giông Bão", "Đêm Sao"];
  const CLASSES = ["weather-sunny", "weather-cloudy", "weather-rain", "weather-heavyrain", "weather-thunderstorm", "weather-night"];
  const ICONS = ["☀️", "☁️", "🌧️", "⛈️", "⚡", "🌙"];
  const MOODS = [
    "☀️ Nắng rực rỡ — Xếp gạch lấy năng lượng thôi!",
    "☁️ Trời dịu mát nhiều mây — Phá kỷ lục cực êm!",
    "🌧️ Ngoài trời đang mưa — Chơi game nghe tiếng mưa siêu chill!",
    "⛈️ Mưa rơi tầm tã — Ở nhà nổ tháp 3D cho ấm tay!",
    "⚡ Sấm chớp giông bão — Combo nổ banh nóc luôn!",
    "🌙 Đêm sao lung linh — Thư giãn vài ván trước khi ngủ!"
  ];

  let current = {
    condition: 0,
    source: "Mặc định Offline",
    tempC: null,
    label: "Mặc định theo giờ máy"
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

  function mapWmo(code, isDay) {
    if (code >= 95) return 4;
    if (code === 65 || code === 67 || code === 82) return 3;
    if ((code >= 51 && code <= 63) || code === 66 || code === 80 || code === 81) return 2;
    if (!isDay) return 5;
    if (code === 2 || code === 3 || code === 45 || code === 48) return 1;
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

    // Load cached real Open-Meteo reading or honest local-clock default (never fabricates live data)
    const saved = window.BlockState.data.lastWeather;
    if (saved && typeof saved.condition === "number") {
      current = {
        condition: saved.condition,
        source: "Lưu Offline",
        tempC: saved.tempC,
        label: saved.label || "Vị trí gần nhất"
      };
    } else {
      const hr = new Date().getHours();
      const night = hr < 6 || hr >= 19;
      current = {
        condition: night ? 5 : 0,
        source: "Mặc định Offline",
        tempC: null,
        label: night ? "Ban đêm (giờ máy)" : "Ban ngày (giờ máy)"
      };
    }

    notifyUI();
    // Auto-attempt real Open-Meteo sync silently if online & permission already granted
    trySilentAutoSync();
  }

  function trySilentAutoSync() {
    if (!navigator.onLine || !navigator.permissions || !navigator.geolocation) return;
    navigator.permissions.query({ name: "geolocation" }).then((perm) => {
      if (perm.state === "granted") syncWithGeolocation();
    }).catch(() => {});
  }

  function resize() {
    if (!canvas) return;
    canvas.width = canvas.clientWidth || 376;
    canvas.height = canvas.clientHeight || 796;
  }

  async function fetchRealOpenMeteo(lat, lon, label) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,weather_code,is_day&timezone=auto`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Open-Meteo HTTP " + resp.status);
    const json = await resp.json();
    if (!json || !json.current) throw new Error("Invalid Open-Meteo payload");
    const cond = mapWmo(json.current.weather_code, json.current.is_day === 1);
    current = {
      condition: cond,
      source: "Open-Meteo Thực",
      tempC: json.current.temperature_2m,
      label: label || "GPS thực tế"
    };
    window.BlockState.data.lastWeather = {
      condition: cond,
      tempC: current.tempC,
      label: current.label,
      updatedAt: Date.now()
    };
    window.BlockState.save();
    window.BlockState.unlockAchievement("weather_sync");
    notifyUI();
    return current;
  }

  function syncWithGeolocation() {
    return new Promise((resolve) => {
      if (!navigator.onLine) {
        notifyUI();
        resolve(current);
        return;
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            try {
              const res = await fetchRealOpenMeteo(pos.coords.latitude, pos.coords.longitude, "GPS thực tế");
              resolve(res);
            } catch (e) {
              resolve(current);
            }
          },
          () => {
            notifyUI();
            resolve(current);
          },
          { timeout: 6000 }
        );
      } else {
        resolve(current);
      }
    });
  }

  function setVisualPreview(condIndex) {
    current = {
      condition: condIndex,
      source: "Xem thử giao diện",
      tempC: null,
      label: NAMES_VI[condIndex]
    };
    if (condIndex === 4) {
      nextLightning = 0.25; // Immediate dramatic lightning bolt on Storm preview!
    }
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

  function notifyUI() {
    const iconEl = document.getElementById("wIcon");
    const mainEl = document.getElementById("wMain");
    const srcEl = document.getElementById("wSrc");
    const moodEl = document.getElementById("weatherMoodBanner");
    const setSrc = document.getElementById("settingsWeatherSource");
    const setDesc = document.getElementById("settingsWeatherDesc");
    const devW = document.getElementById("devWeather");
    const frame = document.getElementById("phoneFrame");

    // Apply live weather-reactive theme class directly to phoneFrame so the ENTIRE UI palette adapts smoothly!
    if (frame) {
      CLASSES.forEach(cls => frame.classList.remove(cls));
      if (window.BlockState.data.settings.weather) {
        frame.classList.add(CLASSES[current.condition]);
      }
    }

    const tempStr = current.tempC !== null ? ` • ${Math.round(current.tempC)}°C` : "";
    if (iconEl) iconEl.textContent = ICONS[current.condition];
    if (mainEl) mainEl.textContent = NAMES_VI[current.condition] + tempStr;
    if (srcEl) srcEl.textContent = current.source;
    if (moodEl) moodEl.textContent = MOODS[current.condition];
    if (setSrc) setSrc.textContent = current.source;
    if (setDesc) setDesc.textContent = `${NAMES_VI[current.condition]}${tempStr} • Nguồn: ${current.source} (${current.label})`;
    if (devW) devW.textContent = `${NAMES_VI[current.condition]} (${current.source})`;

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

    // 1. Rich Full-Screen Dynamic Sky Atmosphere
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (c === 0) {
      // Sunlit vibrant azure-gold horizon
      grad.addColorStop(0, "rgba(14, 116, 184, 0.44)");
      grad.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
      grad.addColorStop(1, "rgba(245, 158, 11, 0.22)");
    } else if (c === 1) {
      // Dreamy silver-lavender cloudy mist
      grad.addColorStop(0, "rgba(100, 116, 139, 0.34)");
      grad.addColorStop(0.6, "rgba(71, 85, 105, 0.16)");
      grad.addColorStop(1, "rgba(30, 41, 59, 0.24)");
    } else if (c === 2) {
      // Cool teal-sapphire rain
      grad.addColorStop(0, "rgba(14, 58, 99, 0.48)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0.28)");
    } else if (c === 3) {
      // Deep torrential storm cobalt
      grad.addColorStop(0, "rgba(15, 23, 58, 0.62)");
      grad.addColorStop(1, "rgba(7, 13, 30, 0.42)");
    } else if (c === 4) {
      // Electric violet thunderstorm
      grad.addColorStop(0, "rgba(30, 15, 65, 0.68)");
      grad.addColorStop(1, "rgba(10, 8, 26, 0.50)");
    } else {
      // Deep starry midnight cosmos with aurora shimmer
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
        ray.addColorStop(0, "rgba(253, 224, 71, 0.20)");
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
      sunGrad.addColorStop(0, "rgba(254, 249, 195, 0.82)");
      sunGrad.addColorStop(0.28, "rgba(251, 191, 36, 0.36)");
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

    // 3. NIGHT: Crescent Moon + Twinkling Stars + Shooting Stars + Subtle Aurora Ribbon
    if (c === 5) {
      // Soft Aurora Borealis ribbon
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

      // Crescent Moon with soft glow halo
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

      // Occasional Shooting Star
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

    // 4. CLOUDS: Multi-Layer Parallax Volumetric Puffs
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

    // 5. RAIN / HEAVY RAIN / THUNDERSTORM: Slanted Glistening Rain + Bottom Splash Ripples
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

    // 6. THUNDERSTORM: Jagged Forked Lightning Bolts + Sky Flash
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

  return { init, resize, syncWithGeolocation, fetchRealOpenMeteo, setVisualPreview, notifyUI, render, get current() { return current; } };
})();
