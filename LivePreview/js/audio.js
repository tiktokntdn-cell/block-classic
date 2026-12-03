// Mode-specific Procedural Web Audio Engine (Zero external MP3/WAV dependencies, works 100% offline)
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

  function playTone(freqStart, freqEnd, dur, type, vol) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freqStart, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), c.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.14, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  function playMove() {
    if (activeMode === "classic") playTone(520, 360, 0.055, "square", 0.06);
    else if (activeMode === "normal") playTone(360, 620, 0.06, "sine", 0.10);
    else playMahjongClack();
  }

  function playRotate() {
    if (activeMode === "hard") playMahjongClack();
    else playTone(620, 880, 0.075, "triangle", 0.09);
  }

  function playLand() {
    if (activeMode === "hard") playMahjongClack();
    else if (activeMode === "normal") playTone(260, 180, 0.07, "sine", 0.12);
    else playTone(210, 120, 0.06, "triangle", 0.09);
  }

  function playMahjongClack() {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    // Crisp ceramic ivory tile clack matching Hard.mp4
    playTone(1950, 1420, 0.045, "triangle", 0.13);
    playTone(3450, 2600, 0.03, "sine", 0.07);
  }

  function playBreak(combo) {
    if (!sfxAllowed()) return;
    const c = ensureCtx();
    if (!c) return;
    if (activeMode === "classic") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playTone(f, f * 1.02, 0.18, "triangle", 0.11), idx * 35);
      });
    } else if (activeMode === "normal") {
      // Sparkling ascending crystal chime matching Normal.mp4
      const mult = Math.pow(1.059463, Math.min((combo || 1) * 2, 14));
      [659.25, 987.77, 1318.51].forEach((f, i) => {
        setTimeout(() => playTone(f * mult, f * mult * 1.01, 0.28, "sine", 0.12), i * 25);
      });
    } else {
      // Deep 3D Mahjong ring explosion + tile cascade matching Hard.mp4
      playExplosionNoise(0.48, 0.22);
      playTone(115, 38, 0.36, "sawtooth", 0.18);
      for (let i = 0; i < 4; i++) {
        setTimeout(() => playMahjongClack(), 60 + i * 55);
      }
    }
  }

  function playExplosionNoise(dur, vol) {
    const c = ensureCtx();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-(i / len) * 4.5);
      lp = lp * 0.8 + (Math.random() * 2 - 1) * 0.2;
      ch[i] = lp * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.value = vol || 0.2;
    src.connect(g);
    g.connect(c.destination);
    src.start();
  }

  function playThunder() {
    if (!sfxAllowed() || !window.BlockState.data.settings.weather) return;
    playExplosionNoise(1.1, 0.14);
    playTone(85, 32, 0.8, "sine", 0.12);
  }

  function playGameOver(isRecord) {
    const notes = isRecord ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 349.23, 261.63];
    notes.forEach((n, i) => setTimeout(() => playTone(n, n, 0.24, "triangle", 0.11), i * 110));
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
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f * 0.5;
      g.gain.setValueAtTime(0.028, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 1.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.35);
    }, 1500);
  }

  return {
    ensureCtx,
    setMode,
    playMove,
    playRotate,
    playLand,
    playBreak,
    playThunder,
    playGameOver,
    updateWeatherAmbience,
    toggleMusic
  };
})();
