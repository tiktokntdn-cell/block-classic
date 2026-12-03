// Mode-specific Procedural Web Audio Engine
// Includes Thunderous Brick-Shattering BOOM + Falling Rubble Cascade matching Hard.mp4!
window.BlockAudio = (function () {
  let ctx = null;
  let musicInterval = null;
  let rainNode = null;
  let rainGain = null;
  let activeMode = "classic";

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

  function setMode(mode) {
    activeMode = mode;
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

  // Crisp stone/ceramic brick clack impact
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

  // Heavy cinematic BOOM + Brick Shatter Crack + Rain of Falling Broken Bricks (matching Hard.mp4 "đùng đùng gạch bể rớt xuống")
  function playThunderousBrickExplosion(chainCount) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;

    const hits = Math.max(2, Math.min(4, (chainCount || 1) + 1));

    for (let h = 0; h < hits; h++) {
      const startDelay = h * 0.18;
      const t0 = c.currentTime + startDelay;

      // 1. Deep chest-thumping sub-bass "ĐÙNG!" shockwave kick
      playTone(138 - h * 8, 28, 0.42, "sine", 0.42, startDelay);
      playTone(92, 26, 0.36, "sawtooth", 0.18, startDelay);

      // 2. Explosive low-mid debris blast noise (distorted stone burst)
      const blastDur = 0.58;
      const len = Math.floor(c.sampleRate * blastDur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const ch = buf.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const p = i / len;
        const env = Math.pow(1 - p, 2.1);
        const raw = Math.random() * 2 - 1;
        // Sharp crack transient in first 35ms, then heavy rumble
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

    // 3. Cascading rain of falling broken bricks clattering down from mid-air ("gạch bể rớt lạch cạch lốp bốp")
    const rubbleCount = 24;
    for (let i = 0; i < rubbleCount; i++) {
      const fallDelay = 0.08 + Math.random() * 0.85;
      const vol = 0.045 + Math.random() * 0.09 * (1 - fallDelay * 0.6);
      playBrickClack(fallDelay, vol);
      // Secondary bounce on floor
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
      // Punchy brick clear + ascending chord
      playTone(115, 36, 0.22, "sine", 0.24);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, f * 1.02, 0.18, "triangle", 0.11, idx * 0.035);
      });
    } else if (activeMode === "normal") {
      // Sparkling crystal shatter + ascending chime + crisp rubble crackle
      const mult = Math.pow(1.059463, Math.min((combo || 1) * 2, 14));
      [659.25, 987.77, 1318.51].forEach((f, i) => {
        playTone(f * mult, f * mult * 1.01, 0.28, "sine", 0.13, i * 0.025);
      });
      for (let k = 0; k < 8; k++) playBrickClack(0.03 + k * 0.04, 0.06);
    } else {
      // Hard 3D: Full cinematic ĐÙNG ĐÙNG brick explosion + falling rubble shower!
      playThunderousBrickExplosion(combo || 1);
    }
  }

  function playThunder() {
    if (!sfxAllowed() || !window.BlockState.data.settings.weather) return;
    playTone(88, 28, 0.95, "sine", 0.18);
  }

  // Deep mechanical stone heave when a new row/ring rises from underneath
  function playRiseRumble() {
    if (!sfxAllowed()) return;
    playTone(72, 118, 0.24, "triangle", 0.17);
    playTone(55, 42, 0.28, "sine", 0.19, 0.04);
  }

  function playGameOver(isRecord) {
    const notes = isRecord ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 349.23, 261.63];
    notes.forEach((n, i) => playTone(n, n, 0.24, "triangle", 0.11, i * 0.11));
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

  function toggleMusic(enabled) {
    if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
    if (!enabled) return;
    const scale = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63];
    let step = 0;
    musicInterval = setInterval(() => {
      if (!window.BlockState.data.settings.music || !ctx || ctx.state !== "running") return;
      const f = scale[step % scale.length];
      step++;
      playTone(f * 0.5, f * 0.5, 1.3, "sine", 0.025);
    }, 1500);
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
    updateWeatherAmbience,
    toggleMusic
  };
})();
