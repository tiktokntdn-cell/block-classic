// Mode-specific Procedural Web Audio Engine
// Zero external MP3/WAV bloat (0 KB!) — includes:
// 1. Catchy lightweight Polyphonic Melody Soundtracks per mode (Lead + Bass + Soft Harmony)
// 2. Thunderous Brick-Shattering BOOM + Falling Rubble Cascade SFX
// 3. Auto-unlocks cleanly on first iPhone/Android tap!
window.BlockAudio = (function () {
  let ctx = null;
  let musicTimer = null;
  let musicStep = 0;
  let rainNode = null;
  let rainGain = null;
  let activeMode = "menu";

  // Musical note frequency table (Hz)
  const N = {
    _: 0,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, C6: 1046.50
  };

  // 3 catchy, lightweight procedural melodies (16-step loops, ~125 BPM)
  const TRACKS = {
    // Bright cheerful puzzle melody (Menu & Classic)
    classic: {
      tempoMs: 210,
      lead: [N.E5, N._, N.G5, N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N.G5, N._, N.E5, N.D5, N.C5, N._,
             N.A4, N.C5, N.E5, N._, N.D5, N.F5, N.A5, N.G5, N.E5, N.D5, N.C5, N.D5, N.E5, N._, N.C5, N._],
      bass: [N.C3, N._, N.G3, N._, N.C3, N._, N.G3, N._, N.G3, N._, N.D3, N._, N.C3, N._, N.G3, N._,
             N.F3, N._, N.C3, N._, N.D3, N._, N.G3, N._, N.A3, N._, N.G3, N._, N.C3, N._, N.G3, N._],
      leadType: "triangle"
    },
    // Sparkling crystal kalimba melody (Normal Jewel Cascade)
    normal: {
      tempoMs: 225,
      lead: [N.G5, N.E5, N.C5, N.D5, N.E5, N.G5, N.A5, N._, N.C6, N.A5, N.G5, N.E5, N.D5, N.E5, N.G5, N._,
             N.F5, N.D5, N.A4, N.C5, N.D5, N.F5, N.G5, N._, N.A5, N.G5, N.E5, N.D5, N.C5, N._, N.G4, N._],
      bass: [N.C3, N._, N.E3, N.G3, N.A3, N._, N.E3, N._, N.F3, N._, N.A3, N.C4, N.G3, N._, N.D3, N._,
             N.D3, N._, N.F3, N.A3, N.G3, N._, N.B3, N._, N.A3, N._, N.G3, N._, N.C3, N._, N.G3, N._],
      leadType: "sine"
    },
    // Energetic heroic 3D Tower pentatonic groove (Hard 3D)
    hard: {
      tempoMs: 185,
      lead: [N.A4, N.C5, N.E5, N.G5, N.A5, N._, N.G5, N.E5, N.D5, N.E5, N.G5, N.E5, N.C5, N._, N.A4, N._,
             N.F5, N.E5, N.D5, N.C5, N.D5, N.E5, N.G5, N._, N.A5, N.G5, N.E5, N.D5, N.E5, N._, N.A4, N._],
      bass: [N.A3, N.A3, N.E3, N._, N.A3, N.A3, N.G3, N._, N.F3, N.F3, N.C3, N._, N.G3, N.G3, N.E3, N._,
             N.F3, N.F3, N.C3, N._, N.G3, N.G3, N.D3, N._, N.E3, N.G3, N.A3, N._, N.E3, N._, N.A3, N._],
      leadType: "triangle"
    }
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function sfxAllowed() {
    return window.BlockState && window.BlockState.data.settings.sfx;
  }

  function musicAllowed() {
    return window.BlockState && window.BlockState.data.settings.music;
  }

  function setMode(mode) {
    activeMode = mode || "classic";
    if (musicAllowed()) startMusicLoop();
  }

  function playTone(freqStart, freqEnd, dur, type, vol, delaySec) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delaySec || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.14, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function playMusicNote(freq, dur, type, vol) {
    if (!ctx || ctx.state !== "running" || !freq) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0005, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function startMusicLoop() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (!musicAllowed()) return;

    const track = TRACKS[activeMode] || TRACKS.classic;
    musicStep = 0;

    musicTimer = setInterval(() => {
      if (!musicAllowed() || !ctx || ctx.state !== "running") return;
      const len = track.lead.length;
      const idx = musicStep % len;
      musicStep++;

      const leadF = track.lead[idx];
      const bassF = track.bass[idx];
      if (leadF) {
        playMusicNote(leadF, 0.24, track.leadType, 0.042);
        // Subtle soft octave shimmer on downbeats
        if (idx % 4 === 0) playMusicNote(leadF * 0.5, 0.28, "sine", 0.018);
      }
      if (bassF) {
        playMusicNote(bassF, 0.30, "sine", 0.048);
      }
    }, track.tempoMs);
  }

  function toggleMusic(enabled) {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (enabled) {
      ensureCtx();
      startMusicLoop();
    }
  }

  // Auto-unlock audio & melody on the very first touch/click on iPhone/Android/PC!
  function bindFirstGestureUnlock() {
    const unlock = () => {
      ensureCtx();
      if (musicAllowed() && !musicTimer) startMusicLoop();
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }
  bindFirstGestureUnlock();

  function playMove() {
    if (activeMode === "classic") playTone(520, 360, 0.055, "square", 0.06);
    else if (activeMode === "normal") playTone(360, 620, 0.06, "sine", 0.10);
    else playBrickClack(0, 0.13);
  }

  function playRotate() {
    if (activeMode === "hard") playBrickClack(0, 0.14);
    else playTone(620, 880, 0.075, "triangle", 0.09);
  }

  function playLand() {
    if (activeMode === "hard") {
      playBrickClack(0, 0.18);
      playTone(170, 75, 0.08, "triangle", 0.14);
    } else if (activeMode === "normal") {
      playTone(260, 180, 0.07, "sine", 0.12);
    } else {
      playTone(210, 120, 0.06, "triangle", 0.09);
    }
  }

  function playBrickClack(delaySec, vol) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + (delaySec || 0);
    const baseF = 1250 + Math.random() * 1400;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseF, t0);
    osc.frequency.exponentialRampToValueAtTime(baseF * 0.55, t0 + 0.045);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.055);
  }

  function playThunderousBrickExplosion(chainCount) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    const hits = Math.max(2, Math.min(4, (chainCount || 1) + 1));

    for (let h = 0; h < hits; h++) {
      const startDelay = h * 0.18;
      const t0 = c.currentTime + startDelay;
      playTone(138 - h * 8, 28, 0.42, "sine", 0.42, startDelay);
      playTone(92, 26, 0.36, "sawtooth", 0.18, startDelay);

      const blastDur = 0.58;
      const len = Math.floor(c.sampleRate * blastDur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const p = i / len;
        const env = Math.pow(1 - p, 2.1);
        const raw = Math.random() * 2 - 1;
        lp = lp * (p < 0.06 ? 0.35 : 0.84) + raw * (p < 0.06 ? 0.65 : 0.16);
        ch[i] = Math.tanh(lp * 2.4) * env;
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, t0);
      filter.frequency.exponentialRampToValueAtTime(240, t0 + blastDur);

      const gain = c.createGain();
      gain.gain.setValueAtTime(0.46, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + blastDur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(t0);
    }

    for (let i = 0; i < 24; i++) {
      const fallDelay = 0.08 + Math.random() * 0.85;
      const vol = 0.045 + Math.random() * 0.09 * (1 - fallDelay * 0.6);
      playBrickClack(fallDelay, vol);
      if (i % 2 === 0) {
        playTone(320 + Math.random() * 380, 110, 0.04, "square", vol * 0.45, fallDelay + 0.16);
      }
    }
  }

  function playBreak(combo) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    if (activeMode === "classic") {
      playTone(115, 36, 0.22, "sine", 0.24);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, f * 1.02, 0.18, "triangle", 0.11, idx * 0.035);
      });
    } else if (activeMode === "normal") {
      const mult = Math.pow(1.059463, Math.min((combo || 1) * 2, 14));
      [659.25, 987.77, 1318.51].forEach((f, i) => {
        playTone(f * mult, f * mult * 1.01, 0.28, "sine", 0.13, i * 0.025);
      });
      for (let k = 0; k < 8; k++) playBrickClack(0.03 + k * 0.04, 0.06);
    } else {
      playThunderousBrickExplosion(combo || 1);
    }
  }

  function playRiseRumble() {
    if (!sfxAllowed()) return;
    playTone(72, 118, 0.24, "triangle", 0.17);
    playTone(55, 42, 0.28, "sine", 0.19, 0.04);
  }

  function playThunder() {
    if (!sfxAllowed() || !window.BlockState.data.settings.weather) return;
    playTone(88, 28, 0.95, "sine", 0.18);
  }

  function playGameOver(isRecord) {
    const notes = isRecord ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 349.23, 261.63];
    notes.forEach((n, i) => playTone(n, n, 0.24, "triangle", 0.11, i * 0.11));
  }

  // Deep punchy firework boom ("ĐÙNG!") + sparkling high-frequency crackles
  function playFireworkBoom(intensity) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    const scale = Math.min(1.4, intensity || 1.0);
    const t0 = c.currentTime;

    // 1. Sub-bass thump ("ĐÙNG!")
    playTone(135, 34, 0.34, "sine", 0.36 * scale, 0);
    playTone(92, 28, 0.42, "triangle", 0.22 * scale, 0.02);

    // 2. Band-passed firework explosion pop
    const len = Math.floor(c.sampleRate * 0.36);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, t0);
    filter.frequency.exponentialRampToValueAtTime(180, t0 + 0.34);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.32 * scale, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);

    // 3. Glittering firework crackle sparks
    for (let k = 0; k < 6; k++) {
      const d = 0.06 + Math.random() * 0.24;
      playTone(1400 + Math.random() * 1800, 900, 0.035, "sine", 0.05 * scale, d);
    }
  }

  // Ultra-hype upbeat celebratory fanfare for Level-Up & #1 World Record!
  function playLevelUpFanfare(isGrand) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    // Energetic major arcade victory fanfare (C5-E5-G5-C6 + driving bass pulse!)
    const melody = isGrand
      ? [
          [523.25, 0.00, 0.11], [659.25, 0.10, 0.11], [783.99, 0.20, 0.11], [1046.50, 0.30, 0.24],
          [880.00, 0.52, 0.10], [987.77, 0.62, 0.10], [1046.50, 0.72, 0.14], [1318.51, 0.86, 0.38],
          [1567.98, 1.08, 0.42]
        ]
      : [
          [523.25, 0.00, 0.10], [659.25, 0.09, 0.10], [783.99, 0.18, 0.10],
          [1046.50, 0.27, 0.22], [1318.51, 0.46, 0.34]
        ];

    melody.forEach(([freq, delay, dur]) => {
      playTone(freq, freq * 1.006, dur, "sawtooth", 0.095, delay);
      playTone(freq * 0.5, freq * 0.5, dur, "triangle", 0.13, delay);
      playTone(freq * 2, freq * 2, dur * 0.6, "sine", 0.04, delay + 0.02);
    });

    // Punchy celebratory kick drum pulse!
    const beats = isGrand ? [0, 0.20, 0.40, 0.60, 0.80, 1.05] : [0, 0.18, 0.36, 0.52];
    beats.forEach(d => playTone(120, 40, 0.14, "sine", 0.24, d));
  }

  function updateWeatherAmbience(conditionIndex) {
    const enabled = window.BlockState.data.settings.sfx && window.BlockState.data.settings.weather;
    const rainy = conditionIndex === 2 || conditionIndex === 3 || conditionIndex === 4;
    if (!enabled || !rainy || !ctx) {
      if (rainGain && ctx) rainGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      return;
    }
    if (!rainNode) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        lp = lp * 0.78 + (Math.random() * 2 - 1) * 0.22;
        ch[i] = lp;
      }
      rainNode = ctx.createBufferSource();
      rainNode.buffer = buf;
      rainNode.loop = true;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainNode.connect(rainGain);
      rainGain.connect(ctx.destination);
      rainNode.start();
    }
    rainGain.gain.setTargetAtTime(conditionIndex === 2 ? 0.03 : 0.065, ctx.currentTime, 0.4);
  }

  return {
    ensureCtx,
    setMode,
    playMove,
    playRotate,
    playLand,
    playBreak,
    playThunderousBrickExplosion,
    playRiseRumble,
    playThunder,
    playGameOver,
    playFireworkBoom,
    playLevelUpFanfare,
    updateWeatherAmbience,
    toggleMusic
  };
})();
