// Mode 1: CLASSIC — Modern 2D Falling Block Engine (Easy / Normal / Hard, Ghost, Hold, Particles)
window.ModeClassic = (function () {
  const W = 10, H = 20;
  const SHAPES = {
    1: [[-1,0],[0,0],[1,0],[2,0]],   // I
    2: [[0,0],[1,0],[0,1],[1,1]],    // O
    3: [[-1,0],[0,0],[1,0],[0,1]],   // T
    4: [[-1,0],[0,0],[0,1],[1,1]],   // S
    5: [[-1,1],[0,1],[0,0],[1,0]],   // Z
    6: [[-1,1],[-1,0],[0,0],[1,0]],  // J
    7: [[1,1],[-1,0],[0,0],[1,0]]    // L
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
      this.fallOffsets = Array.from({ length: H }, () => Array(W).fill(0));
      this.fallTimer = 0;
      this.riseTimer = 0;
      this.dangerWarned = false;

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
      if (this.gameOver) return;
      // If top row already occupied -> Game Over
      if (this.grid[H - 1].some(v => v !== 0)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return;
      }
      this.grid.pop();
      const hole1 = Math.floor(Math.random() * W);
      const hole2 = (hole1 + 1 + Math.floor(Math.random() * (W - 2))) % W;
      const colorId = 1 + Math.floor(Math.random() * 7);
      const newRow = Array.from({ length: W }, (_, x) => (x === hole1 || x === hole2) ? 0 : colorId);
      this.grid.unshift(newRow);

      // Keep active piece above pushed blocks
      if (!this.canPlace(this.kind, this.px, this.py, this.rot)) {
        if (this.canPlace(this.kind, this.px, this.py + 1, this.rot)) this.py++;
      }
      if (window.BlockAudio) window.BlockAudio.playRiseRumble();

      // Check danger height warning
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
      if (this.gameOver) return false;
      if (this.canPlace(this.kind, this.px + dx, this.py + dy, this.rot)) {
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
      if (this.gameOver || !this.canHold) return false;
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
      if (this.gameOver) return;
      let dist = 0;
      while (this.canPlace(this.kind, this.px, this.py - 1, this.rot)) {
        this.py--;
        dist++;
      }
      this.lock(dist * 2);
    }

    getGhostY() {
      let y = this.py;
      while (this.canPlace(this.kind, this.px, y - 1, this.rot)) y--;
      return y;
    }

    lock(bonus) {
      for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
        const x = this.px + dx, y = this.py + dy;
        if (y >= 0 && y < H && x >= 0 && x < W) this.grid[y][x] = this.kind;
      }
      if (window.BlockAudio) window.BlockAudio.playLand();

      let totalCleared = 0;
      let chain = 0;

      while (true) {
        const full = [];
        for (let y = 0; y < H; y++) {
          if (this.grid[y].every(v => v !== 0)) full.push(y);
        }
        if (full.length === 0) break;

        chain++;
        totalCleared += full.length;
        for (const r of full) {
          this.flashRows.push({ y: r, life: 0.42, maxLife: 0.42 });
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

        const remaining = this.grid.filter((_, idx) => !full.includes(idx));
        while (remaining.length < H) remaining.push(Array(W).fill(0));
        this.grid = remaining;

        // Drop all remaining leftover blocks above empty cells down smoothly WITH visible drop animation!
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
      }

      if (totalCleared > 0) {
        this.combo += chain;
        // 1 cleared row = 1 point, 2 rows = 2 points!
        this.score += totalCleared;
        this.lines += totalCleared;
        this.level = 1 + Math.floor(this.lines / 5);
        this.popups.push({ text: `+${totalCleared} điểm`, x: W / 2, y: Math.min(H - 2, this.py + 1), life: 1.0 });

        if (window.BlockAudio) window.BlockAudio.playBreak(this.combo);
        if (this.cb.onCombo && (totalCleared >= 2 || this.combo >= 2)) {
          this.cb.onCombo(totalCleared >= 4 ? `+${totalCleared} TETRIS!` : `+${totalCleared} COMBO x${this.combo}!`);
        }
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.lines, this.level, this.combo, totalCleared);
      } else {
        this.combo = 0;
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.lines, this.level, 0, 0);
      }

      this.canHold = true;
      this.spawnNext();
    }

    update(dt) {
      // Smooth gravity drop animation for leftover upper blocks falling into empty spaces
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.fallOffsets[y][x] > 0.001) {
            this.fallOffsets[y][x] = Math.max(0, this.fallOffsets[y][x] - dt * 16.5);
          }
        }
      }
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
      this.fallTimer += dt;
      if (this.fallTimer >= this.getInterval()) {
        this.fallTimer = 0;
        if (!this.move(0, -1)) this.lock(0);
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

      // 3D drop shadow under raised block
      if (alpha === undefined || alpha >= 0.9) {
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.beginPath();
        ctx.roundRect(x + 2.5, y + 3.5, size - 2, size - 2, 5);
        ctx.fill();
      }

      // Main vibrant 3D block body
      const g = ctx.createLinearGradient(x, y, x + size, y + size);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, size - 2, size - 2, 5);
      ctx.fill();

      // Top glossy 3D beveled facet
      ctx.fillStyle = "rgba(255,255,255,0.44)";
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 2);
      ctx.lineTo(x + size - 3, y + 2);
      ctx.lineTo(x + size - bev, y + bev);
      ctx.lineTo(x + bev, y + bev);
      ctx.closePath();
      ctx.fill();

      // Left subtle highlight bevel
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 3);
      ctx.lineTo(x + bev, y + bev);
      ctx.lineTo(x + bev, y + size - bev);
      ctx.lineTo(x + 2, y + size - 3);
      ctx.closePath();
      ctx.fill();

      // Bottom & right extruded dark bevel lip
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.moveTo(x + 3, y + size - 1.5);
      ctx.lineTo(x + bev, y + size - bev);
      ctx.lineTo(x + size - bev, y + size - bev);
      ctx.lineTo(x + size - 3, y + size - 1.5);
      ctx.closePath();
      ctx.fill();

      // Specular inner gem glint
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

      // Board glass frame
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

      // Placed grid (with smooth animated drop for leftover upper blocks!)
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (this.grid[y][x]) {
            const drawY = y + this.fallOffsets[y][x];
            this.drawTile(ctx, ox + x * cell, oy + (H - 1 - drawY) * cell, cell, this.grid[y][x], 1);
          }
        }
      }

      // Row-clear laser flash beam VFX
      for (const f of this.flashRows) {
        const a = Math.max(0, f.life / f.maxLife);
        const ry = oy + (H - 1 - f.y) * cell;
        ctx.save();
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(ox, ry, ox + cell * W, ry);
        grad.addColorStop(0, "rgba(56,189,248,0)");
        grad.addColorStop(0.25, "rgba(255,255,255,0.95)");
        grad.addColorStop(0.5, "rgba(253,224,71,1)");
        grad.addColorStop(0.75, "rgba(255,255,255,0.95)");
        grad.addColorStop(1, "rgba(168,85,247,0)");
        ctx.fillStyle = grad;
        ctx.shadowColor = "#fde047";
        ctx.shadowBlur = 18;
        ctx.fillRect(ox, ry - 2, cell * W, cell + 4);
        ctx.restore();
      }

      // Ghost piece
      if (!this.gameOver) {
        const gy = this.getGhostY();
        for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
          this.drawTile(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (gy + dy)) * cell, cell, this.kind, 0.22);
        }
        // Active piece
        for (const [dx, dy] of rotateCells(this.kind, this.rot)) {
          this.drawTile(ctx, ox + (this.px + dx) * cell, oy + (H - 1 - (this.py + dy)) * cell, cell, this.kind, 1);
        }
      }

      // Tumbling shatter particles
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

      // Floating +1 / +2 score popups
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
