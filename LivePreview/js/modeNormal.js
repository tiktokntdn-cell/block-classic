// Mode 2: NORMAL (Jewel Cascade) — Directly recreated from reference video Normal.mp4
// Features: 12x20 dark vertical-lined grid, multi-tier vibrant glossy beveled jewel cliffs & canyon valleys,
// crystal shard shatter physics, glowing multi-stage cascade combos & floating score bursts!
window.ModeNormal = (function () {
  const W = 14, H = 22;
  const JEWELS = {
    1: { top: "#7dd3fc", mid: "#0ea5e9", bot: "#0369a1", glow: "#38bdf8" }, // Cyan Sapphire
    2: { top: "#fdba74", mid: "#f97316", bot: "#c2410c", glow: "#fb923c" }, // Amber Orange
    3: { top: "#fde047", mid: "#eab308", bot: "#a16207", glow: "#facc15" }, // Imperial Gold
    4: { top: "#86efac", mid: "#22c55e", bot: "#15803d", glow: "#4ade80" }, // Emerald Green
    5: { top: "#d8b4fe", mid: "#a855f7", bot: "#6b21a8", glow: "#c084fc" }, // Amethyst Violet
    6: { top: "#f9a8d4", mid: "#ec4899", bot: "#9d174d", glow: "#f472b6" }  // Ruby Magenta
  };

  class NormalJewelGame {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.grid = Array.from({ length: H }, () => Array(W).fill(0));
      this.score = 0;
      this.cascades = 0;
      this.rowsCleared = 0;
      this.level = 1;
      this.gameOver = false;
      this.shards = [];
      this.flashRows = [];
      this.popups = [];
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallTimer = 0;
      this.riseTimer = 0;
      this.screenPulse = 0;
      this.dangerWarned = false;

      this.buildMultiTierCanyon();
      this.nextShape = 1 + Math.floor(Math.random() * 7);
      this.nextColor = 1 + Math.floor(Math.random() * 6);
      this.spawnNext();
    }

    getRiseInterval() {
      return Math.max(3.2, 11.0 - (this.level - 1) * 0.85);
    }

    getRiseProgress() {
      const iv = this.getRiseInterval();
      return { remaining: Math.max(0, iv - this.riseTimer), ratio: Math.min(1, this.riseTimer / iv) };
    }

    pushRisingRow() {
      if (this.gameOver) return;
      if (this.grid[H - 1].some(v => v !== 0)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return;
      }
      this.grid.pop();
      const gapStart = 2 + Math.floor(Math.random() * (W - 5));
      const leftCol = 1 + Math.floor(Math.random() * 6);
      const rightCol = 1 + ((leftCol + 2) % 6);
      const row = Array.from({ length: W }, (_, x) => (x === gapStart || x === gapStart + 1) ? 0 : (x < gapStart ? leftCol : rightCol));
      this.grid.unshift(row);

      if (!this.canPlace(this.shape, this.px, this.py, this.rot)) {
        if (this.canPlace(this.shape, this.px, this.py + 1, this.rot)) this.py++;
      }
      if (window.BlockAudio) window.BlockAudio.playRiseRumble();

      const high = this.grid[H - 4].some(v => v !== 0);
      if (high && !this.dangerWarned && window.BlockVoice) {
        this.dangerWarned = true;
        window.BlockVoice.speak("danger", false);
      } else if (!high) {
        this.dangerWarned = false;
      }
    }

    // Sculpt the signature multi-tier colorful jewel cliffs & valleys seen in Normal.mp4
    buildMultiTierCanyon() {
      const palette = [1, 4, 5, 2, 3, 6];
      const center = Math.floor(W / 2);
      for (let y = 0; y < 10; y++) {
        const band = Math.floor(y / 2);
        const leftCol = palette[(band * 2) % palette.length];
        const rightCol = palette[(band * 2 + 3) % palette.length];
        const gapStart = Math.max(2, Math.min(W - 4, center - 1 + (Math.floor(y / 3) % 2)));
        const gapW = (y % 4 === 0) ? 1 : 2;
        for (let x = 0; x < W; x++) {
          if (x >= gapStart && x < gapStart + gapW) this.grid[y][x] = 0;
          else this.grid[y][x] = (x < gapStart) ? leftCol : rightCol;
        }
      }
    }

    canPlace(shape, px, py, rot) {
      const cells = window.ModeClassic.rotateCells(shape, rot);
      for (const [dx, dy] of cells) {
        const x = px + dx, y = py + dy;
        if (x < 0 || x >= W || y < 0 || y >= H) return false;
        if (this.grid[y][x] !== 0) return false;
      }
      return true;
    }

    spawnNext() {
      this.shape = this.nextShape;
      this.color = this.nextColor;
      this.nextShape = 1 + Math.floor(Math.random() * 7);
      this.nextColor = 1 + Math.floor(Math.random() * 6);
      this.px = Math.floor(W / 2) - 1;
      this.py = H - 2;
      this.rot = 0;
      if (!this.canPlace(this.shape, this.px, this.py, this.rot)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return false;
      }
      return true;
    }

    move(dx, dy) {
      if (this.gameOver) return false;
      if (this.canPlace(this.shape, this.px + dx, this.py + dy, this.rot)) {
        this.px += dx;
        this.py += dy;
        if (dx !== 0 && window.BlockAudio) window.BlockAudio.playMove();
        return true;
      }
      return false;
    }

    rotate() {
      if (this.gameOver) return false;
      const nr = (this.rot + 1) % 4;
      for (const kx of [0, -1, 1, -2, 2]) {
        if (this.canPlace(this.shape, this.px + kx, this.py, nr)) {
          this.px += kx;
          this.rot = nr;
          if (window.BlockAudio) window.BlockAudio.playRotate();
          return true;
        }
      }
      return false;
    }

    hardDrop() {
      if (this.gameOver) return;
      while (this.canPlace(this.shape, this.px, this.py - 1, this.rot)) this.py--;
      this.lockAndCascade();
    }

    getGhostY() {
      let y = this.py;
      while (this.canPlace(this.shape, this.px, y - 1, this.rot)) y--;
      return y;
    }

    emitJewelShatter(gx, gy, colorId) {
      const pal = JEWELS[colorId] || JEWELS[1];
      for (let i = 0; i < 9; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 7.5;
        this.shards.push({
          x: gx + 0.5,
          y: gy + 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + 4.5,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 14,
          size: 4 + Math.random() * 5,
          color: i % 3 === 0 ? pal.top : pal.mid,
          glow: pal.glow,
          life: 0.7 + Math.random() * 0.45
        });
      }
    }

    lockAndCascade() {
      for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
        const x = this.px + dx, y = this.py + dy;
        if (y >= 0 && y < H && x >= 0 && x < W) this.grid[y][x] = this.color;
      }
      if (window.BlockAudio) window.BlockAudio.playLand();

      let chain = 0;
      let clearedNow = 0;
      while (true) {
        const full = [];
        for (let y = 0; y < H; y++) {
          if (this.grid[y].every(v => v !== 0)) full.push(y);
        }
        if (full.length === 0) break;

        chain++;
        clearedNow += full.length;
        for (const r of full) {
          this.flashRows.push({ y: r, life: 0.44, maxLife: 0.44 });
          for (let x = 0; x < W; x++) {
            this.emitJewelShatter(x, r, this.grid[r][x]);
          }
        }

        // Collapse cleared rows AND drop ALL leftover upper jewels down smoothly with visible animation!
        const nextGrid = this.grid.filter((_, idx) => !full.includes(idx));
        while (nextGrid.length < H) nextGrid.push(Array(W).fill(0));
        this.grid = nextGrid;

        for (let x = 0; x < W; x++) {
          let writeY = 0;
          for (let readY = 0; readY < H; readY++) {
            if (this.grid[readY][x] !== 0) {
              if (writeY !== readY) {
                const dist = readY - writeY;
                this.grid[writeY][x] = this.grid[readY][x];
                this.grid[readY][x] = 0;
                this.fallOffsets[writeY][x] = Math.max(this.fallOffsets[writeY][x], dist + full.length * 0.5);
              }
              writeY++;
            }
          }
        }

        // 1 cleared row = 1 point!
        const pts = full.length;
        this.score += pts;
        this.popups.push({ text: `+${pts}`, x: W / 2, y: full[0] + 1, life: 1.0 });
        const stepIdx = chain;
        setTimeout(() => { if (window.BlockAudio) window.BlockAudio.playBreak(stepIdx); }, (stepIdx - 1) * 110);
      }

      if (chain > 0) {
        this.cascades += chain;
        this.rowsCleared += clearedNow;
        this.level = 1 + Math.floor(this.rowsCleared / 5);
        this.screenPulse = Math.min(1, 0.35 * chain);
        if (this.cb.onCombo) this.cb.onCombo(chain >= 2 ? `COMBO x${chain}! (+${clearedNow})` : `VỠ HÀNG +${clearedNow}!`);
      }

      if (this.cb.onProgress) this.cb.onProgress(this.score, this.rowsCleared, this.level, chain, clearedNow);
      this.spawnNext();
    }

    update(dt) {
      if (this.screenPulse > 0) this.screenPulse = Math.max(0, this.screenPulse - dt * 3.5);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.fallOffsets[y][x] > 0.001) {
            this.fallOffsets[y][x] = Math.max(0, this.fallOffsets[y][x] - dt * 16.5);
          }
        }
      }
      for (const f of this.flashRows) f.life -= dt;
      this.flashRows = this.flashRows.filter(f => f.life > 0);
      for (const s of this.shards) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 22 * dt;
        s.rot += s.vrot * dt;
        s.life -= dt;
      }
      this.shards = this.shards.filter(s => s.life > 0);

      for (const p of this.popups) {
        p.y += 2.2 * dt;
        p.life -= dt;
      }
      this.popups = this.popups.filter(p => p.life > 0);

      if (this.gameOver) return;
      this.fallTimer += dt;
      const interval = Math.max(0.16, 0.68 - (this.level - 1) * 0.04);
      if (this.fallTimer >= interval) {
        this.fallTimer = 0;
        if (!this.move(0, -1)) this.lockAndCascade();
      }

      this.riseTimer += dt;
      if (this.riseTimer >= this.getRiseInterval()) {
        this.riseTimer = 0;
        this.pushRisingRow();
      }
    }

    drawGlossyJewel(ctx, x, y, sz, colorId, alpha) {
      const pal = JEWELS[colorId] || JEWELS[1];
      const bev = Math.max(3, sz * 0.17);
      ctx.save();
      ctx.globalAlpha = alpha !== undefined ? alpha : 1;

      // Base body
      ctx.fillStyle = pal.mid;
      ctx.fillRect(x + 0.8, y + 0.8, sz - 1.6, sz - 1.6);

      // Top glossy facet
      ctx.fillStyle = pal.top;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + sz - 1, y + 1);
      ctx.lineTo(x + sz - bev, y + bev);
      ctx.lineTo(x + bev, y + bev);
      ctx.closePath();
      ctx.fill();

      // Left bright facet
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + bev, y + bev);
      ctx.lineTo(x + bev, y + sz - bev);
      ctx.lineTo(x + 1, y + sz - 1);
      ctx.closePath();
      ctx.fill();

      // Bottom & right deep shadow facets
      ctx.fillStyle = pal.bot;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + sz - 1);
      ctx.lineTo(x + bev, y + sz - bev);
      ctx.lineTo(x + sz - bev, y + sz - bev);
      ctx.lineTo(x + sz - 1, y + sz - 1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(0,0,0,0.26)";
      ctx.beginPath();
      ctx.moveTo(x + sz - 1, y + 1);
      ctx.lineTo(x + sz - bev, y + bev);
      ctx.lineTo(x + sz - bev, y + sz - bev);
      ctx.lineTo(x + sz - 1, y + sz - 1);
      ctx.closePath();
      ctx.fill();

      // Inner crystal specular highlight dot
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x + bev + 1, y + bev + 1, Math.max(2, (sz - bev * 2) * 0.45), 2.2);

      ctx.restore();
    }

    render(ctx, cw, ch) {
      ctx.clearRect(0, 0, cw, ch);
      const cell = Math.floor(Math.min((cw - 14) / W, (ch - 14) / H));
      const ox = Math.floor((cw - cell * W) / 2);
      const oy = Math.floor((ch - cell * H) / 2);

      // Deep obsidian vertical-stripe background matching Normal.mp4
      ctx.fillStyle = "#0b0d13";
      ctx.fillRect(ox, oy, cell * W, cell * H);
      for (let x = 0; x < W; x++) {
        ctx.fillStyle = x % 2 === 0 ? "rgba(255,255,255,0.024)" : "rgba(0,0,0,0.12)";
        ctx.fillRect(ox + x * cell, oy, cell, cell * H);
      }

      // Placed multi-tier glossy jewel cliffs (with smooth leftover-block gravity animation!)
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.grid[y][x]) {
            const drawY = y + this.fallOffsets[y][x];
            this.drawGlossyJewel(ctx, ox + x * cell, oy + (H - 1 - drawY) * cell, cell, this.grid[y][x], 1);
          }
        }
      }

      // Luminous row-clear flash beam VFX
      for (const f of this.flashRows) {
        const a = Math.max(0, f.life / f.maxLife);
        const ry = oy + (H - 1 - f.y) * cell;
        ctx.save();
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(ox, ry, ox + cell * W, ry);
        grad.addColorStop(0, "rgba(245,158,11,0)");
        grad.addColorStop(0.2, "rgba(255,255,255,0.95)");
        grad.addColorStop(0.5, "rgba(253,224,71,1)");
        grad.addColorStop(0.8, "rgba(255,255,255,0.95)");
        grad.addColorStop(1, "rgba(236,72,153,0)");
        ctx.fillStyle = grad;
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 20;
        ctx.fillRect(ox, ry - 2, cell * W, cell + 4);
        ctx.restore();
      }

      // Active piece + ghost landing guide
      if (!this.gameOver) {
        const gy = this.getGhostY();
        for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
          this.drawGlossyJewel(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (gy + dy)) * cell, cell, this.color, 0.24);
        }
        for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
          this.drawGlossyJewel(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (this.py + dy)) * cell, cell, this.color, 1);
        }
      }

      // Tumbling glowing crystal shards
      for (const s of this.shards) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.translate(ox + s.x * cell, oy + (H - s.y) * cell);
        ctx.rotate(s.rot);
        ctx.shadowColor = s.glow;
        ctx.shadowBlur = 10;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.7, 0);
        ctx.lineTo(0, s.size);
        ctx.lineTo(-s.size * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Floating score popups
      ctx.font = "700 18px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      for (const p of this.popups) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = "#fde047";
        ctx.fillText(p.text, ox + p.x * cell, oy + (H - p.y) * cell);
      }
      ctx.globalAlpha = 1;
    }

    renderNext(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const cells = window.ModeClassic.SHAPES[this.nextShape];
      const sz = 9;
      for (const [dx, dy] of cells) {
        this.drawGlossyJewel(ctx, w / 2 + dx * sz - sz / 2, h / 2 - dy * sz - sz / 2, sz, this.nextColor, 1);
      }
    }
  }

  return { NormalJewelGame };
})();
