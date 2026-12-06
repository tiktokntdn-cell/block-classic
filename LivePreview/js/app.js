// Main UI & Game Loop Orchestrator for BLOCK CLASSIC Live Interactive Preview (10 Screens + Voice Taunts + QA)
(function () {
  const SCREENS = ["splash", "menu", "modes", "gameplay", "pause", "gameover", "achievements", "settings", "themes", "premium", "leaderboard"];
  let currentScreen = "splash";
  let prevScreenBeforeSettings = "menu";
  let activeModeName = "classic";
  let activeGame = null;
  let paused = false;
  let lastSessionLevel = 1;
  let worldRecordCelebrated = false;
  let activeLbTab = "all";

  const gameCanvas = document.getElementById("gameCanvas");
  const gameCtx = gameCanvas.getContext("2d");
  const gameCanvas3D = document.getElementById("gameCanvas3D");
  const nextCanvas = document.getElementById("nextPieceCanvas");
  const nextCtx = nextCanvas.getContext("2d");

  // Update smartphone status bar clock
  function updateClock() {
    const el = document.getElementById("sbClock");
    if (!el) return;
    const now = new Date();
    el.textContent = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  }
  updateClock();
  setInterval(updateClock, 15000);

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
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    const tName = isEn ? def.name : (def.nameVi || def.name);
    if (lbl) lbl.textContent = tName.split(" ").slice(0, 2).join(" ");
  }

  function tr(key, vars) {
    let s = (window.BlockI18n && window.BlockI18n.t(key)) || key;
    if (vars) {
      Object.keys(vars).forEach(k => { s = s.replace("{" + k + "}", vars[k]); });
    }
    return s;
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

    const banner = document.getElementById("menuAdBanner");
    const vipBtn = document.getElementById("menuVipBtn");
    const premSub = document.getElementById("menuPremSub");
    const buyBtn = document.getElementById("btnBuyPremium");
    const devAds = document.getElementById("devAds");

    if (d.isPremium) {
      if (banner) banner.classList.add("hidden");
      if (vipBtn) { vipBtn.classList.add("unlocked"); vipBtn.textContent = "👑 VIP ON"; }
      if (premSub) premSub.textContent = tr("cardPremUnlocked");
      if (buyBtn) { buyBtn.textContent = tr("premBoughtBtn"); buyBtn.disabled = true; }
      if (devAds) devAds.textContent = "Removed (VIP)";
    } else {
      if (banner) banner.classList.remove("hidden");
      if (vipBtn) { vipBtn.classList.remove("unlocked"); vipBtn.textContent = "👑 VIP"; }
      if (premSub) premSub.textContent = tr("cardPremSub");
      if (buyBtn) { buyBtn.textContent = tr("premBuyBtn"); buyBtn.disabled = false; }
      if (devAds) devAds.textContent = "Test Mode";
    }

    document.getElementById("optSfx").checked = d.settings.sfx;
    document.getElementById("optMusic").checked = d.settings.music;
    document.getElementById("optWeather").checked = d.settings.weather;
    document.getElementById("optVibration").checked = d.settings.vibration;
    const vtOpt = document.getElementById("optVoiceTaunt");
    if (vtOpt) vtOpt.checked = d.settings.voiceTaunt !== false;
    const hudVoice = document.getElementById("btnHudVoice");
    if (hudVoice) hudVoice.classList.toggle("active", d.settings.voiceTaunt !== false);
    const hudMusic = document.getElementById("btnHudMusic");
    if (hudMusic) hudMusic.classList.toggle("active", d.settings.music !== false);

    document.querySelectorAll("#classicDiffRow .diff-pill").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.diff) === d.settings.classicDifficulty);
    });

    applyTheme(d.settings.activeTheme);
    renderAchievementsList();
    renderThemesList();
    renderLeaderboard();
    if (window.BlockI18n) window.BlockI18n.applyDOM();
  }
  window.__refreshBlockUI = refreshAllUI;

  function renderLeaderboard() {
    const box = document.getElementById("leaderboardList");
    if (!box) return;
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    const ptsUnit = window.BlockI18n ? window.BlockI18n.t("lbPtsUnit") : "điểm";

    // Populate country selector once
    const sel = document.getElementById("lbCountrySelect");
    const prof = window.BlockState.data.playerProfile || { name: "Bạn", country: "VN" };
    if (sel) {
      if (sel.options.length === 0) {
        window.BlockState.COUNTRIES.forEach(c => {
          const opt = document.createElement("option");
          opt.value = c.code;
          opt.textContent = `${c.flag} ${c.nameVi}`;
          sel.appendChild(opt);
        });
      }
      for (let i = 0; i < sel.options.length; i++) {
        const c = window.BlockState.COUNTRIES[i];
        if (c) sel.options[i].textContent = `${c.flag} ${isEn ? c.nameEn : c.nameVi}`;
      }
      sel.value = prof.country || "VN";
    }
    const nameInput = document.getElementById("lbPlayerName");
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = prof.name || (isEn ? "Player" : "Bạn");
    }

    document.querySelectorAll("#lbTabs .lb-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lbtab === activeLbTab);
    });

    const rows = window.BlockState.getLeaderboard(activeLbTab);
    box.innerHTML = "";
    rows.forEach(row => {
      const cm = window.BlockState.getCountryMeta(row.country);
      const medal = row.rank === 1 ? "👑" : (row.rank === 2 ? "🥈" : (row.rank === 3 ? "🥉" : `#${row.rank}`));
      const el = document.createElement("div");
      el.className = "lb-row" + (row.isSelf ? " lb-self" : "") + (row.rank === 1 ? " lb-top1" : "");
      el.innerHTML = `
        <div class="lb-rank">${medal}</div>
        <div class="lb-flag" title="${isEn ? cm.nameEn : cm.nameVi}">${cm.flag}</div>
        <div class="lb-user">
          <strong>${row.name}${row.isSelf ? (isEn ? " (You)" : " (Bạn)") : ""}</strong>
          <small>${isEn ? cm.nameEn : cm.nameVi}</small>
        </div>
        <div class="lb-score"><strong>${row.score.toLocaleString()}</strong><span>${ptsUnit}</span></div>
      `;
      box.appendChild(el);
    });
  }

  function renderAchievementsList() {
    const box = document.getElementById("achievementsList");
    const unlocked = window.BlockState.data.unlockedAchievements;
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    box.innerHTML = "";
    window.BlockState.ACHIEVEMENTS.forEach(a => {
      const done = unlocked.includes(a.id);
      const card = document.createElement("div");
      card.className = "ach-card" + (done ? " unlocked" : "");
      card.innerHTML = `
        <div>
          <h4>${done ? "✅" : "🔒"} ${isEn && a.titleEn ? a.titleEn : a.title}</h4>
          <p>${isEn && a.descEn ? a.descEn : a.desc}</p>
        </div>
        <div class="ach-reward">+${a.reward} 🪙</div>
      `;
      box.appendChild(card);
    });
  }

  function renderThemesList() {
    const box = document.getElementById("themesList");
    const d = window.BlockState.data;
    const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    const lblActive = tr("themeActive");
    const lblUse = tr("themeUse");
    box.innerHTML = "";
    window.BlockState.THEMES.forEach(t => {
      const owned = d.unlockedThemes.includes(t.id);
      const active = d.settings.activeTheme === t.id;
      const tName = isEn ? t.name : (t.nameVi || t.name);
      const tDesc = isEn ? t.desc : (t.descVi || t.desc);
      const card = document.createElement("div");
      card.className = "theme-card";
      card.innerHTML = `
        <div class="theme-swatch" style="background:${t.grad}"></div>
        <div class="theme-meta">
          <h4>${tName}</h4>
          <p>${tDesc}</p>
        </div>
        <button class="theme-action-btn ${active ? "active" : ""}">
          ${active ? lblActive : (owned ? lblUse : `🔓 ${t.cost} 🪙`)}
        </button>
      `;
      card.querySelector("button").addEventListener("click", () => {
        if (!owned) {
          if (d.coins < t.cost) {
            showToast(tr("toastNeedCoins", { n: t.cost - d.coins }));
            return;
          }
          d.coins -= t.cost;
          d.unlockedThemes.push(t.id);
          showToast(tr("toastUnlockedTheme", { name: tName }));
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
    if (screen === "menu" || screen === "modes" || screen === "achievements" || screen === "themes" || screen === "leaderboard") refreshAllUI();
  }

  let gameCssW = 350, gameCssH = 540;

  function resizeGameCanvas() {
    if (activeModeName === "hard") return;
    const rect = gameCanvas.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.floor(rect.width * dpr);
      const ph = Math.floor(rect.height * dpr);
      if (gameCanvas.width !== pw || gameCanvas.height !== ph) {
        gameCanvas.width = pw;
        gameCanvas.height = ph;
      }
      gameCssW = rect.width;
      gameCssH = rect.height;
      gameCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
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

    // 1. Check #1 World Leaderboard overtake -> GRAND CHAMPION FIREWORKS!
    const top1Score = window.BlockState.getTopGlobalScore(mode);
    if (!worldRecordCelebrated && score > top1Score) {
      worldRecordCelebrated = true;
      if (window.BlockFireworks) window.BlockFireworks.launchChampionRecord(true);
      if (window.BlockVoice) window.BlockVoice.speak("record", true);
    } else if (level > lastSessionLevel) {
      // 2. LEVEL UP across Classic / Normal / Hard 3D -> Booming Fireworks + Hype Fanfare!
      lastSessionLevel = level;
      if (window.BlockFireworks) window.BlockFireworks.launchLevelUp(level);
      if (clearedNow > 0 && window.BlockVoice) window.BlockVoice.announceClear(clearedNow, combo);
    } else if (clearedNow > 0 && window.BlockVoice) {
      // 3. Speak fun female/kid voice on EVERY single cleared row/ring!
      window.BlockVoice.announceClear(clearedNow, combo);
    }
    if (level > lastSessionLevel) lastSessionLevel = level;

    const unlockCb = (def) => {
      const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
      showToast(tr("toastAchUnlock", { title: isEn && def.titleEn ? def.titleEn : def.title, reward: def.reward }));
    };
    if (clearedNow > 0) window.BlockState.unlockAchievement("first_clear", unlockCb);
    if (mode === "classic") {
      if (score >= 15) window.BlockState.unlockAchievement("classic_5k", unlockCb);
      if (window.BlockState.data.settings.classicDifficulty === 2 && score >= 10) {
        window.BlockState.unlockAchievement("classic_hard_master", unlockCb);
      }
    } else if (mode === "normal") {
      if (combo >= 3) window.BlockState.unlockAchievement("normal_cascade_3", unlockCb);
      if (score >= 20) window.BlockState.unlockAchievement("normal_10k", unlockCb);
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
    lastSessionLevel = 1;
    worldRecordCelebrated = false;

    const callbacks = {
      onCombo: showCombo,
      onProgress: (score, units, level, combo, clearedNow) => evaluateProgress(mode, score, units, level, combo, clearedNow),
      onGameOver: (finalScore) => handleGameOver(mode, finalScore)
    };

    const unitLabel = document.getElementById("hudUnitLabel");
    const hardHint = document.getElementById("hardHint");
    const riseBarWrap = document.getElementById("riseBarWrap");

    if (mode === "classic") {
      gameCanvas.classList.remove("hidden");
      gameCanvas3D.classList.add("hidden");
      const diff = window.BlockState.data.settings.classicDifficulty;
      activeGame = new window.ModeClassic.ClassicGame(diff, callbacks);
      unitLabel.textContent = window.BlockI18n ? window.BlockI18n.t("hudLines") : "HÀNG";
      hardHint.classList.add("hidden");
      if (riseBarWrap) riseBarWrap.classList.add("hidden");
      document.getElementById("pauseModeLabel").textContent = `Classic (${[tr("diffEasy"), tr("diffNormal"), tr("diffHard")][diff]})`;
    } else if (mode === "normal") {
      gameCanvas.classList.remove("hidden");
      gameCanvas3D.classList.add("hidden");
      activeGame = new window.ModeNormal.NormalJewelGame(callbacks);
      unitLabel.textContent = window.BlockI18n ? window.BlockI18n.t("hudLines") : "HÀNG";
      hardHint.classList.add("hidden");
      if (riseBarWrap) riseBarWrap.classList.remove("hidden");
      document.getElementById("pauseModeLabel").textContent = tr("pauseNormal");
    } else {
      gameCanvas.classList.add("hidden");
      gameCanvas3D.classList.remove("hidden");
      activeGame = new window.ModeHard3D.Hard3DMahjongTower(callbacks);
      unitLabel.textContent = window.BlockI18n ? window.BlockI18n.t("hudRings") : "VÒNG";
      hardHint.classList.remove("hidden");
      if (riseBarWrap) riseBarWrap.classList.remove("hidden");
      document.getElementById("pauseModeLabel").textContent = tr("pauseHard");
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

    const top1 = window.BlockState.getTopGlobalScore(mode);
    const beatAllRanking = finalScore > top1;
    if (beatAllRanking || (isRecord && finalScore > 0)) {
      if (window.BlockFireworks) window.BlockFireworks.launchChampionRecord(beatAllRanking);
    } else {
      window.BlockAudio.playGameOver(false);
    }
    if (window.BlockVoice) {
      window.BlockVoice.speak(isRecord || beatAllRanking ? "record" : "gameover", true);
    }

    document.getElementById("goFinalScore").textContent = finalScore.toLocaleString();
    document.getElementById("goRecordBadge").classList.toggle("hidden", !isRecord);
    const best = mode === "classic" ? window.BlockState.getBestClassicOverall()
               : (mode === "normal" ? window.BlockState.data.bestNormal : window.BlockState.data.bestHard);
    document.getElementById("goModeBest").textContent = tr("bestLabel") + " " + best.toLocaleString();
    navigateTo("gameover");
    if (window.BlockRateModal) window.BlockRateModal.maybeAutoPrompt(window.BlockState.data.totalGames);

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

  // HUD Music & Voice quick toggles
  const btnHudMusic = document.getElementById("btnHudMusic");
  if (btnHudMusic) {
    btnHudMusic.addEventListener("click", () => {
      const next = !window.BlockState.data.settings.music;
      window.BlockState.data.settings.music = next;
      window.BlockState.save();
      window.BlockAudio.toggleMusic(next);
      refreshAllUI();
      showToast(next ? tr("toastMusicOn") : tr("toastMusicOff"));
    });
  }

  // HUD Voice Taunt quick toggle
  document.getElementById("btnHudVoice").addEventListener("click", () => {
    const next = !(window.BlockState.data.settings.voiceTaunt !== false);
    window.BlockState.data.settings.voiceTaunt = next;
    window.BlockState.save();
    refreshAllUI();
    showToast(next ? tr("toastVoiceOn") : tr("toastVoiceOff"));
  });

  // Toggle PC Test Panel visibility cleanly
  const btnToggleDev = document.getElementById("btnToggleDevPanel");
  const devPanel = document.getElementById("devInspector");
  if (btnToggleDev && devPanel) {
    btnToggleDev.addEventListener("click", () => {
      const hidden = devPanel.classList.toggle("hidden");
      btnToggleDev.textContent = hidden ? "🛠️ Hiện bảng Test PC" : "🛠️ Ẩn bảng Test PC";
    });
  }

  // Trigger live 3-stage sequential Clear -> Fall -> Re-Check cascade demo (Normal & Hard 3D)
  const btnTestCascade = document.getElementById("devTestCascade");
  if (btnTestCascade) {
    btnTestCascade.addEventListener("click", () => {
      window.BlockAudio.ensureCtx();
      if (currentScreen !== "gameplay" || !activeGame || !activeGame.triggerCascadeDemo) {
        startMode("normal");
      }
      if (activeGame && activeGame.triggerCascadeDemo) {
        paused = false;
        activeGame.triggerCascadeDemo();
        showToast(tr("toastCascade"));
      }
    });
  }

  // Test thunderous brick explosion + falling rubble SFX (+ live 3D visual wave if on Hard 3D!)
  const btnTestBoom = document.getElementById("devTestBoom");
  if (btnTestBoom) {
    btnTestBoom.addEventListener("click", () => {
      window.BlockAudio.ensureCtx();
      window.BlockAudio.playThunderousBrickExplosion(3);
      if (activeModeName === "hard" && activeGame && activeGame.queueRingWaveExplosion) {
        activeGame.shake = 0.85;
        const colors = Array.from({ length: window.ModeHard3D.COLS }, (_, i) => 1 + (i % 7));
        activeGame.queueRingWaveExplosion(9, colors, 0);
        activeGame.queueRingWaveExplosion(7, colors, 0.16);
      }
      window.BlockVoice.speak("mega", true);
    });
  }

  // Dev & Settings voice + fireworks test buttons
  document.getElementById("btnTestVoiceLine").addEventListener("click", () => window.BlockVoice.speak("combo", true));
  document.getElementById("devVoiceSingle").addEventListener("click", () => window.BlockVoice.speak("single", true));
  document.getElementById("devVoiceCombo").addEventListener("click", () => window.BlockVoice.speak("combo", true));
  document.getElementById("devVoiceMega").addEventListener("click", () => window.BlockVoice.speak("mega", true));
  document.getElementById("devVoiceOver").addEventListener("click", () => window.BlockVoice.speak("gameover", true));

  const devTestLv = document.getElementById("devTestLevelUp");
  if (devTestLv) {
    devTestLv.addEventListener("click", () => {
      window.BlockAudio.ensureCtx();
      if (window.BlockFireworks) window.BlockFireworks.launchLevelUp(Math.max(2, lastSessionLevel + 1));
    });
  }
  const devTestWr = document.getElementById("devTestWorldRecord");
  if (devTestWr) {
    devTestWr.addEventListener("click", () => {
      window.BlockAudio.ensureCtx();
      if (window.BlockFireworks) window.BlockFireworks.launchChampionRecord(true);
      if (window.BlockVoice) window.BlockVoice.speak("record", true);
    });
  }

  // Leaderboard tabs & Player Profile (Nickname + Country Flag)
  document.querySelectorAll("#lbTabs .lb-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      activeLbTab = btn.dataset.lbtab;
      renderLeaderboard();
    });
  });
  const btnSaveLb = document.getElementById("btnSaveLbProfile");
  if (btnSaveLb) {
    btnSaveLb.addEventListener("click", () => {
      const nEl = document.getElementById("lbPlayerName");
      const cEl = document.getElementById("lbCountrySelect");
      const isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
      window.BlockState.data.playerProfile = {
        name: (nEl && nEl.value.trim()) ? nEl.value.trim().slice(0, 18) : (isEn ? "Player" : "Bạn"),
        country: cEl ? cEl.value : "VN"
      };
      window.BlockState.save();
      renderLeaderboard();
      const cm = window.BlockState.getCountryMeta(window.BlockState.data.playerProfile.country);
      showToast(`${cm.flag} ${window.BlockState.data.playerProfile.name} — ${tr("toastSavedProfile")}`);
    });
  }

  // Touch Controls
  document.getElementById("ctrlLeft").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(-1, 0); });
  document.getElementById("ctrlRight").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(1, 0); });
  document.getElementById("ctrlDown").addEventListener("click", () => { if (activeGame && !paused) activeGame.move(0, -1); });
  document.getElementById("ctrlRotate").addEventListener("click", () => { if (activeGame && !paused) activeGame.rotate(); });
  document.getElementById("ctrlDrop").addEventListener("click", () => { if (activeGame && !paused) activeGame.hardDrop(); });

  // Pointer drag: Orbit 3D Tower in Hard Mode + Swipe/Tap controls directly on board in Classic & Normal!
  let dragging = false, startX = 0, startY = 0, lastX = 0, swipeMoved = false;
  function onBoardDown(e) {
    dragging = true;
    startX = lastX = e.clientX;
    startY = e.clientY;
    swipeMoved = false;
  }
  gameCanvas.addEventListener("pointerdown", onBoardDown);
  gameCanvas3D.addEventListener("pointerdown", onBoardDown);
  window.addEventListener("pointermove", (e) => {
    if (!dragging || currentScreen !== "gameplay" || paused || !activeGame) return;
    const dx = e.clientX - lastX;
    if (activeModeName === "hard" && activeGame.orbitDrag) {
      lastX = e.clientX;
      activeGame.orbitDrag(dx * 0.012);
      if (Math.abs(e.clientX - startX) > 10) swipeMoved = true;
    } else {
      // Responsive horizontal slide for Classic & Normal on iPhone/Android!
      if (Math.abs(dx) >= 26) {
        activeGame.move(dx > 0 ? 1 : -1, 0);
        lastX = e.clientX;
        swipeMoved = true;
      }
    }
  });
  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (currentScreen !== "gameplay" || paused || !activeGame) return;
    const totalDx = e.clientX - startX;
    const totalDy = e.clientY - startY;
    if (activeModeName !== "hard") {
      if (!swipeMoved && totalDy > 58) {
        activeGame.hardDrop();
      } else if (!swipeMoved && Math.hypot(totalDx, totalDy) < 16) {
        activeGame.rotate();
      }
    }
  });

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

  // Language Quick Switcher (Menu top bar + Settings pills)
  const btnQuickLang = document.getElementById("btnQuickLang");
  if (btnQuickLang) {
    btnQuickLang.addEventListener("click", () => {
      if (!window.BlockI18n) return;
      window.BlockI18n.toggleLang();
      showToast(window.BlockI18n.t("langSwitchedToast"));
    });
  }
  document.querySelectorAll(".lang-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!window.BlockI18n) return;
      window.BlockI18n.setLang(btn.dataset.lang, true);
      showToast(window.BlockI18n.t("langSwitchedToast"));
    });
  });

  // Settings & Weather
  document.getElementById("optVoiceTaunt").addEventListener("change", (e) => {
    window.BlockState.data.settings.voiceTaunt = e.target.checked;
    window.BlockState.save();
    refreshAllUI();
  });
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
    window.BlockWeather.notifyUI();
  });
  // Location Picker Modal (tap Weather Pill or Settings button to choose exact area like Nhơn Trạch, Đồng Nai!)
  const locModal = document.getElementById("locationModal");
  const locInput = document.getElementById("locSearchInput");
  const locResults = document.getElementById("locSearchResults");

  function openLocationPicker() {
    if (!locModal) return;
    locModal.classList.remove("hidden");
    if (locResults) { locResults.innerHTML = ""; locResults.classList.add("hidden"); }
    if (locInput) locInput.value = "";
  }
  function closeLocationPicker() {
    if (locModal) locModal.classList.add("hidden");
  }

  document.getElementById("menuWeatherPill").style.cursor = "pointer";
  document.getElementById("menuWeatherPill").addEventListener("click", openLocationPicker);

  const btnCloseLoc = document.getElementById("btnCloseLocModal");
  if (btnCloseLoc) btnCloseLoc.addEventListener("click", closeLocationPicker);

  document.querySelectorAll(".loc-chip").forEach(chip => {
    chip.addEventListener("click", async () => {
      const lat = Number(chip.dataset.lat), lon = Number(chip.dataset.lon), name = chip.dataset.name;
      closeLocationPicker();
      showToast(tr("toastLocFetching", { name }));
      const res = await window.BlockWeather.selectManualLocation(lat, lon, name);
      showToast(`📍 ${res.cityName}: ${res.tempC !== null ? Math.round(res.tempC) + "°C" : res.source}`);
    });
  });

  async function runLocationSearch() {
    if (!locInput || !locResults) return;
    const q = locInput.value.trim();
    if (q.length < 2) { showToast(tr("toastLocShort")); return; }
    locResults.classList.remove("hidden");
    locResults.innerHTML = `<div class="small-note" style="margin:4px 0;">${tr("toastLocSearching")}</div>`;
    const items = await window.BlockWeather.searchLocations(q);
    if (!items.length) {
      locResults.innerHTML = `<div class="small-note" style="margin:4px 0;">${tr("toastLocNotFound")}</div>`;
      return;
    }
    locResults.innerHTML = "";
    items.forEach(item => {
      const b = document.createElement("button");
      b.className = "loc-res-item";
      b.textContent = `📍 ${item.name}${item.country ? " (" + item.country + ")" : ""}`;
      b.addEventListener("click", async () => {
        closeLocationPicker();
        showToast(tr("toastLocFetching", { name: item.name }));
        const res = await window.BlockWeather.selectManualLocation(item.lat, item.lon, item.name);
        showToast(`📍 ${res.cityName}: ${res.tempC !== null ? Math.round(res.tempC) + "°C" : res.source}`);
      });
      locResults.appendChild(b);
    });
  }

  const btnLocSearch = document.getElementById("btnLocSearch");
  if (btnLocSearch) btnLocSearch.addEventListener("click", runLocationSearch);
  if (locInput) locInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runLocationSearch(); });

  const btnLocGps = document.getElementById("btnLocUseGps");
  if (btnLocGps) {
    btnLocGps.addEventListener("click", async () => {
      closeLocationPicker();
      showToast(tr("toastLocGps"));
      const res = await window.BlockWeather.syncAutoRealTime(true);
      showToast(`📍 ${res.cityName}: ${res.tempC !== null ? Math.round(res.tempC) + "°C" : res.source}`);
    });
  }

  document.getElementById("optVibration").addEventListener("change", (e) => {
    window.BlockState.data.settings.vibration = e.target.checked;
    window.BlockState.save();
  });
  const btnBackLiveWeather = document.getElementById("btnBackLiveWeather");
  if (btnBackLiveWeather) {
    btnBackLiveWeather.addEventListener("click", async () => {
      showToast(tr("toastLocLiveBack"));
      const res = await window.BlockWeather.syncAutoRealTime(false);
      showToast(`📍 ${res.cityName}: ${res.tempC !== null ? Math.round(res.tempC) + "°C" : res.source}`);
    });
  }
  document.getElementById("btnSyncWeatherNow").addEventListener("click", openLocationPicker);
  document.querySelectorAll("[data-wpreview]").forEach(btn => {
    btn.addEventListener("click", () => {
      window.BlockWeather.setVisualPreview(Number(btn.dataset.wpreview));
      showToast(tr("toastPreviewW"));
    });
  });
  document.getElementById("btnResetProgress").addEventListener("click", () => {
    window.BlockState.reset();
    refreshAllUI();
    showToast(tr("toastReset"));
  });

  // Monetization
  document.getElementById("btnRewardedAd").addEventListener("click", () => {
    window.BlockState.data.coins += 50;
    window.BlockState.save();
    refreshAllUI();
    showToast(tr("toastAdReward"));
  });
  document.getElementById("btnCloseInterstitial").addEventListener("click", () => {
    document.getElementById("interstitialOverlay").classList.add("hidden");
  });
  document.getElementById("btnBuyPremium").addEventListener("click", () => {
    window.BlockState.data.isPremium = true;
    window.BlockState.data.coins += 500;
    window.BlockState.save();
    refreshAllUI();
    showToast(tr("toastPremBought"));
  });
  document.getElementById("btnRestorePremium").addEventListener("click", () => {
    showToast(window.BlockState.data.isPremium ? tr("toastPremRestored") : tr("toastPremNone"));
  });

  // Runtime QA Self-Test Runner (verifies sequential Clear -> Fall -> Re-Check multi-stage cascade!)
  document.getElementById("btnRunQaSelfTest").addEventListener("click", () => {
    const logs = [];
    const check = (cond, name) => logs.push(`${cond ? "[PASS]" : "[FAIL]"} ${name}`);
    const stepSim = (g, steps) => { for (let i = 0; i < steps; i++) g.update(0.05); };

    check(SCREENS.length === 11, "11 Premium UI screens + Global Leaderboard + Titanium Phone Frame");

    const cTest = new window.ModeClassic.ClassicGame(1, {});
    for (let x = 0; x < 10; x++) cTest.grid[0][x] = 1; // Full row 0
    cTest.grid[1][4] = 0; // Empty hole at (4, 1)
    cTest.grid[2][4] = 3; // Upper block sitting above hole at (4, 2)
    cTest.beginClearRows([0]);
    check(cTest.phase === "CLEARING" && cTest.score === 1, "Mode 1 Classic clears 1 full row = +1 pt");
    stepSim(cTest, 10);
    check(
      cTest.phase === "PLAYING" && cTest.grid[0][4] === 0 && cTest.grid[1][4] === 3 && !cTest.getRiseProgress,
      "Mode 1 Classic pure Tetris: no rising floor & keeps empty hole below upper blocks"
    );

    const nTest = new window.ModeNormal.NormalJewelGame({});
    nTest.triggerCascadeDemo();
    stepSim(nTest, 80);
    check(nTest.score >= 3 && nTest.phase === "PLAYING", "Mode 2 Normal sequential 3-stage jewel cascade (=3 pts)");

    const hTest = new window.ModeHard3D.Hard3DMahjongTower({});
    hTest.triggerCascadeDemo();
    stepSim(hTest, 90);
    check(hTest.score >= 3 && hTest.phase === "PLAYING", "Mode 3 Hard 3D sequential 3-ring drop cascade (=3 pts)");

    const line = window.BlockVoice.announceClear(2, 2);
    check(typeof line === "string" && line.length > 5, "Vietnamese Sassy Voice & Taunt Bubble");
    document.getElementById("qaLog").textContent = logs.join("\n");
  });

  // 60 FPS Render Loop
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
    if (window.BlockFireworks) window.BlockFireworks.render(dt);

    if (currentScreen === "gameplay" && activeGame) {
      if (!paused) activeGame.update(dt);
      if (activeGame.getRiseProgress) {
        const rp = activeGame.getRiseProgress();
        const fill = document.getElementById("riseBarFill");
        const txt = document.getElementById("riseTimerText");
        const wrap = document.getElementById("riseBarWrap");
        if (fill) fill.style.width = (rp.ratio * 100).toFixed(1) + "%";
        if (txt) txt.textContent = rp.remaining.toFixed(1) + "s";
        if (wrap) wrap.classList.toggle("urgent", rp.remaining <= 2.2);
      }
      if (activeModeName === "hard" && activeGame.renderWebGL) {
        const rect = gameCanvas3D.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
          activeGame.renderWebGL(gameCanvas3D, rect.width, rect.height);
        }
      } else {
        resizeGameCanvas();
        activeGame.render(gameCtx, gameCssW, gameCssH);
      }
      if (activeGame.renderNext) activeGame.renderNext(nextCtx, nextCanvas.width, nextCanvas.height);
    }

    requestAnimationFrame(loop);
  }

  window.BlockWeather.init(document.getElementById("weatherCanvas"));
  if (window.BlockFireworks) window.BlockFireworks.init(document.getElementById("fireworksCanvas"));
  if (window.BlockRateModal) {
    window.BlockRateModal.init(showToast);
    const bSetRate = document.getElementById("btnOpenRateFromSettings");
    if (bSetRate) bSetRate.addEventListener("click", () => window.BlockRateModal.open());
    const bDevRate = document.getElementById("devTestRateModal");
    if (bDevRate) bDevRate.addEventListener("click", () => window.BlockRateModal.open());
  }
  refreshAllUI();
  window.BlockAudio.toggleMusic(window.BlockState.data.settings.music);
  window.addEventListener("resize", () => {
    window.BlockWeather.resize();
    if (window.BlockFireworks) window.BlockFireworks.resize();
    resizeGameCanvas();
  });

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
  }, 220);

  requestAnimationFrame(loop);
})();
