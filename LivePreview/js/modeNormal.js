// Mode 2: NORMAL (Jewel Cascade) — Directly recreated from Normal.mp4 with REAL Sequential Cascade!
// Step 1: CLEARING (0.30s) -> Completed jewel row(s) flash & shatter into sparkling crystal shards (+1 pt/row)
// Step 2: FALLING (~0.35s) -> Leftover upper jewel blocks visibly accelerate downward into empty gaps below
// Step 3: RE-CHECK -> If falling blocks complete another row below, repeat CLEARING -> FALLING step-by-step!
window.ModeNormal = (function () {
  const W = 14, H = 22;
  const JEWELS = {
    1: { top: "#7dd3fc", mid: "#0ea5e9", bot: "#0369a1", glow: "#38bdf8" },
    2: { top: "#fdba74", mid: "#f97316", bot: "#c2410c", glow: "#fb923c" },
    3: { top: "#fde047", mid: "#eab308", bot: "#a16207", glow: "#facc15" },
    4: { top: "#86efac", mid: "#22c55e", bot: "#15803d", glow: "#4ade80" },
    5: { top: "#d8b4fe", mid: "#a855f7", bot: "#6b21a8", glow: "#c084fc" },
    6: { top: "#f9a8d4", mid: "#ec4899", bot: "#9d174d", glow: "#f472b6" }
  };

  class NormalJewelGame {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.grid = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallVels = Array.from({ length: H }, () => Array(W).fill(0));
      this.score = 0;
      this.cascades = 0;
      this.rowsCleared = 0;
      this.level = 1;
      this.gameOver = false;
      this.shards = [];
      this.flashRows = [];
      this.popups = [];
      this.fallTimer = 0;
      this.riseTimer = 0;
      this.screenPulse = 0;
      this.dangerWarned = false;

      // Sequential Cascade State Machine: "PLAYING" | "CLEARING" | "FALLING"
      this.phase = "PLAYING";
      this.phaseTimer = 0;
      this.pendingClearRows = [];
      this.chainStep = 0;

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
      if (this.gameOver || this.phase !== "PLAYING") return;
      if (this.grid[H - 1].some(v => v !== 0)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return;
      }
      this.grid.pop();
      this.fallOffsets.pop();
      this.fallVels.pop();
      const gapStart = 2 + Math.floor(Math.random() * (W - 5));
      const leftCol = 1 + Math.floor(Math.random() * 6);
      const rightCol = 1 + ((leftCol + 2) % 6);
      const row = Array.from({ length: W }, (_, x) => (x === gapStart || x === gapStart + 1) ? 0 : (x < gapStart ? leftCol : rightCol));
      this.grid.unshift(row);
      this.fallOffsets.unshift(Array(W).fill(0));
      this.fallVels.unshift(Array(W).fill(0));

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
      if (this.gameOver || this.phase !== "PLAYING") return false;
      if (this.canPlace(this.shape, this.px + dx, this.py + dy, this.rot)) {
        this.px += dx;
        this.py += dy;
        if (dx !== 0 && window.BlockAudio) window.BlockAudio.playMove();
        return true;
      }
      return false;
    }

    rotate() {
      if (this.gameOver || this.phase !== "PLAYING") return false;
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
      if (this.gameOver || this.phase !== "PLAYING") return;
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
          x: gx + 0.5, y: gy + 0.5,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd + 4.5,
          rot: Math.random() * Math.PI, vrot: (Math.random() - 0.5) * 14,
          size: 4 + Math.random() * 5,
          color: i % 3 === 0 ? pal.top : pal.mid,
          glow: pal.glow,
          life: 0.72 + Math.random() * 0.45
        });
      }
    }

    findFullRows() {
      const full = [];
      for (let y = 0; y < H; y++) {
        if (this.grid[y].every(v => v !== 0)) full.push(y);
      }
      return full;
    }

    // STEP 1: Flash & shatter the completed row(s) FIRST (0.30s beat before upper blocks fall!)
    beginClearStep(fullRows) {
      this.phase = "CLEARING";
      this.phaseTimer = 0.30;
      this.pendingClearRows = fullRows;
      this.chainStep++;

      for (const r of fullRows) {
        this.flashRows.push({ y: r, life: 0.38, maxLife: 0.38 });
        for (let x = 0; x < W; x++) {
          this.emitJewelShatter(x, r, this.grid[r][x]);
        }
      }

      const gained = fullRows.length; // 1 row = 1 point!
      this.score += gained;
      this.rowsCleared += gained;
      this.cascades++;
      this.level = 1 + Math.floor(this.rowsCleared / 5);
      this.screenPulse = Math.min(1, 0.35 * this.chainStep);
      this.popups.push({ text: `+${gained} điểm`, x: W / 2, y: fullRows[0] + 1.2, life: 1.0 });

      if (window.BlockAudio) window.BlockAudio.playBreak(this.chainStep);
      if (this.cb.onCombo) {
        this.cb.onCombo(this.chainStep >= 2 ? `LIÊN HOÀN x${this.chainStep}! (+${gained})` : `VỠ HÀNG +${gained}!`);
      }
      if (this.cb.onProgress) this.cb.onProgress(this.score, this.rowsCleared, this.level, this.chainStep, gained);
    }

    // STEP 2: Erase exploded rows & animate ALL leftover blocks above empty gaps falling down smoothly!
    finishClearAndStartGravityFall() {
      for (const r of this.pendingClearRows) {
        for (let x = 0; x < W; x++) this.grid[r][x] = 0;
      }
      this.pendingClearRows = [];

      let anyFalling = false;
      for (let x = 0; x < W; x++) {
        let writeY = 0;
        for (let readY = 0; readY < H; readY++) {
          if (this.grid[readY][x] !== 0) {
            if (writeY !== readY) {
              const dist = readY - writeY;
              this.grid[writeY][x] = this.grid[readY][x];
              this.grid[readY][x] = 0;
              this.fallOffsets[writeY][x] = dist;
              this.fallVels[writeY][x] = 1.5;
              anyFalling = true;
            }
            writeY++;
          }
        }
      }

      if (anyFalling) {
        this.phase = "FALLING";
      } else {
        this.finishCascadeOrNextStep();
      }
    }

    // STEP 3: Always clear BOTTOM-MOST full row first -> drop leftover upper blocks -> re-check!
    finishCascadeOrNextStep() {
      const nextFull = this.findFullRows();
      if (nextFull.length > 0) {
        this.beginClearStep([nextFull[0]]);
      } else {
        this.phase = "PLAYING";
        this.spawnNext();
      }
    }

    lockAndCascade() {
      for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
        const x = this.px + dx, y = this.py + dy;
        if (y >= 0 && y < H && x >= 0 && x < W) this.grid[y][x] = this.color;
      }
      if (window.BlockAudio) window.BlockAudio.playLand();

      this.chainStep = 0;
      const full = this.findFullRows();
      if (full.length > 0) {
        this.beginClearStep([full[0]]);
      } else {
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.rowsCleared, this.level, 0, 0);
        this.spawnNext();
      }
    }

    // Scripted 3-Stage Sequential Cascade Demo (matches Normal.mp4 00:09-00:13!)
    triggerCascadeDemo() {
      this.grid = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallVels = Array.from({ length: H }, () => Array(W).fill(0));
      // Stage 1: Row 0 full (Cyan)
      for (let x = 0; x < W; x++) this.grid[0][x] = 1;
      // Stage 2: Row 1 missing cols 5,6,7 -> leftover Emerald jewels perched up at Row 4 cols 5,6,7!
      for (let x = 0; x < W; x++) if (x < 5 || x > 7) this.grid[1][x] = 4;
      this.grid[4][5] = 4; this.grid[4][6] = 4; this.grid[4][7] = 4;
      // Stage 3: Row 2 missing cols 3,10 -> leftover Gold jewels perched up at Row 6 cols 3,10!
      for (let x = 0; x < W; x++) if (x !== 3 && x !== 10) this.grid[2][x] = 3;
      this.grid[6][3] = 3; this.grid[6][10] = 3;
      // Extra top leftover blocks that drop down cleanly at the end!
      this.grid[8][2] = 5; this.grid[8][6] = 6; this.grid[8][11] = 2;

      this.chainStep = 0;
      this.beginClearStep([0]);
    }

    update(dt) {
      if (this.screenPulse > 0) this.screenPulse = Math.max(0, this.screenPulse - dt * 3.5);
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

      if (this.phase === "CLEARING") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.finishClearAndStartGravityFall();
        }
        return;
      }

      if (this.phase === "FALLING") {
        let stillFalling = false;
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            if (this.fallOffsets[y][x] > 0) {
              this.fallVels[y][x] += 32.0 * dt;
              this.fallOffsets[y][x] -= this.fallVels[y][x] * dt;
              if (this.fallOffsets[y][x] <= 0) {
                this.fallOffsets[y][x] = 0;
                this.fallVels[y][x] = 0;
              } else {
                stillFalling = true;
              }
            }
          }
        }
        if (!stillFalling) {
          if (window.BlockAudio) window.BlockAudio.playLand();
          this.finishCascadeOrNextStep();
        }
        return;
      }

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

      ctx.fillStyle = pal.mid;
      ctx.fillRect(x + 0.8, y + 0.8, sz - 1.6, sz - 1.6);

      ctx.fillStyle = pal.top;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + sz - 1, y + 1);
      ctx.lineTo(x + sz - bev, y + bev);
      ctx.lineTo(x + bev, y + bev);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.moveTo(x + 1, y + 1);
      ctx.lineTo(x + bev, y + bev);
      ctx.lineTo(x + bev, y + sz - bev);
      ctx.lineTo(x + 1, y + sz - 1);
      ctx.closePath();
      ctx.fill();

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

      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x + bev + 1, y + bev + 1, Math.max(2, (sz - bev * 2) * 0.45), 2.2);
      ctx.restore();
    }

    render(ctx, cw, ch) {
      ctx.clearRect(0, 0, cw, ch);
      const cell = Math.floor(Math.min((cw - 14) / W, (ch - 14) / H));
      const ox = Math.floor((cw - cell * W) / 2);
      const oy = Math.floor((ch - cell * H) / 2);

      ctx.fillStyle = "#0b0d13";
      ctx.fillRect(ox, oy, cell * W, cell * H);
      for (let x = 0; x < W; x++) {
        ctx.fillStyle = x % 2 === 0 ? "rgba(255,255,255,0.024)" : "rgba(0,0,0,0.12)";
        ctx.fillRect(ox + x * cell, oy, cell, cell * H);
      }

      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.grid[y][x]) {
            const drawY = y + this.fallOffsets[y][x];
            this.drawGlossyJewel(ctx, ox + x * cell, oy + (H - 1 - drawY) * cell, cell, this.grid[y][x], 1);
          }
        }
      }

      for (const f of this.flashRows) {
        const a = Math.max(0, f.life / f.maxLife);
        const ry = oy + (H - 1 - f.y) * cell;
        ctx.save();
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(ox, ry, ox + cell * W, ry);
        grad.addColorStop(0, "rgba(245,158,11,0)");
        grad.addColorStop(0.2, "rgba(255,255,255,0.98)");
        grad.addColorStop(0.5, "rgba(253,224,71,1)");
        grad.addColorStop(0.8, "rgba(255,255,255,0.98)");
        grad.addColorStop(1, "rgba(236,72,153,0)");
        ctx.fillStyle = grad;
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 20;
        ctx.fillRect(ox, ry - 2, cell * W, cell + 4);
        ctx.restore();
      }

      if (!this.gameOver && this.phase === "PLAYING") {
        const gy = this.getGhostY();
        for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
          this.drawGlossyJewel(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (gy + dy)) * cell, cell, this.color, 0.24);
        }
        for (const [dx, dy] of window.ModeClassic.rotateCells(this.shape, this.rot)) {
          this.drawGlossyJewel(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (this.py + dy)) * cell, cell, this.color, 1);
        }
      }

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
