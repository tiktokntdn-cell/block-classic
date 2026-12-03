// Real-Time Weather System powered by Open-Meteo (with honest Cached Offline & Default Fallback handling)
window.BlockWeather = (function () {
  const NAMES = ["Sunny", "Cloudy", "Rain", "Heavy Rain", "Thunderstorm", "Clear Night"];
  const ICONS = ["☀️", "☁️", "🌧️", "⛈️", "⚡", "🌙"];

  let current = {
    condition: 0,
    source: "Offline Default", // "Live Open-Meteo" | "Cached Offline" | "Offline Default" | "QA Visual Preview"
    tempC: null,
    label: "Offline Default"
  };

  let canvas = null;
  let ctx = null;
  let drops = [];
  let clouds = [];
  let stars = [];
  let lightningAlpha = 0;
  let nextLightning = 3.5;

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

    for (let i = 0; i < 140; i++) {
      drops.push({ x: Math.random() * 420, y: Math.random() * 840, len: 10 + Math.random() * 14, spd: 320 + Math.random() * 280 });
    }
    for (let i = 0; i < 6; i++) {
      clouds.push({ x: Math.random() * 440, y: 40 + Math.random() * 200, r: 42 + Math.random() * 38, spd: 8 + Math.random() * 12 });
    }
    for (let i = 0; i < 65; i++) {
      stars.push({ x: Math.random() * 420, y: Math.random() * 420, r: 0.7 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2 });
    }

    // Load last cached real weather or neutral time-of-day default (never fabricates live data)
    const saved = window.BlockState.data.lastWeather;
    if (saved && typeof saved.condition === "number") {
      current = {
        condition: saved.condition,
        source: "Cached Offline",
        tempC: saved.tempC,
        label: saved.label || "Last Cached"
      };
    } else {
      const hr = new Date().getHours();
      const night = hr < 6 || hr >= 19;
      current = {
        condition: night ? 5 : 0,
        source: "Offline Default",
        tempC: null,
        label: night ? "Night Default" : "Day Default"
      };
    }

    notifyUI();
  }

  function resize() {
    if (!canvas) return;
    canvas.width = canvas.clientWidth || 396;
    canvas.height = canvas.clientHeight || 820;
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
      source: "Live Open-Meteo",
      tempC: json.current.temperature_2m,
      label: label || "Local GPS"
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
              const res = await fetchRealOpenMeteo(pos.coords.latitude, pos.coords.longitude, "Local GPS");
              resolve(res);
            } catch (e) {
              resolve(current);
            }
          },
          () => {
            // Permission denied or unavailable -> keep honest Cached Offline / Default without faking GPS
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
      source: "QA Visual Preview",
      tempC: null,
      label: NAMES[condIndex] + " Shader"
    };
    notifyUI();
  }

  function notifyUI() {
    const iconEl = document.getElementById("wIcon");
    const mainEl = document.getElementById("wMain");
    const srcEl = document.getElementById("wSrc");
    const setSrc = document.getElementById("settingsWeatherSource");
    const setDesc = document.getElementById("settingsWeatherDesc");
    const devW = document.getElementById("devWeather");

    const tempStr = current.tempC !== null ? ` ${Math.round(current.tempC)}°C` : "";
    if (iconEl) iconEl.textContent = ICONS[current.condition];
    if (mainEl) mainEl.textContent = NAMES[current.condition] + tempStr;
    if (srcEl) srcEl.textContent = current.source;
    if (setSrc) setSrc.textContent = current.source;
    if (setDesc) setDesc.textContent = `${NAMES[current.condition]}${tempStr} • Source: ${current.source} (${current.label})`;
    if (devW) devW.textContent = `${NAMES[current.condition]} (${current.source})`;

    if (window.BlockAudio) window.BlockAudio.updateWeatherAmbience(current.condition);
  }

  function render(dt) {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!window.BlockState.data.settings.weather) return;
    const c = current.condition;

    // Sky tint overlay
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (c === 0) { grad.addColorStop(0, "rgba(251, 191, 36, 0.16)"); grad.addColorStop(1, "rgba(14, 165, 233, 0.03)"); }
    else if (c === 1) { grad.addColorStop(0, "rgba(148, 163, 184, 0.14)"); grad.addColorStop(1, "rgba(15, 23, 42, 0.04)"); }
    else if (c === 2 || c === 3) { grad.addColorStop(0, "rgba(30, 58, 138, 0.26)"); grad.addColorStop(1, "rgba(15, 23, 42, 0.12)"); }
    else if (c === 4) { grad.addColorStop(0, "rgba(17, 24, 39, 0.42)"); grad.addColorStop(1, "rgba(30, 27, 75, 0.20)"); }
    else { grad.addColorStop(0, "rgba(2, 6, 23, 0.45)"); grad.addColorStop(1, "rgba(30, 27, 75, 0.18)"); }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Sunny rays
    if (c === 0) {
      const sunGrad = ctx.createRadialGradient(w * 0.82, 70, 8, w * 0.82, 70, 170);
      sunGrad.addColorStop(0, "rgba(253, 224, 71, 0.36)");
      sunGrad.addColorStop(0.5, "rgba(251, 191, 36, 0.10)");
      sunGrad.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, 260);
    }

    // Night moon + twinkling stars
    if (c === 5) {
      const now = performance.now() * 0.002;
      for (const s of stars) {
        const a = 0.35 + 0.55 * Math.abs(Math.sin(now + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x % w, s.y % (h * 0.55), s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(241, 245, 249, 0.85)";
      ctx.beginPath();
      ctx.arc(w * 0.8, 86, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0b1020";
      ctx.beginPath();
      ctx.arc(w * 0.8 + 8, 80, 19, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting clouds
    if (c === 1 || c === 2 || c === 3 || c === 4) {
      ctx.fillStyle = c === 4 ? "rgba(71, 85, 105, 0.22)" : "rgba(203, 213, 225, 0.14)";
      for (const cl of clouds) {
        cl.x += cl.spd * dt;
        if (cl.x - cl.r > w + 40) cl.x = -cl.r - 40;
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.r, 0, Math.PI * 2);
        ctx.arc(cl.x + cl.r * 0.65, cl.y + 8, cl.r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rain / Heavy Rain / Thunderstorm
    if (c === 2 || c === 3 || c === 4) {
      const count = c === 2 ? 60 : 140;
      ctx.strokeStyle = c === 2 ? "rgba(125, 211, 252, 0.32)" : "rgba(186, 230, 253, 0.48)";
      ctx.lineWidth = c === 2 ? 1 : 1.4;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const d = drops[i];
        d.y += d.spd * (c === 2 ? 1 : 1.45) * dt;
        d.x -= 45 * dt;
        if (d.y > h) { d.y = -20; d.x = Math.random() * (w + 60); }
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + d.len);
      }
      ctx.stroke();
    }

    // Lightning Flash in Thunderstorm
    if (c === 4) {
      nextLightning -= dt;
      if (nextLightning <= 0) {
        lightningAlpha = 0.65;
        nextLightning = 4 + Math.random() * 6;
        if (window.BlockAudio) window.BlockAudio.playThunder();
      }
      if (lightningAlpha > 0) {
        ctx.fillStyle = `rgba(224, 242, 254, ${lightningAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
        lightningAlpha = Math.max(0, lightningAlpha - dt * 2.8);
      }
    }
  }

  return { init, resize, syncWithGeolocation, fetchRealOpenMeteo, setVisualPreview, render, get current() { return current; } };
})();
