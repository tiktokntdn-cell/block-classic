// Mode 1: CLASSIC — Modern 3D-Block Engine with REAL Sequential Step-by-Step Cascade State Machine:
// 1. CLEARING (0.30s): Full row(s) flash bright laser beam & shatter into shards (+1 pt/row)
// 2. FALLING (~0.35s): Leftover upper blocks visibly accelerate downward with gravity into empty gaps below
// 3. RE-CHECK: If dropped blocks complete another row -> repeat CLEARING -> FALLING step-by-step!
window.ModeClassic = (function () {
  const W = 10, H = 20;
  const SHAPES = {
    1: [[-1,0],[0,0],[1,0],[2,0]],
    2: [[0,0],[1,0],[0,1],[1,1]],
    3: [[-1,0],[0,0],[1,0],[0,1]],
    4: [[-1,0],[0,0],[0,1],[1,1]],
    5: [[-1,1],[0,1],[0,0],[1,0]],
    6: [[-1,1],[-1,0],[0,0],[1,0]],
    7: [[1,1],[-1,0],[0,0],[1,0]]
  };
  const COLORS = {
    1: ["#38bdf8", "#0284c7"],
    2: ["#facc15", "#ca8a04"],
    3: ["#c084fc", "#7e22ce"],
    4: ["#4ade80", "#16a34a"],
    5: ["#fb7185", "#e11d48"],
    6: ["#60a5fa", "#2563eb"],
    7: ["#fb923c", "#ea580c"]
  };

  function rotateCells(kind, rot) {
    const base = SHAPES[kind];
    if (kind === 2 || rot % 4 === 0) return base.map(p => [p[0], p[1]]);
    return base.map(([x, y]) => {
      let cx = x, cy = y;
      for (let r = 0; r < ((rot % 4) + 4) % 4; r++) {
        const nx = cy, ny = -cx;
        cx = nx; cy = ny;
      }
      return [cx, cy];
    });
  }

  class ClassicGame {
    constructor(difficulty, callbacks) {
      this.difficulty = difficulty || 1;
      this.cb = callbacks || {};
      this.grid = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallVels = Array.from({ length: H }, () => Array(W).fill(0));
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.combo = 0;
      this.gameOver = false;
      this.bag = [];
      this.held = 0;
      this.canHold = true;
      this.particles = [];
      this.flashRows = [];
      this.popups = [];
      this.fallTimer = 0;
      this.riseTimer = 0;
      this.dangerWarned = false;

      // Sequential Cascade State Machine: "PLAYING" | "CLEARING" | "FALLING"
      this.phase = "PLAYING";
      this.phaseTimer = 0;
      this.pendingClearRows = [];
      this.chainStep = 0;

      this.nextKind = this.popBag();
      this.spawnNext();
    }

    getRiseInterval() {
      const base = this.difficulty === 0 ? 16.0 : (this.difficulty === 2 ? 8.5 : 12.0);
      const step = this.difficulty === 0 ? 1.1 : (this.difficulty === 2 ? 0.8 : 1.0);
      const minSec = this.difficulty === 0 ? 4.5 : (this.difficulty === 2 ? 2.5 : 3.5);
      return Math.max(minSec, base - (this.level - 1) * step);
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
      const hole1 = Math.floor(Math.random() * W);
      const hole2 = (hole1 + 1 + Math.floor(Math.random() * (W - 2))) % W;
      const colorId = 1 + Math.floor(Math.random() * 7);
      const newRow = Array.from({ length: W }, (_, x) => (x === hole1 || x === hole2) ? 0 : colorId);
      this.grid.unshift(newRow);
      this.fallOffsets.unshift(Array(W).fill(0));
      this.fallVels.unshift(Array(W).fill(0));

      if (!this.canPlace(this.kind, this.px, this.py, this.rot)) {
        if (this.canPlace(this.kind, this.px, this.py + 1, this.rot)) this.py++;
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

    popBag() {
      if (this.bag.length === 0) {
        this.bag = [1, 2, 3, 4, 5, 6, 7];
        for (let i = this.bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
      }
      return this.bag.pop();
    }

    getInterval() {
      const base = this.difficulty === 0 ? 0.95 : (this.difficulty === 2 ? 0.42 : 0.72);
      return Math.max(0.08, base * Math.pow(0.88, this.level - 1));
    }

    canPlace(kind, px, py, rot) {
      const cells = rotateCells(kind, rot);
      for (const [dx, dy] of cells) {
        const x = px + dx, y = py + dy;
        if (x < 0 || x >= W || y < 0 || y >= H) return false;
        if (this.grid[y][x] !== 0) return false;
      }
      return true;
    }

    spawnSpecific(kind) {
      this.kind = kind;
      this.px = 4;
      this.py = H - 2;
      this.rot = 0;
      if (!this.canPlace(this.kind, this.px, this.py, this.rot)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return false;
      }
      return true;
    }

    spawnNext() {
      const k = this.nextKind;
      this.nextKind = this.popBag();
      return this.spawnSpecific(k);
    }

    move(dx, dy) {
      if (this.gameOver || this.phase !== "PLAYING") return false;
      if (this.canPlace(this.kind, this.px + dx, this.py + dy, this.rot)) {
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
        if (this.canPlace(this.kind, this.px + kx, this.py, nr)) {
          this.px += kx;
          this.rot = nr;
          if (window.BlockAudio) window.BlockAudio.playRotate();
          return true;
        }
      }
      return false;
    }

    hold() {
      if (this.gameOver || this.phase !== "PLAYING" || !this.canHold) return false;
      this.canHold = false;
      if (this.held) {
        const tmp = this.held;
        this.held = this.kind;
        this.spawnSpecific(tmp);
      } else {
        this.held = this.kind;
        this.spawnNext();
      }
      if (window.BlockAudio) window.BlockAudio.playRotate();
      return true;
    }

    hardDrop() {
      if (this.gameOver || this.phase !== "PLAYING") return;
      while (this.canPlace(this.kind, this.px, this.py - 1, this.rot)) this.py--;
      this.lock();
    }

    getGhostY() {
      let y = this.py;
      while (this.canPlace(this.kind, this.px, y - 1, this.rot)) y--;
      return y;
    }

    findFullRows() {
      const full = [];
      for (let y = 0; y < H; y++) {
        if (this.grid[y].every(v => v !== 0)) full.push(y);
      }
      return full;
    }

    // STEP 1 of Sequential Cascade: Highlight & shatter completed rows first (pause 0.30s before upper blocks fall!)
    beginClearStep(fullRows) {
      this.phase = "CLEARING";
      this.phaseTimer = 0.30;
      this.pendingClearRows = fullRows;
      this.chainStep++;
      this.combo = this.chainStep;

      for (const r of fullRows) {
        this.flashRows.push({ y: r, life: 0.36, maxLife: 0.36 });
        for (let x = 0; x < W; x++) {
          const col = COLORS[this.grid[r][x]] ? COLORS[this.grid[r][x]][0] : "#38bdf8";
          for (let p = 0; p < 7; p++) {
            this.particles.push({
              gx: x + 0.5, gy: r + 0.5,
              vx: (Math.random() - 0.5) * 11, vy: 2.5 + Math.random() * 7.5,
              rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 14,
              color: col, life: 0.72 + Math.random() * 0.35, size: 3.5 + Math.random() * 4.5
            });
          }
        }
      }

      // 1 cleared row = 1 point!
      const gained = fullRows.length;
      this.score += gained;
      this.lines += gained;
      this.level = 1 + Math.floor(this.lines / 5);
      this.popups.push({ text: `+${gained} điểm`, x: W / 2, y: Math.min(H - 2, fullRows[0] + 1.2), life: 1.0 });

      if (window.BlockAudio) window.BlockAudio.playBreak(this.chainStep);
      if (this.cb.onCombo && (gained >= 2 || this.chainStep >= 2)) {
        this.cb.onCombo(this.chainStep >= 2 ? `LIÊN HOÀN x${this.chainStep}! (+${gained})` : `XÓA +${gained} HÀNG!`);
      }
      if (this.cb.onProgress) this.cb.onProgress(this.score, this.lines, this.level, this.chainStep, gained);
    }

    // STEP 2 of Sequential Cascade: Remove cleared rows, then launch visible gravity fall for ALL leftover blocks above empty gaps!
    finishClearAndStartGravityFall() {
      // Clear ONLY the exploded rows in place (keeping upper blocks suspended at their current heights first)
      for (const r of this.pendingClearRows) {
        for (let x = 0; x < W; x++) this.grid[r][x] = 0;
      }
      this.pendingClearRows = [];

      // Column-by-column gravity: EVERY leftover block above ANY empty gap drops down smoothly!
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
              this.fallVels[writeY][x] = 1.5; // Initial downward velocity -> accelerates smoothly with gravity!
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

    // STEP 3 of Sequential Cascade: Always clear BOTTOM-MOST full row first -> drop -> re-check!
    finishCascadeOrNextStep() {
      const nextFull = this.findFullRows();
      if (nextFull.length > 0) {
        this.beginClearStep([nextFull[0]]);
      } else {
        this.phase = "PLAYING";
        this.canHold = true;
        this.spawnNext();
      }
    }

    lock() {
      for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
        const x = this.px + dx, y = this.py + dy;
        if (y >= 0 && y < H && x >= 0 && x < W) this.grid[y][x] = this.kind;
      }
      if (window.BlockAudio) window.BlockAudio.playLand();

      this.chainStep = 0;
      const full = this.findFullRows();
      if (full.length > 0) {
        this.beginClearStep([full[0]]);
      } else {
        this.combo = 0;
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.lines, this.level, 0, 0);
        this.canHold = true;
        this.spawnNext();
      }
    }

    // Scripted 3-Stage Sequential Cascade Demo (so user can watch Clear -> Fall -> Clear -> Fall -> Clear!)
    triggerCascadeDemo() {
      this.grid = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallVels = Array.from({ length: H }, () => Array(W).fill(0));
      // Stage 1: Row 0 full (cyan) -> explodes first!
      for (let x = 0; x < W; x++) this.grid[0][x] = 1;
      // Stage 2: Row 1 missing col 4 & 5, while leftover gold blocks sit up at Row 3 col 4 & 5!
      for (let x = 0; x < W; x++) if (x !== 4 && x !== 5) this.grid[1][x] = 2;
      this.grid[3][4] = 2; this.grid[3][5] = 2;
      // Stage 3: Row 2 missing col 2 & 7, while leftover pink blocks sit up at Row 5 col 2 & 7!
      for (let x = 0; x < W; x++) if (x !== 2 && x !== 7) this.grid[2][x] = 5;
      this.grid[5][2] = 5; this.grid[5][7] = 5;
      // Extra leftover blocks on top at Row 7 so you see them drop cleanly too!
      this.grid[7][1] = 4; this.grid[7][8] = 7;

      this.chainStep = 0;
      this.beginClearStep([0]);
    }

    update(dt) {
      for (const f of this.flashRows) f.life -= dt;
      this.flashRows = this.flashRows.filter(f => f.life > 0);
      for (const p of this.popups) { p.y += 2.2 * dt; p.life -= dt; }
      this.popups = this.popups.filter(p => p.life > 0);

      for (const p of this.particles) {
        p.gx += p.vx * dt;
        p.gy += p.vy * dt;
        p.vy -= 20 * dt;
        p.rot = (p.rot || 0) + (p.vrot || 6) * dt;
        p.life -= dt;
      }
      this.particles = this.particles.filter(p => p.life > 0);

      if (this.gameOver) return;

      // Handle Sequential Cascade Phases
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
              this.fallVels[y][x] += 32.0 * dt; // Crisp visible gravity acceleration!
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

      // Normal PLAYING phase
      this.fallTimer += dt;
      if (this.fallTimer >= this.getInterval()) {
        this.fallTimer = 0;
        if (!this.move(0, -1)) this.lock();
      }

      this.riseTimer += dt;
      if (this.riseTimer >= this.getRiseInterval()) {
        this.riseTimer = 0;
        this.pushRisingRow();
      }
    }

    drawTile(ctx, x, y, size, kind, alpha) {
      const [c1, c2] = COLORS[kind] || ["#94a3b8", "#475569"];
      const bev = Math.max(3, size * 0.18);
      ctx.save();
      ctx.globalAlpha = alpha !== undefined ? alpha : 1;

      if (alpha === undefined || alpha >= 0.9) {
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.beginPath();
        ctx.roundRect(x + 2.5, y + 3.5, size - 2, size - 2, 5);
        ctx.fill();
      }

      const g = ctx.createLinearGradient(x, y, x + size, y + size);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, size - 2, size - 2, 5);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.44)";
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 2);
      ctx.lineTo(x + size - 3, y + 2);
      ctx.lineTo(x + size - bev, y + bev);
      ctx.lineTo(x + bev, y + bev);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 3);
      ctx.lineTo(x + bev, y + bev);
      ctx.lineTo(x + bev, y + size - bev);
      ctx.lineTo(x + 2, y + size - 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.moveTo(x + 3, y + size - 1.5);
      ctx.lineTo(x + bev, y + size - bev);
      ctx.lineTo(x + size - bev, y + size - bev);
      ctx.lineTo(x + size - 3, y + size - 1.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.beginPath();
      ctx.arc(x + bev + 2.5, y + bev + 2.5, Math.max(1.5, size * 0.08), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    render(ctx, cw, ch) {
      ctx.clearRect(0, 0, cw, ch);
      const cell = Math.floor(Math.min((cw - 24) / W, (ch - 20) / H));
      const ox = Math.floor((cw - cell * W) / 2);
      const oy = Math.floor((ch - cell * H) / 2);

      ctx.fillStyle = "rgba(8, 13, 28, 0.84)";
      ctx.fillRect(ox, oy, cell * W, cell * H);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x++) {
        ctx.beginPath(); ctx.moveTo(ox + x * cell, oy); ctx.lineTo(ox + x * cell, oy + cell * H); ctx.stroke();
      }
      for (let y = 0; y <= H; y++) {
        ctx.beginPath(); ctx.moveTo(ox, oy + y * cell); ctx.lineTo(ox + cell * W, oy + y * cell); ctx.stroke();
      }

      // Placed grid (including rows currently flashing during CLEARING & blocks visibly dropping during FALLING!)
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.grid[y][x]) {
            const drawY = y + this.fallOffsets[y][x];
            this.drawTile(ctx, ox + x * cell, oy + (H - 1 - drawY) * cell, cell, this.grid[y][x], 1);
          }
        }
      }

      // Luminous laser sweep across clearing row(s)
      for (const f of this.flashRows) {
        const a = Math.max(0, f.life / f.maxLife);
        const ry = oy + (H - 1 - f.y) * cell;
        ctx.save();
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(ox, ry, ox + cell * W, ry);
        grad.addColorStop(0, "rgba(56,189,248,0)");
        grad.addColorStop(0.25, "rgba(255,255,255,0.98)");
        grad.addColorStop(0.5, "rgba(253,224,71,1)");
        grad.addColorStop(0.75, "rgba(255,255,255,0.98)");
        grad.addColorStop(1, "rgba(168,85,247,0)");
        ctx.fillStyle = grad;
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 20;
        ctx.fillRect(ox, ry - 2, cell * W, cell + 4);
        ctx.restore();
      }

      // Active piece only visible during PLAYING phase
      if (!this.gameOver && this.phase === "PLAYING") {
        const gy = this.getGhostY();
        for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
          this.drawTile(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (gy + dy)) * cell, cell, this.kind, 0.22);
        }
        for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
          this.drawTile(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (this.py + dy)) * cell, cell, this.kind, 1);
        }
      }

      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(ox + p.gx * cell, oy + (H - p.gy) * cell);
        ctx.rotate(p.rot || 0);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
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
      const cells = SHAPES[this.nextKind];
      const sz = 9;
      for (const [dx, dy] of cells) {
        this.drawTile(ctx, w / 2 + dx * sz - sz / 2, h / 2 - dy * sz - sz / 2, sz, this.nextKind, 1);
      }
    }
  }

  return { ClassicGame, SHAPES, rotateCells };
})();
