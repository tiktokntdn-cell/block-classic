// Full-Screen Celebratory Fireworks & Banner Engine (Level-Up & #1 World Record Celebration!)
window.BlockFireworks = (function () {
  let canvas = null;
  let ctx = null;
  let rockets = [];
  let sparks = [];
  let confetti = [];
  let bannerTimer = null;
  let queuedTimers = [];

  const PALETTES = [
    ["#fde047", "#f59e0b", "#ffffff"],
    ["#38bdf8", "#818cf8", "#e0f2fe"],
    ["#f472b6", "#ec4899", "#fbcfe8"],
    ["#34d399", "#10b981", "#d1fae5"],
    ["#fb923c", "#ef4444", "#fef08a"],
    ["#c084fc", "#a855f7", "#f3e8ff"]
  ];

  function init(el) {
    canvas = el;
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
  }

  function resize() {
    if (!canvas) return;
    canvas.width = canvas.clientWidth || 376;
    canvas.height = canvas.clientHeight || 796;
  }

  function spawnRocket(targetXRatio, targetYRatio, isGrand) {
    if (!canvas) return;
    const w = canvas.width || 376;
    const h = canvas.height || 796;
    const tx = w * (targetXRatio !== undefined ? targetXRatio : (0.18 + Math.random() * 0.64));
    const ty = h * (targetYRatio !== undefined ? targetYRatio : (0.16 + Math.random() * 0.34));
    const sx = tx + (Math.random() - 0.5) * 70;
    const sy = h + 10;
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const dur = 0.36 + Math.random() * 0.16;
    rockets.push({
      x: sx, y: sy,
      vx: (tx - sx) / dur,
      vy: (ty - sy) / dur,
      tx, ty,
      life: dur,
      color: pal[0],
      palette: pal,
      isGrand: !!isGrand,
      trail: []
    });
  }

  function explode(x, y, palette, isGrand) {
    const count = isGrand ? 64 : 44;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const spd = (isGrand ? 115 : 88) + Math.random() * (isGrand ? 175 : 135);
      const col = palette[i % palette.length];
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: col,
        size: (isGrand ? 3.2 : 2.6) + Math.random() * 2.2,
        life: 0.78 + Math.random() * 0.55,
        maxLife: 1.33,
        twinkle: Math.random() > 0.45
      });
    }
    // Inner glittering golden core
    for (let k = 0; k < 14; k++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      sparks.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: "#ffffff",
        size: 2.2,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
        twinkle: true
      });
    }
    // Colorful confetti strips drifting down
    const confCount = isGrand ? 18 : 10;
    for (let c = 0; c < confCount; c++) {
      confetti.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 90,
        vy: -30 - Math.random() * 60,
        rot: Math.random() * 6.28,
        vrot: (Math.random() - 0.5) * 10,
        w: 6 + Math.random() * 4,
        h: 3.5 + Math.random() * 2.5,
        color: palette[c % palette.length],
        life: 1.8 + Math.random() * 0.9
      });
    }
    if (window.BlockAudio && window.BlockAudio.playFireworkBoom) {
      window.BlockAudio.playFireworkBoom(isGrand ? 1.25 : 0.95);
    }
  }

  function showBanner(title, sub, isChampion) {
    const el = document.getElementById("celebrationBanner");
    if (!el) return;
    el.innerHTML = `<div class="cel-title">${title}</div><div class="cel-sub">${sub}</div>`;
    el.className = "celebration-banner show" + (isChampion ? " champion" : "");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      el.classList.remove("show");
    }, isChampion ? 3600 : 2500);
  }

  function clearQueue() {
    queuedTimers.forEach(t => clearTimeout(t));
    queuedTimers = [];
  }

  function launchLevelUp(level) {
    resize();
    clearQueue();
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    showBanner(
      isEn ? `🎆 LEVEL UP! LVL ${level} 🎆` : `🎆 LÊN CẤP ${level}! 🎆`,
      isEn ? "Awesome! Speed & excitement rising!" : "Đỉnh quá! Tốc độ & phần thưởng tăng lên!",
      false
    );
    if (window.BlockAudio && window.BlockAudio.playLevelUpFanfare) {
      window.BlockAudio.playLevelUpFanfare(false);
    }
    const bursts = [
      [0.26, 0.28, 0],
      [0.74, 0.26, 170],
      [0.50, 0.19, 340],
      [0.32, 0.34, 560],
      [0.68, 0.24, 760]
    ];
    bursts.forEach(([rx, ry, delay]) => {
      queuedTimers.push(setTimeout(() => spawnRocket(rx, ry, false), delay));
    });
  }

  function launchChampionRecord(isWorldRankOne) {
    resize();
    clearQueue();
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    showBanner(
      isWorldRankOne
        ? (isEn ? "👑 #1 WORLD RECORD! 🎆" : "👑 KỶ LỤC #1 HỆ THỐNG! 🎆")
        : (isEn ? "🏆 NEW PERSONAL BEST! 🎆" : "🏆 PHÁ KỶ LỤC MỚI! 🎆"),
      isWorldRankOne
        ? (isEn ? "You conquered the Global Leaderboard!" : "Anh vừa vượt top 1 toàn bộ bảng xếp hạng!")
        : (isEn ? "Unstoppable champion energy!" : "Quá xuất sắc, nổ pháo bông ăn mừng thôi!"),
      true
    );
    if (window.BlockAudio && window.BlockAudio.playLevelUpFanfare) {
      window.BlockAudio.playLevelUpFanfare(true);
    }
    const count = isWorldRankOne ? 10 : 7;
    for (let i = 0; i < count; i++) {
      queuedTimers.push(setTimeout(() => {
        spawnRocket(0.18 + Math.random() * 0.64, 0.14 + Math.random() * 0.32, true);
      }, i * 195));
    }
  }

  function render(dt) {
    if (!ctx || !canvas) return;
    if (rockets.length === 0 && sparks.length === 0 && confetti.length === 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update & draw ascending rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 7) r.trail.shift();
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.life -= dt;

      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      r.trail.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (r.life <= 0) {
        explode(r.x, r.y, r.palette, r.isGrand);
        rockets.splice(i, 1);
      }
    }

    // Update & draw radiant firework sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.965;
      s.vy = s.vy * 0.965 + 150 * dt;
      s.life -= dt;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      const alpha = Math.max(0, Math.min(1, s.life / (s.maxLife * 0.65)));
      if (s.twinkle && Math.random() < 0.22) continue;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.45 + 0.55 * alpha), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Update & draw fluttering confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= 0.985;
      c.vy += 170 * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) {
        confetti.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }
  }

  return { init, resize, launchLevelUp, launchChampionRecord, render };
})();
