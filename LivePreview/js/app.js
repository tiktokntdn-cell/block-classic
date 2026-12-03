// Main UI & Game Loop Orchestrator for BLOCK CLASSIC Live Interactive Preview (10 Screens + QA Self-Check)
(function () {
  const SCREENS = ["splash", "menu", "modes", "gameplay", "pause", "gameover", "achievements", "settings", "themes", "premium"];
  let currentScreen = "splash";
  let prevScreenBeforeSettings = "menu";
  let activeModeName = "classic";
  let activeGame = null;
  let paused = false;

  const gameCanvas = document.getElementById("gameCanvas");
  const gameCtx = gameCanvas.getContext("2d");
  const nextCanvas = document.getElementById("nextPieceCanvas");
  const nextCtx = nextCanvas.getContext("2d");

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toastBanner");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function applyTheme(themeId) {
    document.body.className = "theme-" + themeId;
    const def = window.BlockState.THEMES.find(t => t.id === themeId) || window.BlockState.THEMES[0];
    const lbl = document.getElementById("menuThemeLabel");
    if (lbl) lbl.textContent = def.name.split(" ")[0];
  }

  function refreshAllUI() {
    const d = window.BlockState.data;
    document.getElementById("menuCoins").textContent = d.coins;
    document.getElementById("modesCoins").textContent = d.coins;
    document.getElementById("achCoins").textContent = d.coins;
    document.getElementById("themesCoins").textContent = d.coins;

    document.getElementById("bestClassicVal").textContent = window.BlockState.getBestClassicOverall().toLocaleString();
    document.getElementById("bestNormalVal").textContent = d.bestNormal.toLocaleString();
    document.getElementById("bestHardVal").textContent = d.bestHard.toLocaleString();
    document.getElementById("cardBestClassic").textContent = window.BlockState.getBestClassicOverall().toLocaleString();
    document.getElementById("cardBestNormal").textContent = d.bestNormal.toLocaleString();
    document.getElementById("cardBestHard").textContent = d.bestHard.toLocaleString();
    document.getElementById("menuAchCount").textContent = `${d.unlockedAchievements.length}/${window.BlockState.ACHIEVEMENTS.length}`;

    // Premium & AdMob Banner visibility
    const banner = document.getElementById("menuAdBanner");
    const vipBtn = document.getElementById("menuVipBtn");
    const premSub = document.getElementById("menuPremSub");
    const buyBtn = document.getElementById("btnBuyPremium");
    const devAds = document.getElementById("devAds");

    if (d.isPremium) {
      banner.classList.add("hidden");
      vipBtn.classList.add("unlocked");
      vipBtn.textContent = "👑 VIP ON";
      premSub.textContent = "Active!";
      buyBtn.textContent = "✅ PREMIUM UNLOCKED";
      buyBtn.disabled = true;
      devAds.textContent = "Removed (VIP)";
    } else {
      banner.classList.remove("hidden");
      vipBtn.classList.remove("unlocked");
      vipBtn.textContent = "👑 VIP";
      premSub.textContent = "Remove Ads";
      buyBtn.textContent = "💎 UNLOCK PREMIUM ($2.99 Sandbox)";
      buyBtn.disabled = false;
      devAds.textContent = "Test Mode";
    }

    // Settings checkboxes
    document.getElementById("optSfx").checked = d.settings.sfx;
    document.getElementById("optMusic").checked = d.settings.music;
    document.getElementById("optWeather").checked = d.settings.weather;
    document.getElementById("optVibration").checked = d.settings.vibration;

    // Difficulty pills
    document.querySelectorAll("#classicDiffRow .diff-pill").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.diff) === d.settings.classicDifficulty);
    });

    applyTheme(d.settings.activeTheme);
    renderAchievementsList();
    renderThemesList();
  }

  function renderAchievementsList() {
    const box = document.getElementById("achievementsList");
    const unlocked = window.BlockState.data.unlockedAchievements;
    box.innerHTML = "";
    window.BlockState.ACHIEVEMENTS.forEach(a => {
      const done = unlocked.includes(a.id);
      const card = document.createElement("div");
      card.className = "ach-card" + (done ? " unlocked" : "");
      card.innerHTML = `
        <div>
          <h4>${done ? "✅" : "🔒"} ${a.title}</h4>
          <p>${a.desc}</p>
        </div>
        <div class="ach-reward">+${a.reward} 🪙</div>
      `;
      box.appendChild(card);
    });
  }

  function renderThemesList() {
    const box = document.getElementById("themesList");
    const d = window.BlockState.data;
    box.innerHTML = "";
    window.BlockState.THEMES.forEach(t => {
      const owned = d.unlockedThemes.includes(t.id);
      const active = d.settings.activeTheme === t.id;
      const card = document.createElement("div");
      card.className = "theme-card";
      card.innerHTML = `
        <div class="theme-swatch" style="background:${t.grad}"></div>
        <div class="theme-meta">
          <h4>${t.name}</h4>
          <p>${t.desc}</p>
        </div>
        <button class="theme-action-btn ${active ? "active" : ""}">
          ${active ? "ACTIVE" : (owned ? "SELECT" : `🔓 ${t.cost} 🪙`)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (!owned) {
          if (d.coins < t.cost) {
            showToast(`Need ${t.cost - d.coins} more coins!`);
            return;
          }
          d.coins -= t.cost;
          d.unlockedThemes.push(t.id);
          showToast(`Unlocked ${t.name}!`);
        }
        d.settings.activeTheme = t.id;
        window.BlockState.save();
        refreshAllUI();
      });
      box.appendChild(card);
    });
  }

  function navigateTo(screen) {
    if (!SCREENS.includes(screen)) return;
    if (screen === "settings") prevScreenBeforeSettings = currentScreen === "pause" ? "pause" : "menu";
    if (screen !== "gameplay") paused = true;

    currentScreen = screen;
    SCREENS.forEach(s => {
      const el = document.getElementById("screen-" + s);
      if (!el) return;
      if (s === screen) el.classList.add("active");
      else if (screen === "pause" && s === "gameplay") el.classList.add("active");
      else el.classList.remove("active");
    });
    document.getElementById("devScreen").textContent = screen;
    if (screen === "gameplay") resizeGameCanvas();
    if (screen === "menu" || screen === "modes" || screen === "achievements" || screen === "themes") refreshAllUI();
  }

  function resizeGameCanvas() {
    const rect = gameCanvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      gameCanvas.width = Math.floor(rect.width);
      gameCanvas.height = Math.floor(rect.height);
    }
  }

  function showCombo(text) {
    const el = document.getElementById("comboPopup");
    el.textContent = text;
    el.classList.remove("hidden");
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "popBurst 0.85s ease-out";
    setTimeout(() => el.classList.add("hidden"), 850);
  }

  function evaluateProgress(mode, score, units, level, combo, clearedNow) {
    document.getElementById("hudScore").textContent = score.toLocaleString();
    document.getElementById("hudUnits").textContent = units;
    document.getElementById("hudLevel").textContent = level;

    const unlockCb = (def) => showToast(`🏆 Achievement: ${def.title} (+${def.reward} 🪙)`);
    if (clearedNow > 0) window.BlockState.unlockAchievement("first_clear", unlockCb);
    if (mode === "classic") {
      if (score >= 5000) window.BlockState.unlockAchievement("classic_5k", unlockCb);
      if (window.BlockState.data.settings.classicDifficulty === 2 && score >= 3000) {
        window.BlockState.unlockAchievement("classic_hard_master", unlockCb);
      }
    } else if (mode === "normal") {
      if (combo >= 3) window.BlockState.unlockAchievement("normal_cascade_3", unlockCb);
      if (score >= 10000) window.BlockState.unlockAchievement("normal_10k", unlockCb);
    } else if (mode === "hard") {
      if (clearedNow >= 1) window.BlockState.unlockAchievement("hard_first_ring", unlockCb);
      if (clearedNow >= 2) window.BlockState.unlockAchievement("hard_chain_rings", unlockCb);
      window.BlockState.data.totalHardRings += clearedNow;
      if (window.BlockState.data.totalHardRings >= 10) window.BlockState.unlockAchievement("hard_10_rings", unlockCb);
      window.BlockState.save();
    }
  }

  function startMode(mode) {
    window.BlockAudio.ensureCtx();
    window.BlockAudio.setMode(mode);
    activeModeName = mode;
    paused = false;

    const callbacks = {
      onCombo: showCombo,
      onProgress: (score, units, level, combo, clearedNow) => evaluateProgress(mode, score, units, level, combo, clearedNow),
      onGameOver: (finalScore) => handleGameOver(mode, finalScore)
    };

    const unitLabel = document.getElementById("hudUnitLabel");
    const hardHint = document.getElementById("hardHint");

    if (mode === "classic") {
      const diff = window.BlockState.data.settings.classicDifficulty;
      activeGame = new window.ModeClassic.ClassicGame(diff, callbacks);
      unitLabel.textContent = "LINES";
      hardHint.classList.add("hidden");
      document.getElementById("pauseModeLabel").textContent = `Classic (${["Easy","Normal","Hard"][diff]})`;
    } else if (mode === "normal") {
      activeGame = new window.ModeNormal.NormalJewelGame(callbacks);
      unitLabel.textContent = "ROWS";
      hardHint.classList.add("hidden");
      document.getElementById("pauseModeLabel").textContent = "Normal • Jewel Cascade";
    } else {
      activeGame = new window.ModeHard3D.Hard3DMahjongTower(callbacks);
      unitLabel.textContent = "RINGS";
      hardHint.classList.remove("hidden");
      document.getElementById("pauseModeLabel").textContent = "Hard • 3D Mahjong Tower";
    }

    document.getElementById("hudScore").textContent = "0";
    document.getElementById("hudUnits").textContent = "0";
    document.getElementById("hudLevel").textContent = "1";
    navigateTo("gameplay");
  }

  function handleGameOver(mode, finalScore) {
    const diff = window.BlockState.data.settings.classicDifficulty;
    const isRecord = window.BlockState.recordScore(mode, finalScore, diff);
    if (window.BlockState.data.totalGames >= 10) window.BlockState.unlockAchievement("veteran_10");

    window.BlockAudio.playGameOver(isRecord);
    document.getElementById("goFinalScore").textContent = finalScore.toLocaleString();
    document.getElementById("goRecordBadge").classList.toggle("hidden", !isRecord);
    const best = mode === "classic" ? window.BlockState.getBestClassicOverall()
               : (mode === "normal" ? window.BlockState.data.bestNormal : window.BlockState.data.bestHard);
    document.getElementById("goModeBest").textContent = "Best: " + best.toLocaleString();
    navigateTo("gameover");

    // Interstitial ad check ONLY at GameOver (never during active play!)
    if (!window.BlockState.data.isPremium) {
      window.BlockState.data.matchesSinceAd++;
      if (window.BlockState.data.matchesSinceAd >= 2) {
        window.BlockState.data.matchesSinceAd = 0;
        document.getElementById("interstitialOverlay").classList.remove("hidden");
      }
      window.BlockState.save();
    }
  }

  // Bind UI buttons
  document.querySelectorAll("[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => {
      window.BlockAudio.ensureCtx();
      const target = btn.dataset.nav;
      if (btn.id === "btnSettingsBack") navigateTo(prevScreenBeforeSettings);
      else navigateTo(target);
    });
  });

  document.querySelectorAll("#classicDiffRow .diff-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      window.BlockState.data.settings.classicDifficulty = Number(btn.dataset.diff);
      window.BlockState.save();
      refreshAllUI();
    });
  });

  document.getElementById("launchClassicBtn").addEventListener("click", () => startMode("classic"));
  document.getElementById("launchNormalBtn").addEventListener("click", () => startMode("normal"));
  document.getElementById("launchHardBtn").addEventListener("click", () => startMode("hard"));
  document.getElementById("devQuickClassic").addEventListener("click", () => startMode("classic"));
  document.getElementById("devQuickNormal").addEventListener("click", () => startMode("normal"));
  document.getElementById("devQuickHard").addEventListener("click", () => startMode("hard"));

  document.getElementById("btnPauseGame").addEventListener("click", () => { paused = true; navigateTo("pause"); });
  document.getElementById("btnResume").addEventListener("click", () => { paused = false; navigateTo("gameplay"); });
  document.getElementById("btnRestart").addEventListener("click", () => startMode(activeModeName));
  document.getElementById("btnQuitMenu").addEventListener("click", () => { activeGame = null; navigateTo("menu"); });
  document.getElementById("btnReplay").addEventListener("click", () => startMode(activeModeName));

  // Touch Controls
  document.getElementById("ctrlLeft").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(-1, 0); });
  document.getElementById("ctrlRight").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(1, 0); });
  document.getElementById("ctrlDown").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(0, -1); });
  document.getElementById("ctrlRotate").addEventListener("click", () => { if (activeGame && !paused) activeGame.rotate(); });
  document.getElementById("ctrlDrop").addEventListener("click", () => { if (activeGame && !paused) activeGame.hardDrop(); });

  // Pointer drag to orbit 3D Mahjong Tower smoothly
  let dragging = false, lastX = 0;
  gameCanvas.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging || currentScreen !== "gameplay" || paused) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    if (activeModeName === "hard" && activeGame && activeGame.orbitDrag) {
      activeGame.orbitDrag(dx * 0.012);
    }
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  // Keyboard Controls
  window.addEventListener("keydown", (e) => {
    if (currentScreen !== "gameplay" || paused || !activeGame) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); activeGame.move(-1, 0); }
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); activeGame.move(1, 0); }
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { e.preventDefault(); activeGame.move(0, -1); }
    else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { e.preventDefault(); activeGame.rotate(); }
    else if (e.key === " ") { e.preventDefault(); activeGame.hardDrop(); }
    else if ((e.key === "c" || e.key === "C") && activeGame.hold) { activeGame.hold(); }
    else if (e.key === "Escape") { paused = true; navigateTo("pause"); }
  });

  // Settings & Weather
  document.getElementById("optSfx").addEventListener("change", (e) => {
    window.BlockState.data.settings.sfx = e.target.checked;
    window.BlockState.save();
  });
  document.getElementById("optMusic").addEventListener("change", (e) => {
    window.BlockState.data.settings.music = e.target.checked;
    window.BlockState.save();
    window.BlockAudio.toggleMusic(e.target.checked);
  });
  document.getElementById("optWeather").addEventListener("change", (e) => {
    window.BlockState.data.settings.weather = e.target.checked;
    window.BlockState.save();
  });
  document.getElementById("optVibration").addEventListener("change", (e) => {
    window.BlockState.data.settings.vibration = e.target.checked;
    window.BlockState.save();
  });
  document.getElementById("btnSyncWeatherNow").addEventListener("click", async () => {
    showToast("Querying Open-Meteo real-time weather...");
    const res = await window.BlockWeather.syncWithGeolocation();
    showToast(`Weather: ${res.source}`);
  });
  document.querySelectorAll("[data-wpreview]").forEach(btn => {
    btn.addEventListener("click", () => {
      window.BlockWeather.setVisualPreview(Number(btn.dataset.wpreview));
      showToast("QA Weather Visual Preview Applied");
    });
  });
  document.getElementById("btnResetProgress").addEventListener("click", () => {
    window.BlockState.reset();
    refreshAllUI();
    showToast("Offline save data reset.");
  });

  // Monetization: Rewarded Ad, Interstitial, Premium Sandbox IAP
  document.getElementById("btnRewardedAd").addEventListener("click", () => {
    window.BlockState.data.coins += 50;
    window.BlockState.save();
    refreshAllUI();
    showToast("🎬 Test Rewarded Ad complete: +50 🪙!");
  });
  document.getElementById("btnCloseInterstitial").addEventListener("click", () => {
    document.getElementById("interstitialOverlay").classList.add("hidden");
  });
  document.getElementById("btnBuyPremium").addEventListener("click", () => {
    window.BlockState.data.isPremium = true;
    window.BlockState.data.coins += 500;
    window.BlockState.save();
    refreshAllUI();
    showToast("👑 Premium Unlocked (Sandbox)! All Ads Removed + 500 🪙");
  });
  document.getElementById("btnRestorePremium").addEventListener("click", () => {
    showToast(window.BlockState.data.isPremium ? "Premium restored on this device." : "No prior Premium purchase found.");
  });

  // Runtime QA Self-Test Runner (callable interactively or from browser QA)
  document.getElementById("btnRunQaSelfTest").addEventListener("click", () => {
    const logs = [];
    const check = (cond, name) => logs.push(`${cond ? "[PASS]" : "[FAIL]"} ${name}`);
    check(SCREENS.length === 10, "10 Premium UI screens registered");
    const cTest = new window.ModeClassic.ClassicGame(1, {});
    cTest.move(1, 0); cTest.rotate(); cTest.hardDrop();
    check(cTest.score > 0, "Mode 1 Classic physics & scoring");
    const nTest = new window.ModeNormal.NormalJewelGame({});
    for (let x = 0; x < 12; x++) nTest.grid[0][x] = 1;
    nTest.hardDrop();
    check(nTest.rowsCleared >= 1 && nTest.shards.length > 0, "Mode 2 Normal Jewel shatter & shards");
    const hTest = new window.ModeHard3D.Hard3DMahjongTower({});
    for (let c = 0; c < 24; c++) hTest.occupied[0][c] = true;
    hTest.hardDrop();
    check(hTest.ringsDestroyed >= 1, "Mode 3 Hard 3D Cylinder ring explosion");
    check(typeof localStorage !== "undefined", "Offline localStorage available");
    document.getElementById("qaLog").textContent = logs.join("\n");
  });

  // Main 60 FPS Render Loop
  let lastTime = performance.now();
  let fpsFrames = 0, fpsAccum = 0;

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    fpsFrames++;
    fpsAccum += dt;
    if (fpsAccum >= 0.5) {
      document.getElementById("devFps").textContent = Math.round(fpsFrames / fpsAccum);
      fpsFrames = 0;
      fpsAccum = 0;
    }

    window.BlockWeather.render(dt);

    if (currentScreen === "gameplay" && activeGame) {
      if (!paused) activeGame.update(dt);
      activeGame.render(gameCtx, gameCanvas.width, gameCanvas.height);
      if (activeGame.renderNext) activeGame.renderNext(nextCtx, nextCanvas.width, nextCanvas.height);
    }

    requestAnimationFrame(loop);
  }

  // Boot Sequence
  window.BlockWeather.init(document.getElementById("weatherCanvas"));
  refreshAllUI();
  window.BlockAudio.toggleMusic(window.BlockState.data.settings.music);
  window.addEventListener("resize", () => { window.BlockWeather.resize(); resizeGameCanvas(); });

  // Splash progress animation -> Main Menu
  let prog = 0;
  const splashTimer = setInterval(() => {
    prog += 25;
    document.getElementById("splashBar").style.width = Math.min(100, prog) + "%";
    if (prog >= 100) {
      clearInterval(splashTimer);
      setTimeout(() => {
        if (currentScreen === "splash") navigateTo("menu");
      }, 280);
    }
  }, 240);

  requestAnimationFrame(loop);
})();
