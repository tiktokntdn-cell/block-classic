// Mode 3: HARD 3D (Mahjong Cylinder Tower) — Directly recreated from reference video Hard.mp4
// TRUE 3D perspective engine: hollow 360° circular Mahjong tower (24 tiles/ring x 16 rings),
// realistic ivory ceramic fronts engraved with red '中', sage-jade extruded backs visible inside the hollow cylinder,
// stepped spiral notch, smooth 3D orbital drag/rotation, and explosive 3D rigid-body ring detonations!
window.ModeHard3D = (function () {
  const COLS = 24;
  const RINGS = 16;
  const RADIUS = 3.55;
  const TILE_H = 0.52;
  const TILE_THICK = 0.42;

  function wrapCol(c) {
    const m = c % COLS;
    return m < 0 ? m + COLS : m;
  }

  class Hard3DMahjongTower {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.occupied = Array.from({ length: RINGS }, () => Array(COLS).fill(false));
      this.score = 0;
      this.ringsDestroyed = 0;
      this.level = 1;
      this.gameOver = false;

      // 3D Camera & Tower Orbit
      this.towerYaw = 0;
      this.targetYaw = 0;
      this.camPitch = 0.34; // Elevated 3/4 view looking down into hollow cylinder like Hard.mp4
      this.shake = 0;

      // 3D Rigid-body Flying Mahjong Tile Debris
      this.debris = [];
      this.shockwaves = [];
      this.fallTimer = 0;

      this.buildSteppedTower();
      this.nextPiece = 1 + Math.floor(Math.random() * 7);
      this.spawnNext();
    }

    buildSteppedTower() {
      const initRings = 10;
      for (let r = 0; r < initRings; r++) {
        // Carve stepped spiral notch on the front side matching Hard.mp4
        const notchStart = wrapCol(Math.floor(r / 2) - 1);
        const notchW = r < 3 ? 2 : (r < 7 ? 3 : 4);
        for (let c = 0; c < COLS; c++) {
          let gap = false;
          for (let n = 0; n < notchW; n++) {
            if (c === wrapCol(notchStart + n)) { gap = true; break; }
          }
          this.occupied[r][c] = !gap;
        }
      }
    }

    canPlace(piece, col, ring, rot) {
      const cells = window.ModeClassic.rotateCells(piece, rot);
      for (const [dx, dy] of cells) {
        const wc = wrapCol(col + dx);
        const wr = ring + dy;
        if (wr < 0 || wr >= RINGS) return false;
        if (this.occupied[wr][wc]) return false;
      }
      return true;
    }

    spawnNext() {
      this.piece = this.nextPiece;
      this.nextPiece = 1 + Math.floor(Math.random() * 7);
      // Spawn centered in front of the current camera view angle!
      const frontCol = wrapCol(Math.round(-this.targetYaw / (Math.PI * 2 / COLS)));
      this.col = frontCol;
      this.ring = RINGS - 2;
      this.rot = 0;
      if (!this.canPlace(this.piece, this.col, this.ring, this.rot)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return false;
      }
      return true;
    }

    move(deltaCol, deltaRing) {
      if (this.gameOver) return false;
      if (deltaCol !== 0) {
        const tc = wrapCol(this.col + deltaCol);
        if (this.canPlace(this.piece, tc, this.ring, this.rot)) {
          this.col = tc;
          this.targetYaw -= deltaCol * (Math.PI * 2 / COLS);
          if (window.BlockAudio) window.BlockAudio.playMove();
          return true;
        }
        return false;
      }
      if (deltaRing !== 0) {
        if (this.canPlace(this.piece, this.col, this.ring + deltaRing, this.rot)) {
          this.ring += deltaRing;
          return true;
        }
      }
      return false;
    }

    orbitDrag(deltaRadians) {
      this.targetYaw += deltaRadians;
      this.towerYaw += deltaRadians * 0.6;
    }

    rotate() {
      if (this.gameOver) return false;
      const nr = (this.rot + 1) % 4;
      for (const kc of [0, -1, 1, -2, 2]) {
        const tc = wrapCol(this.col + kc);
        if (this.canPlace(this.piece, tc, this.ring, nr)) {
          this.col = tc;
          this.rot = nr;
          if (window.BlockAudio) window.BlockAudio.playRotate();
          return true;
        }
      }
      return false;
    }

    getGhostRing() {
      let r = this.ring;
      while (this.canPlace(this.piece, this.col, r - 1, this.rot)) r--;
      return r;
    }

    hardDrop() {
      if (this.gameOver) return;
      while (this.canPlace(this.piece, this.col, this.ring - 1, this.rot)) this.ring--;
      this.lockAndDetonate();
    }

    spawnRingDebris(ringIdx) {
      const y = ringIdx * TILE_H;
      this.shockwaves.push({ y, radius: RADIUS, alpha: 1.0 });

      for (let c = 0; c < COLS; c++) {
        const ang = (c / COLS) * Math.PI * 2 + this.towerYaw;
        const nx = Math.sin(ang);
        const nz = Math.cos(ang);
        const radialSpd = 4.2 + Math.random() * 4.5;
        this.debris.push({
          x: nx * RADIUS,
          y: y,
          z: nz * RADIUS,
          vx: nx * radialSpd + (Math.random() - 0.5) * 1.8,
          vy: 1.6 + Math.random() * 3.2,
          vz: nz * radialSpd + (Math.random() - 0.5) * 1.8,
          yaw: ang,
          pitch: (Math.random() - 0.5) * 0.8,
          vyaw: (Math.random() - 0.5) * 10,
          vpitch: (Math.random() - 0.5) * 11,
          life: 2.2 + Math.random() * 0.8
        });
      }
    }

    lockAndDetonate() {
      for (const [dx, dy] of window.ModeClassic.rotateCells(this.piece, this.rot)) {
        const wc = wrapCol(this.col + dx);
        const wr = this.ring + dy;
        if (wr >= 0 && wr < RINGS) this.occupied[wr][wc] = true;
      }

      const fullRings = [];
      for (let r = 0; r < RINGS; r++) {
        if (this.occupied[r].every(Boolean)) fullRings.push(r);
      }

      if (fullRings.length > 0) {
        fullRings.reverse(); // Top-to-bottom sequential ring shockwave like Hard.mp4!
        this.shake = Math.min(1.0, 0.45 * fullRings.length);

        fullRings.forEach((ringIdx, order) => {
          setTimeout(() => {
            this.spawnRingDebris(ringIdx);
            if (window.BlockAudio) window.BlockAudio.playBreak(order + 1);
          }, order * 130);
        });

        // Collapse upper rings down
        const kept = this.occupied.filter((_, idx) => !fullRings.includes(idx));
        while (kept.length < RINGS) kept.push(Array(COLS).fill(false));
        this.occupied = kept;

        // Replenish carved base rings if tower drops below 5 rings so cylinder always feels towering
        let topOcc = -1;
        for (let r = RINGS - 1; r >= 0; r--) {
          if (this.occupied[r].some(Boolean)) { topOcc = r; break; }
        }
        if (topOcc < 5) {
          for (let add = 0; add < 2; add++) {
            this.occupied.pop();
            const notch = Math.floor(Math.random() * COLS);
            const newRing = Array.from({ length: COLS }, (_, c) => !(c === notch || c === wrapCol(notch + 1)));
            this.occupied.unshift(newRing);
          }
        }

        const pts = fullRings.length * 600 * this.level;
        this.score += pts;
        this.ringsDestroyed += fullRings.length;
        this.level = 1 + Math.floor(this.ringsDestroyed / 4);
        if (this.cb.onCombo) {
          this.cb.onCombo(fullRings.length >= 2 ? `TOWERQUAKE x${fullRings.length}!` : `RING SHATTERED! +${pts}`);
        }
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.ringsDestroyed, this.level, fullRings.length, fullRings.length);
      } else {
        this.score += 40;
        if (window.BlockAudio) window.BlockAudio.playLand();
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.ringsDestroyed, this.level, 0, 0);
      }

      this.spawnNext();
    }

    update(dt) {
      // Smooth spring orbital rotation
      this.towerYaw += (this.targetYaw - this.towerYaw) * Math.min(1, dt * 11);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.8);

      // Update 3D rigid-body Mahjong debris with gravity + floor collision bounce
      for (const d of this.debris) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.vy -= 14.5 * dt;
        if (d.y < -0.2) {
          d.y = -0.2;
          d.vy = Math.abs(d.vy) * 0.36;
          d.vx *= 0.82;
          d.vz *= 0.82;
        }
        d.yaw += d.vyaw * dt;
        d.pitch += d.vpitch * dt;
        d.life -= dt;
      }
      this.debris = this.debris.filter(d => d.life > 0);

      for (const sw of this.shockwaves) {
        sw.radius += 9 * dt;
        sw.alpha -= 2.2 * dt;
      }
      this.shockwaves = this.shockwaves.filter(s => s.alpha > 0);

      if (this.gameOver) return;
      this.fallTimer += dt;
      const interval = Math.max(0.28, 0.92 - (this.level - 1) * 0.06);
      if (this.fallTimer >= interval) {
        this.fallTimer = 0;
        if (!this.move(0, -1)) this.lockAndDetonate();
      }
    }

    // 3D Perspective Camera Projection (Elevated 3/4 view matching Hard.mp4)
    project(x, y, z, cw, ch) {
      const camDist = 12.6;
      const camY = 4.9;
      const relY = y - camY;
      // Rotate around X by camPitch
      const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
      const ry = relY * cp + z * sp;
      const rz = -relY * sp + z * cp - camDist;
      const fov = Math.min(cw, ch) * 1.15;
      const depth = -rz;
      if (depth < 0.5) return null;
      const scale = fov / depth;
      const shakeX = this.shake > 0 ? (Math.random() - 0.5) * 12 * this.shake : 0;
      const shakeY = this.shake > 0 ? (Math.random() - 0.5) * 12 * this.shake : 0;
      return {
        sx: cw * 0.5 + x * scale + shakeX,
        sy: ch * 0.45 - ry * scale + shakeY,
        scale,
        depth
      };
    }

    // Draw a single 3D Mahjong tile oriented tangent to cylinder with ivory front, red '中', and sage-jade back/sides
    draw3DMahjongTile(ctx, x, y, z, yaw, isFrontFacing, isActivePiece, isGhost, cw, ch, pitchTilt) {
      const p = this.project(x, y, z, cw, ch);
      if (!p) return;

      const tileArcW = (2 * Math.PI * RADIUS / COLS) * 0.94;
      const halfW = tileArcW * 0.5;
      const halfH = TILE_H * 0.48;

      // Horizontal foreshortening based on angle relative to camera (+Z faces viewer)
      const cosA = Math.cos(yaw);
      const sinA = Math.sin(yaw);
      const wPx = Math.max(2, halfW * 2 * Math.abs(cosA) * p.scale);
      const hPx = halfH * 2 * p.scale;
      const sidePx = TILE_THICK * Math.abs(sinA) * p.scale;
      const topPx = TILE_THICK * Math.sin(this.camPitch) * p.scale;

      // Studio directional lighting
      const light = 0.52 + 0.48 * Math.max(0, cosA * 0.8 + sinA * 0.45);

      ctx.save();
      ctx.translate(p.sx, p.sy);
      if (pitchTilt) ctx.rotate(pitchTilt);
      if (isGhost) ctx.globalAlpha = 0.28;

      if (isFrontFacing) {
        // 1. Extruded Sage-Jade Side Shell (gives authentic 3D Mahjong depth!)
        const sideDir = sinA >= 0 ? -1 : 1;
        ctx.fillStyle = `rgb(${Math.round(115 * light)}, ${Math.round(138 * light)}, ${Math.round(112 * light)})`;
        ctx.fillRect(sideDir > 0 ? wPx * 0.5 - 1 : -wPx * 0.5 - sidePx, -hPx * 0.5, sidePx + 1, hPx);

        // 2. Top Extruded Jade + Ivory Cap
        ctx.fillStyle = `rgb(${Math.round(166 * light)}, ${Math.round(184 * light)}, ${Math.round(158 * light)})`;
        ctx.beginPath();
        ctx.moveTo(-wPx * 0.5, -hPx * 0.5);
        ctx.lineTo(wPx * 0.5, -hPx * 0.5);
        ctx.lineTo(wPx * 0.5 + sideDir * sidePx * 0.6, -hPx * 0.5 - topPx);
        ctx.lineTo(-wPx * 0.5 + sideDir * sidePx * 0.6, -hPx * 0.5 - topPx);
        ctx.closePath();
        ctx.fill();

        // 3. Ivory Ceramic Front Face
        const ivR = Math.min(255, Math.round((isActivePiece ? 255 : 242) * light + 18));
        const ivG = Math.min(255, Math.round((isActivePiece ? 252 : 238) * light + 16));
        const ivB = Math.min(255, Math.round((isActivePiece ? 235 : 222) * light + 12));
        ctx.fillStyle = isGhost ? "#34d399" : `rgb(${ivR},${ivG},${ivB})`;
        ctx.fillRect(-wPx * 0.5, -hPx * 0.5, wPx, hPx);

        // Crisp subtle tile edge border
        ctx.strokeStyle = isActivePiece ? "#34d399" : "rgba(70, 82, 68, 0.55)";
        ctx.lineWidth = isActivePiece ? 1.5 : 0.8;
        ctx.strokeRect(-wPx * 0.5, -hPx * 0.5, wPx, hPx);

        // 4. Engraved Red Chinese '中' (Red Dragon) Symbol matching Hard.mp4!
        if (!isGhost && wPx > 6) {
          ctx.fillStyle = `rgb(${Math.round(218 * light + 20)}, ${Math.round(24 * light)}, ${Math.round(32 * light)})`;
          const sw = Math.max(1.2, wPx * 0.11);
          const sh = Math.max(1.2, hPx * 0.09);
          // Central vertical spine
          ctx.fillRect(-sw * 0.5, -hPx * 0.36, sw, hPx * 0.72);
          // Box 口
          const bw = wPx * 0.52;
          const bh = hPx * 0.28;
          ctx.fillRect(-bw * 0.5, -bh * 0.55, bw, sh);
          ctx.fillRect(-bw * 0.5, bh * 0.45, bw, sh);
          ctx.fillRect(-bw * 0.5, -bh * 0.55, sw, bh + sh);
          ctx.fillRect(bw * 0.5 - sw, -bh * 0.55, sw, bh + sh);
        }
      } else {
        // Back inner hollow wall of the cylinder (authentic sage-jade ceramic backs like Hard.mp4!)
        const innerShade = 0.42 + 0.28 * Math.abs(cosA);
        ctx.fillStyle = `rgb(${Math.round(132 * innerShade)}, ${Math.round(154 * innerShade)}, ${Math.round(126 * innerShade)})`;
        ctx.fillRect(-wPx * 0.5, -hPx * 0.5, wPx, hPx);
        ctx.strokeStyle = "rgba(25, 36, 26, 0.5)";
        ctx.lineWidth = 0.7;
        ctx.strokeRect(-wPx * 0.5, -hPx * 0.5, wPx, hPx);
      }

      ctx.restore();
    }

    render(ctx, cw, ch) {
      // Dramatic pure dark studio backdrop matching Hard.mp4
      const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.44, 20, cw * 0.5, ch * 0.5, ch * 0.75);
      bg.addColorStop(0, "#121814");
      bg.addColorStop(1, "#030405");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      // Collect all 3D tiles (tower + ghost + active piece + flying physics debris) and Painter-Sort by 3D depth!
      const renderQueue = [];

      // 1. Tower circular rings
      for (let r = 0; r < RINGS; r++) {
        const y = r * TILE_H;
        for (let c = 0; c < COLS; c++) {
          if (!this.occupied[r][c]) continue;
          const ang = (c / COLS) * Math.PI * 2 + this.towerYaw;
          const x = Math.sin(ang) * RADIUS;
          const z = Math.cos(ang) * RADIUS;
          const p = this.project(x, y, z, cw, ch);
          if (!p) continue;
          renderQueue.push({
            depth: p.depth,
            x, y, z, yaw: ang,
            front: Math.cos(ang) > -0.05,
            active: false, ghost: false, tilt: 0
          });
        }
      }

      // 2. Ghost & Active 3D Mahjong cluster
      if (!this.gameOver) {
        const gRing = this.getGhostRing();
        const cells = window.ModeClassic.rotateCells(this.piece, this.rot);
        for (const [dx, dy] of cells) {
          const wc = wrapCol(this.col + dx);
          const ang = (wc / COLS) * Math.PI * 2 + this.towerYaw;
          const x = Math.sin(ang) * RADIUS;
          const z = Math.cos(ang) * RADIUS;

          const gy = (gRing + dy) * TILE_H;
          const gp = this.project(x, gy, z, cw, ch);
          if (gp) renderQueue.push({ depth: gp.depth - 0.05, x, y: gy, z, yaw: ang, front: true, active: false, ghost: true, tilt: 0 });

          const ay = (this.ring + dy) * TILE_H;
          const ap = this.project(x, ay, z, cw, ch);
          if (ap) renderQueue.push({ depth: ap.depth - 0.1, x, y: ay, z, yaw: ang, front: true, active: true, ghost: false, tilt: 0 });
        }
      }

      // 3. Flying 3D Rigid-Body Mahjong Debris
      for (const d of this.debris) {
        const dp = this.project(d.x, d.y, d.z, cw, ch);
        if (!dp) continue;
        renderQueue.push({
          depth: dp.depth,
          x: d.x, y: d.y, z: d.z,
          yaw: d.yaw,
          front: Math.cos(d.yaw) > 0,
          active: false, ghost: false,
          tilt: d.pitch
        });
      }

      // Sort farthest to nearest (true 3D occlusion: hollow inner jade back wall behind front ivory wall!)
      renderQueue.sort((a, b) => b.depth - a.depth);

      for (const item of renderQueue) {
        this.draw3DMahjongTile(ctx, item.x, item.y, item.z, item.yaw, item.front, item.active, item.ghost, cw, ch, item.tilt);
      }

      // 4. Ring Shockwave Flash Rings
      for (const sw of this.shockwaves) {
        const p = this.project(0, sw.y, 0, cw, ch);
        if (!p) continue;
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, sw.alpha).toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, sw.radius * p.scale, sw.radius * p.scale * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    renderNext(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const cells = window.ModeClassic.SHAPES[this.nextPiece];
      const sz = 9;
      for (const [dx, dy] of cells) {
        const x = w / 2 + dx * sz - sz / 2;
        const y = h / 2 - dy * sz - sz / 2;
        ctx.fillStyle = "#f2eedc";
        ctx.fillRect(x, y, sz - 1, sz - 1);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(x + sz * 0.36, y + 2, 2, sz - 5);
      }
    }
  }

  return { Hard3DMahjongTower };
})();
