// Mode 3: HARD 3D (Vibrant 3D Colorful Cylinder Tower) — TRUE 3D Polygon Mesh Projection!
// Every block is a real 3D curved extruded glossy prism with 8 projected 3D vertices:
// - Vibrant popping 3D gemstone/neon colors with rich specular highlights & beveled 3D depth
// - True curved 360° hollow circular cylinder resting on a glowing studio pedestal
// - Visible shaded hollow interior wall + stepped spiral notches
// - Smooth orbital mouse/touch drag rotation & explosive 3D tumbling cube debris on ring clear!
window.ModeHard3D = (function () {
  const COLS = 20;
  const RINGS = 15;
  const RADIUS = 3.5;
  const INNER_RADIUS = 2.88;
  const TILE_H = 0.56;

  // Popping, rich AAA 3D vibrant block palette (front, top-highlight, side-shade, inner-dark, glow)
  const PALETTE = {
    1: { front: [46, 204, 255],  top: [148, 236, 255], side: [14, 128, 198],  inner: [16, 78, 124],  glow: "#38bdf8" }, // Neon Cyan
    2: { front: [255, 118, 42],  top: [255, 192, 120], side: [198, 68, 16],   inner: [122, 42, 12],  glow: "#fb923c" }, // Blaze Orange
    3: { front: [255, 212, 38],  top: [255, 244, 148], side: [196, 144, 12],  inner: [124, 88, 10],  glow: "#facc15" }, // Solar Gold
    4: { front: [44, 232, 134],  top: [148, 255, 196], side: [16, 152, 82],   inner: [14, 92, 52],   glow: "#34d399" }, // Emerald Mint
    5: { front: [182, 92, 255],  top: [228, 178, 255], side: [118, 42, 198],  inner: [74, 28, 126],  glow: "#c084fc" }, // Electric Violet
    6: { front: [255, 68, 148],  top: [255, 166, 206], side: [192, 28, 96],   inner: [120, 20, 62],  glow: "#f472b6" }, // Hot Magenta
    7: { front: [255, 72, 72],   top: [255, 168, 168], side: [188, 26, 36],   inner: [118, 18, 24],  glow: "#fb7185" }  // Ruby Red
  };

  function wrapCol(c) {
    const m = c % COLS;
    return m < 0 ? m + COLS : m;
  }

  function shadeRGB(rgb, factor) {
    return `rgb(${Math.min(255, Math.max(0, Math.round(rgb[0] * factor)))},${Math.min(255, Math.max(0, Math.round(rgb[1] * factor)))},${Math.min(255, Math.max(0, Math.round(rgb[2] * factor)))})`;
  }

  class Hard3DMahjongTower {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.occupied = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.score = 0;
      this.ringsDestroyed = 0;
      this.level = 1;
      this.gameOver = false;

      this.towerYaw = 0;
      this.targetYaw = 0;
      this.camPitch = 0.36;
      this.shake = 0;

      this.debris = [];
      this.sparks = [];
      this.shockwaves = [];
      this.fallTimer = 0;

      this.buildSteppedTower();
      this.nextPiece = 1 + Math.floor(Math.random() * 7);
      this.nextColor = 1 + Math.floor(Math.random() * 7);
      this.spawnNext();
    }

    buildSteppedTower() {
      const initRings = 9;
      for (let r = 0; r < initRings; r++) {
        const notchStart = wrapCol(Math.floor(r / 2) - 1);
        const notchW = r < 3 ? 2 : (r < 6 ? 3 : 4);
        // Vibrant multi-color banded rings with subtle color variation
        const ringColor = 1 + (Math.floor(r / 2) % 7);
        for (let c = 0; c < COLS; c++) {
          let gap = false;
          for (let n = 0; n < notchW; n++) {
            if (c === wrapCol(notchStart + n)) { gap = true; break; }
          }
          if (!gap) {
            this.occupied[r][c] = ((c + r) % 5 === 0) ? (1 + ((ringColor) % 7)) : ringColor;
          }
        }
      }
    }

    canPlace(piece, col, ring, rot) {
      const cells = window.ModeClassic.rotateCells(piece, rot);
      for (const [dx, dy] of cells) {
        const wc = wrapCol(col + dx);
        const wr = ring + dy;
        if (wr < 0 || wr >= RINGS) return false;
        if (this.occupied[wr][wc] !== 0) return false;
      }
      return true;
    }

    spawnNext() {
      this.piece = this.nextPiece;
      this.pieceColor = this.nextColor;
      this.nextPiece = 1 + Math.floor(Math.random() * 7);
      this.nextColor = 1 + Math.floor(Math.random() * 7);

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
      this.towerYaw += deltaRadians * 0.65;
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

    spawnRingDebris(ringIdx, colorsSnapshot) {
      const y = ringIdx * TILE_H + TILE_H * 0.5;
      this.shockwaves.push({ y, radius: RADIUS, alpha: 1.0, color: "#fde047" });

      for (let c = 0; c < COLS; c++) {
        const ang = (c / COLS) * Math.PI * 2 + this.towerYaw;
        const nx = Math.sin(ang);
        const nz = Math.cos(ang);
        const colId = colorsSnapshot[c] || 1;
        const radialSpd = 4.6 + Math.random() * 4.8;
        this.debris.push({
          x: nx * RADIUS,
          y: y,
          z: nz * RADIUS,
          vx: nx * radialSpd + (Math.random() - 0.5) * 2.0,
          vy: 2.2 + Math.random() * 3.8,
          vz: nz * radialSpd + (Math.random() - 0.5) * 2.0,
          rotX: Math.random() * 6,
          rotY: ang,
          vRotX: (Math.random() - 0.5) * 11,
          vRotY: (Math.random() - 0.5) * 11,
          colorId: colId,
          size: 0.36 + Math.random() * 0.14,
          life: 2.0 + Math.random() * 0.7
        });

        // Glowing neon sparks
        const pal = PALETTE[colId] || PALETTE[1];
        for (let s = 0; s < 3; s++) {
          this.sparks.push({
            x: nx * (RADIUS + 0.2), y: y, z: nz * (RADIUS + 0.2),
            vx: nx * (6 + Math.random() * 6) + (Math.random() - 0.5) * 3,
            vy: 1.5 + Math.random() * 5,
            vz: nz * (6 + Math.random() * 6) + (Math.random() - 0.5) * 3,
            color: pal.glow,
            life: 0.65 + Math.random() * 0.4
          });
        }
      }
    }

    lockAndDetonate() {
      for (const [dx, dy] of window.ModeClassic.rotateCells(this.piece, this.rot)) {
        const wc = wrapCol(this.col + dx);
        const wr = this.ring + dy;
        if (wr >= 0 && wr < RINGS) this.occupied[wr][wc] = this.pieceColor;
      }

      const fullRings = [];
      for (let r = 0; r < RINGS; r++) {
        if (this.occupied[r].every(v => v !== 0)) fullRings.push(r);
      }

      if (fullRings.length > 0) {
        fullRings.reverse();
        this.shake = Math.min(1.0, 0.45 * fullRings.length);

        const snapshots = fullRings.map(r => this.occupied[r].slice());
        fullRings.forEach((ringIdx, order) => {
          setTimeout(() => {
            this.spawnRingDebris(ringIdx, snapshots[order]);
            if (window.BlockAudio) window.BlockAudio.playBreak(order + 1);
          }, order * 120);
        });

        const kept = this.occupied.filter((_, idx) => !fullRings.includes(idx));
        while (kept.length < RINGS) kept.push(Array(COLS).fill(0));
        this.occupied = kept;

        // Replenish vibrant base rings so 3D tower stays majestic
        let topOcc = -1;
        for (let r = RINGS - 1; r >= 0; r--) {
          if (this.occupied[r].some(v => v !== 0)) { topOcc = r; break; }
        }
        if (topOcc < 5) {
          for (let add = 0; add < 2; add++) {
            this.occupied.pop();
            const notch = Math.floor(Math.random() * COLS);
            const colId = 1 + Math.floor(Math.random() * 7);
            const newRing = Array.from({ length: COLS }, (_, c) => (c === notch || c === wrapCol(notch + 1)) ? 0 : colId);
            this.occupied.unshift(newRing);
          }
        }

        const pts = fullRings.length * 600 * this.level;
        this.score += pts;
        this.ringsDestroyed += fullRings.length;
        this.level = 1 + Math.floor(this.ringsDestroyed / 4);
        if (this.cb.onCombo) {
          this.cb.onCombo(fullRings.length >= 2 ? `NỔ THÁP x${fullRings.length}!` : `VỠ VÒNG 3D! +${pts}`);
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
      this.towerYaw += (this.targetYaw - this.towerYaw) * Math.min(1, dt * 11);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.8);

      for (const d of this.debris) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.vy -= 15.5 * dt;
        if (d.y < 0.05) {
          d.y = 0.05;
          d.vy = Math.abs(d.vy) * 0.42;
          d.vx *= 0.84;
          d.vz *= 0.84;
        }
        d.rotX += d.vRotX * dt;
        d.rotY += d.vRotY * dt;
        d.life -= dt;
      }
      this.debris = this.debris.filter(d => d.life > 0);

      for (const s of this.sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        s.vy -= 12 * dt;
        s.life -= dt;
      }
      this.sparks = this.sparks.filter(s => s.life > 0);

      for (const sw of this.shockwaves) {
        sw.radius += 10 * dt;
        sw.alpha -= 2.3 * dt;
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

    // 3D Perspective Camera Projection
    project(x, y, z, cw, ch) {
      const camDist = 12.6;
      const camY = 4.65;
      const relY = y - camY;
      const cp = Math.cos(this.camPitch), sp = Math.sin(this.camPitch);
      const ry = relY * cp + z * sp;
      const rz = -relY * sp + z * cp - camDist;
      const depth = -rz;
      if (depth < 0.8) return null;
      const fov = Math.min(cw, ch) * 1.18;
      const scale = fov / depth;
      const shakeX = this.shake > 0 ? (Math.random() - 0.5) * 12 * this.shake : 0;
      const shakeY = this.shake > 0 ? (Math.random() - 0.5) * 12 * this.shake : 0;
      return {
        x: cw * 0.5 + x * scale + shakeX,
        y: ch * 0.47 - ry * scale + shakeY,
        depth,
        scale
      };
    }

    // Push a true 3D curved cylindrical voxel prism (8 real 3D vertices -> up to 5 visible shaded 3D quads!)
    pushCurvedBlockFaces(faces, col, ring, colorId, isActive, isGhost, cw, ch) {
      const pal = PALETTE[colorId] || PALETTE[1];
      const step = (Math.PI * 2) / COLS;
      const padA = 0.018;
      const padY = 0.032;

      const a0 = col * step + this.towerYaw + padA;
      const a1 = (col + 1) * step + this.towerYaw - padA;
      const aMid = (a0 + a1) * 0.5;
      const y0 = ring * TILE_H + padY;
      const y1 = (ring + 1) * TILE_H - padY;

      const rOut = isActive ? RADIUS + 0.14 : RADIUS;
      const rIn = INNER_RADIUS;

      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);

      // 8 real 3D corners of the curved prism
      const ob0 = this.project(s0 * rOut, y0, c0 * rOut, cw, ch); // outer bottom left
      const ob1 = this.project(s1 * rOut, y0, c1 * rOut, cw, ch); // outer bottom right
      const ot0 = this.project(s0 * rOut, y1, c0 * rOut, cw, ch); // outer top left
      const ot1 = this.project(s1 * rOut, y1, c1 * rOut, cw, ch); // outer top right
      const ib0 = this.project(s0 * rIn,  y0, c0 * rIn,  cw, ch); // inner bottom left
      const ib1 = this.project(s1 * rIn,  y0, c1 * rIn,  cw, ch); // inner bottom right
      const it0 = this.project(s0 * rIn,  y1, c0 * rIn,  cw, ch); // inner top left
      const it1 = this.project(s1 * rIn,  y1, c1 * rIn,  cw, ch); // inner top right

      if (!ob0 || !ob1 || !ot0 || !ot1 || !ib0 || !ib1 || !it0 || !it1) return;

      const cosMid = Math.cos(aMid);
      const sinMid = Math.sin(aMid);
      const alpha = isGhost ? 0.28 : 1.0;

      // Studio 3-point lighting factor
      const keyLight = 0.58 + 0.48 * Math.max(0, cosMid * 0.78 + sinMid * 0.52);

      // 1. Top Beveled 3D Cap (Always visible from our elevated 3/4 camera!)
      const topDepth = (ot0.depth + ot1.depth + it0.depth + it1.depth) * 0.25;
      faces.push({
        pts: [ot0, ot1, it1, it0],
        depth: topDepth - 0.01,
        fill: shadeRGB(pal.top, 0.78 + 0.26 * keyLight),
        stroke: isActive ? "#ffffff" : "rgba(255,255,255,0.28)",
        alpha,
        glow: isActive ? pal.glow : null,
        glossy: true
      });

      // 2. Left & Right Extruded 3D Side Faces (gives deep solid 3D block thickness!)
      if (sinMid > 0.12) {
        // Left radial wall faces camera
        const lDepth = (ob0.depth + ot0.depth + it0.depth + ib0.depth) * 0.25;
        faces.push({
          pts: [ob0, ot0, it0, ib0],
          depth: lDepth,
          fill: shadeRGB(pal.side, 0.72 + 0.35 * sinMid),
          stroke: "rgba(0,0,0,0.32)",
          alpha,
          glossy: false
        });
      }
      if (sinMid < -0.12) {
        // Right radial wall faces camera
        const rDepth = (ob1.depth + ot1.depth + it1.depth + ib1.depth) * 0.25;
        faces.push({
          pts: [ob1, ot1, it1, ib1],
          depth: rDepth,
          fill: shadeRGB(pal.side, 0.65 + 0.35 * (-sinMid)),
          stroke: "rgba(0,0,0,0.32)",
          alpha,
          glossy: false
        });
      }

      // 3. Outer Front Glossy Face OR Inner Shaded Hollow Wall
      if (cosMid > -0.14) {
        const fDepth = (ob0.depth + ob1.depth + ot1.depth + ot0.depth) * 0.25;
        faces.push({
          pts: [ob0, ob1, ot1, ot0],
          depth: fDepth - 0.02,
          fill: shadeRGB(pal.front, keyLight),
          hiColor: shadeRGB(pal.top, Math.min(1.2, keyLight + 0.18)),
          stroke: isActive ? "#ffffff" : "rgba(255,255,255,0.22)",
          alpha,
          glow: isActive ? pal.glow : null,
          bevelFront: !isGhost
        });
      } else {
        // Inside of hollow cylinder visible through the open top and stepped notch
        const iDepth = (ib0.depth + ib1.depth + it1.depth + it0.depth) * 0.25;
        faces.push({
          pts: [ib0, ib1, it1, it0],
          depth: iDepth,
          fill: shadeRGB(pal.inner, 0.65 + 0.3 * Math.abs(cosMid)),
          stroke: "rgba(0,0,0,0.45)",
          alpha,
          glossy: false
        });
      }
    }

    // Push a tumbling 3D rigid-body cube debris
    pushDebrisCube(faces, d, cw, ch) {
      const p = this.project(d.x, d.y, d.z, cw, ch);
      if (!p) return;
      const pal = PALETTE[d.colorId] || PALETTE[1];
      const sz = d.size * p.scale;
      faces.push({
        isCubeDebris: true,
        cx: p.x, cy: p.y, sz,
        rot: d.rotX,
        depth: p.depth,
        front: shadeRGB(pal.front, 1.05),
        top: shadeRGB(pal.top, 1.1),
        side: shadeRGB(pal.side, 0.9),
        glow: pal.glow,
        alpha: Math.min(1, d.life)
      });
    }

    drawStudioPedestal(ctx, cw, ch) {
      const baseP = this.project(0, -0.05, 0, cw, ch);
      if (!baseP) return;
      const rx = (RADIUS + 0.75) * baseP.scale;
      const ry = rx * 0.36;

      ctx.save();
      // Ambient floor neon glow ring
      const glow = ctx.createRadialGradient(baseP.x, baseP.y, rx * 0.25, baseP.x, baseP.y, rx * 1.45);
      glow.addColorStop(0, "rgba(56, 189, 248, 0.26)");
      glow.addColorStop(0.6, "rgba(168, 85, 247, 0.14)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(baseP.x, baseP.y + 8, rx * 1.45, ry * 1.65, 0, 0, Math.PI * 2);
      ctx.fill();

      // Metallic 3D turntable rim
      const rim = ctx.createLinearGradient(baseP.x - rx, baseP.y, baseP.x + rx, baseP.y);
      rim.addColorStop(0, "#1e293b");
      rim.addColorStop(0.5, "#334155");
      rim.addColorStop(1, "#0f172a");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.ellipse(baseP.x, baseP.y + 10, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0b1120";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(baseP.x, baseP.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    render(ctx, cw, ch) {
      // Rich deep cosmic studio backdrop with subtle spotlight behind the 3D tower
      const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.36, 18, cw * 0.5, ch * 0.48, ch * 0.72);
      bg.addColorStop(0, "#1d2648");
      bg.addColorStop(0.45, "#0d1328");
      bg.addColorStop(1, "#050711");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      this.drawStudioPedestal(ctx, cw, ch);

      const faces = [];

      // 1. Tower rings
      for (let r = 0; r < RINGS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.occupied[r][c]) {
            this.pushCurvedBlockFaces(faces, c, r, this.occupied[r][c], false, false, cw, ch);
          }
        }
      }

      // 2. Ghost + Active glowing 3D falling cluster
      if (!this.gameOver) {
        const gRing = this.getGhostRing();
        const cells = window.ModeClassic.rotateCells(this.piece, this.rot);
        for (const [dx, dy] of cells) {
          const wc = wrapCol(this.col + dx);
          this.pushCurvedBlockFaces(faces, wc, gRing + dy, this.pieceColor, false, true, cw, ch);
          this.pushCurvedBlockFaces(faces, wc, this.ring + dy, this.pieceColor, true, false, cw, ch);
        }
      }

      // 3. 3D Rigid-Body Debris
      for (const d of this.debris) {
        this.pushDebrisCube(faces, d, cw, ch);
      }

      // Painter's Algorithm Z-sort (farthest quad to nearest quad -> crisp true 3D occlusion!)
      faces.sort((a, b) => b.depth - a.depth);

      for (const f of faces) {
        ctx.save();
        ctx.globalAlpha = f.alpha;

        if (f.isCubeDebris) {
          ctx.translate(f.cx, f.cy);
          ctx.rotate(f.rot);
          ctx.shadowColor = f.glow;
          ctx.shadowBlur = 8;
          ctx.fillStyle = f.front;
          ctx.fillRect(-f.sz * 0.5, -f.sz * 0.5, f.sz, f.sz);
          ctx.fillStyle = f.top;
          ctx.fillRect(-f.sz * 0.5, -f.sz * 0.5, f.sz, f.sz * 0.28);
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.lineWidth = 1;
          ctx.strokeRect(-f.sz * 0.5, -f.sz * 0.5, f.sz, f.sz);
          ctx.restore();
          continue;
        }

        if (f.glow) {
          ctx.shadowColor = f.glow;
          ctx.shadowBlur = 12;
        }

        const [p0, p1, p2, p3] = f.pts;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.closePath();
        ctx.fillStyle = f.fill;
        ctx.fill();

        // Inner glossy 3D crystal bevel inset on front faces
        if (f.bevelFront) {
          const mx = (p0.x + p1.x + p2.x + p3.x) * 0.25;
          const my = (p0.y + p1.y + p2.y + p3.y) * 0.25;
          const inset = (p) => ({ x: p.x + (mx - p.x) * 0.24, y: p.y + (my - p.y) * 0.24 });
          const q2 = inset(p2), q3 = inset(p3);
          ctx.beginPath();
          ctx.moveTo(p3.x, p3.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(q2.x, q2.y);
          ctx.lineTo(q3.x, q3.y);
          ctx.closePath();
          ctx.fillStyle = f.hiColor;
          ctx.fill();
        }

        ctx.strokeStyle = f.stroke;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Neon Sparks & Explosion Shockwave Rings
      for (const s of this.sparks) {
        const sp = this.project(s.x, s.y, s.z, cw, ch);
        if (!sp) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const sw of this.shockwaves) {
        const p = this.project(0, sw.y, 0, cw, ch);
        if (!p) continue;
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, sw.alpha).toFixed(2)})`;
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, sw.radius * p.scale, sw.radius * p.scale * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    renderNext(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const cells = window.ModeClassic.SHAPES[this.nextPiece];
      const pal = PALETTE[this.nextColor] || PALETTE[1];
      const sz = 9;
      for (const [dx, dy] of cells) {
        const x = w / 2 + dx * sz - sz / 2;
        const y = h / 2 - dy * sz - sz / 2;
        ctx.fillStyle = shadeRGB(pal.front, 1.0);
        ctx.fillRect(x, y, sz - 1, sz - 1);
        ctx.fillStyle = shadeRGB(pal.top, 1.15);
        ctx.fillRect(x, y, sz - 1, 2.5);
      }
    }
  }

  return { Hard3DMahjongTower };
})();
