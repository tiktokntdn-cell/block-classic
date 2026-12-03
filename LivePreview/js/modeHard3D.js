// Mode 3: HARD 3D — TRUE HARDWARE-ACCELERATED GPU WebGL 3D ENGINE!
// Faithful monumental hollow 3D cylinder framing from Hard.mp4 (30 tall beveled tiles/ring x 20 rings,
// filling ~90% width, looking down into the deep shaded hollow core), upgraded with vibrant glossy 3D
// sculpted beveled blocks, per-pixel GLSL studio lighting + Fresnel rim light + hollow interior AO,
// and sweeping 360° circumferential wave explosions launching hundreds of real 3D tumbling tiles!
window.ModeHard3D = (function () {
  const COLS = 30;       // 15 visible columns across front half (matches Hard.mp4 14-15 tiles wide!)
  const RINGS = 23;      // Deep tall slender tower with plenty of drop clearance
  const RADIUS = 4.25;   // Sleek, slender silhouette that fits cleanly inside portrait phone margins
  const TILE_W = (2 * Math.PI * RADIUS / COLS) * 0.96;
  const TILE_H = 0.88;   // Tall sleek portrait tiles matching Hard.mp4 proportions
  const TILE_D = 0.50;   // Authentic thick extruded 3D depth

  // Rich glossy 3D gemstone/acrylic vibrant color palette (RGB 0..1)
  const COLORS = {
    1: [0.10, 0.78, 1.00],  // Sapphire Cyan
    2: [1.00, 0.44, 0.12],  // Vivid Tangerine
    3: [1.00, 0.80, 0.10],  // Radiant Gold
    4: [0.12, 0.88, 0.48],  // Emerald Jade
    5: [0.68, 0.30, 1.00],  // Royal Amethyst
    6: [1.00, 0.22, 0.56],  // Hot Ruby Pink
    7: [0.98, 0.24, 0.24]   // Crimson Scarlet
  };

  function wrapCol(c) {
    const m = c % COLS;
    return m < 0 ? m + COLS : m;
  }

  // ---- Minimal Fast 4x4 Matrix Math ----
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4LookAt(eye, center, up) {
    let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
    let len = Math.hypot(zx, zy, zz);
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz);
    xx /= len; xy /= len; xz /= len;

    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let i = 0; i < 4; i++) {
      const bi0 = b[i * 4], bi1 = b[i * 4 + 1], bi2 = b[i * 4 + 2], bi3 = b[i * 4 + 3];
      out[i * 4]     = a[0] * bi0 + a[4] * bi1 + a[8]  * bi2 + a[12] * bi3;
      out[i * 4 + 1] = a[1] * bi0 + a[5] * bi1 + a[9]  * bi2 + a[13] * bi3;
      out[i * 4 + 2] = a[2] * bi0 + a[6] * bi1 + a[10] * bi2 + a[14] * bi3;
      out[i * 4 + 3] = a[3] * bi0 + a[7] * bi1 + a[11] * bi2 + a[15] * bi3;
    }
    return out;
  }

  function buildModelMatrix(px, py, pz, yaw, pitch, roll, sx, sy, sz) {
    const cy = Math.cos(yaw), syw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);

    // R = Ry(yaw) * Rx(pitch) * Rz(roll) * Scale(sx, sy, sz)
    const m00 = (cy * cr + syw * sp * sr) * sx;
    const m01 = (cp * sr) * sx;
    const m02 = (-syw * cr + cy * sp * sr) * sx;

    const m10 = (-cy * sr + syw * sp * cr) * sy;
    const m11 = (cp * cr) * sy;
    const m12 = (syw * sr + cy * sp * cr) * sy;

    const m20 = (syw * cp) * sz;
    const m21 = (-sp) * sz;
    const m22 = (cy * cp) * sz;

    return new Float32Array([
      m00, m01, m02, 0,
      m10, m11, m12, 0,
      m20, m21, m22, 0,
      px,  py,  pz,  1
    ]);
  }

  // ---- Unit Beveled 3D Box Geometry (24 vertices, per-face normals + UVs for per-pixel GLSL bevel shading) ----
  function createBoxGeometry() {
    // Each face: 4 vertices (pos3, norm3, uv2) + 6 indices
    const faces = [
      // Front (+Z)
      { n: [0, 0, 1],  v: [[-0.5,-0.5, 0.5, 0,0], [ 0.5,-0.5, 0.5, 1,0], [ 0.5, 0.5, 0.5, 1,1], [-0.5, 0.5, 0.5, 0,1]] },
      // Back (-Z) — inner cylinder wall
      { n: [0, 0,-1],  v: [[ 0.5,-0.5,-0.5, 0,0], [-0.5,-0.5,-0.5, 1,0], [-0.5, 0.5,-0.5, 1,1], [ 0.5, 0.5,-0.5, 0,1]] },
      // Top (+Y)
      { n: [0, 1, 0],  v: [[-0.5, 0.5, 0.5, 0,0], [ 0.5, 0.5, 0.5, 1,0], [ 0.5, 0.5,-0.5, 1,1], [-0.5, 0.5,-0.5, 0,1]] },
      // Bottom (-Y)
      { n: [0,-1, 0],  v: [[-0.5,-0.5,-0.5, 0,0], [ 0.5,-0.5,-0.5, 1,0], [ 0.5,-0.5, 0.5, 1,1], [-0.5,-0.5, 0.5, 0,1]] },
      // Right (+X)
      { n: [1, 0, 0],  v: [[ 0.5,-0.5, 0.5, 0,0], [ 0.5,-0.5,-0.5, 1,0], [ 0.5, 0.5,-0.5, 1,1], [ 0.5, 0.5, 0.5, 0,1]] },
      // Left (-X)
      { n: [-1,0, 0],  v: [[-0.5,-0.5,-0.5, 0,0], [-0.5,-0.5, 0.5, 1,0], [-0.5, 0.5, 0.5, 1,1], [-0.5, 0.5,-0.5, 0,1]] }
    ];

    const verts = [];
    const indices = [];
    let base = 0;
    for (const f of faces) {
      for (const p of f.v) {
        verts.push(p[0], p[1], p[2], f.n[0], f.n[1], f.n[2], p[3], p[4]);
      }
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      base += 4;
    }
    return {
      vertices: new Float32Array(verts),
      indices: new Uint16Array(indices)
    };
  }

  // ---- Per-Pixel Sculpted Glossy 3D Beveled Shader (Blender/Unity URP Studio Look!) ----
  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;

    uniform mat4 uViewProj;
    uniform mat4 uModel;

    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec2 vUv;
    varying vec3 vLocalNorm;

    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = normalize(mat3(uModel) * aNorm);
      vLocalNorm = aNorm;
      vUv = aUv;
      gl_Position = uViewProj * wp;
    }
  `;

  const FRAG_SRC = `
    precision mediump float;

    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec2 vUv;
    varying vec3 vLocalNorm;

    uniform vec3 uColor;
    uniform vec3 uCamPos;
    uniform float uAlpha;
    uniform float uEmissive;
    uniform float uAOHeight;

    void main() {
      // Sculpted rounded 3D bevel normal perturbation from face UV edges!
      vec2 edge = (vUv - 0.5) * 2.0; // -1..1
      float bx = smoothstep(0.68, 1.0, abs(edge.x)) * sign(edge.x);
      float by = smoothstep(0.68, 1.0, abs(edge.y)) * sign(edge.y);

      vec3 N = normalize(vWorldNorm);
      vec3 upRef = abs(N.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
      vec3 T = normalize(cross(upRef, N));
      vec3 B = normalize(cross(N, T));

      // Bend normal smoothly along all 4 edges -> realistic rounded glossy 3D beveled tile!
      N = normalize(N + T * bx * 0.42 + B * by * 0.42);

      // Subtle darker crease groove right at the tile seam
      float seamDist = max(abs(edge.x), abs(edge.y));
      float seamAO = 1.0 - smoothstep(0.88, 1.0, seamDist) * 0.36;

      // Deep hollow cylinder ambient occlusion (inside wall darker toward bottom)
      float isInnerWall = step(vLocalNorm.z, -0.5);
      float hollowAO = mix(1.0, 0.32 + 0.42 * clamp(uAOHeight, 0.0, 1.0), isInnerWall);

      vec3 V = normalize(uCamPos - vWorldPos);

      // 3-Point Studio Lighting (Key + Cool Rim + Warm Fill)
      vec3 L1 = normalize(vec3(0.55, 0.82, 0.72));
      vec3 L2 = normalize(vec3(-0.75, 0.35, 0.45));
      vec3 L3 = normalize(vec3(0.0, 0.95, -0.35));

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float diff3 = max(dot(N, L3), 0.0);

      // Glossy Blinn-Phong specular highlight on sculpted bevels
      vec3 H1 = normalize(L1 + V);
      float spec1 = pow(max(dot(N, H1), 0.0), 42.0) * 0.85;
      vec3 H2 = normalize(L2 + V);
      float spec2 = pow(max(dot(N, H2), 0.0), 28.0) * 0.35;

      // Fresnel glossy acrylic rim sheen
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2) * 0.42;

      // Subtle glossy top-center gem facet highlight on front faces
      float innerFacet = (1.0 - smoothstep(0.0, 0.72, length(edge - vec2(-0.18, 0.22)))) * 0.16 * step(0.5, vLocalNorm.z);

      vec3 ambient = uColor * 0.32;
      vec3 diffuse = uColor * (diff1 * 0.82 + diff2 * 0.28 + diff3 * 0.18);
      vec3 specular = vec3(1.0, 0.99, 0.96) * spec1 + vec3(0.65, 0.88, 1.0) * spec2;
      vec3 rimCol = mix(uColor, vec3(1.0), 0.55) * fresnel;

      vec3 col = (ambient + diffuse + innerFacet) * seamAO * hollowAO + specular * hollowAO + rimCol * hollowAO;
      col += uColor * uEmissive;

      // Subtle studio contrast & rich color saturation
      col = pow(clamp(col, 0.0, 1.0), vec3(0.94));
      gl_FragColor = vec4(col, uAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error("WebGL Shader Error:", gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  class WebGLRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" })
             || canvas.getContext("experimental-webgl", { antialias: true, alpha: false });
      this.ready = false;
      if (!this.gl) return;

      const gl = this.gl;
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

      this.prog = prog;
      this.aPos = gl.getAttribLocation(prog, "aPos");
      this.aNorm = gl.getAttribLocation(prog, "aNorm");
      this.aUv = gl.getAttribLocation(prog, "aUv");

      this.uViewProj = gl.getUniformLocation(prog, "uViewProj");
      this.uModel = gl.getUniformLocation(prog, "uModel");
      this.uColor = gl.getUniformLocation(prog, "uColor");
      this.uCamPos = gl.getUniformLocation(prog, "uCamPos");
      this.uAlpha = gl.getUniformLocation(prog, "uAlpha");
      this.uEmissive = gl.getUniformLocation(prog, "uEmissive");
      this.uAOHeight = gl.getUniformLocation(prog, "uAOHeight");

      const geo = createBoxGeometry();
      this.indexCount = geo.indices.length;

      this.vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, geo.vertices, gl.STATIC_DRAW);

      this.ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      this.ready = true;
    }

    beginFrame(w, h, eye, target, shakeX, shakeY) {
      if (!this.ready) return;
      const gl = this.gl;
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      // Rich deep dark studio backdrop matching Hard.mp4's dramatic contrast
      gl.clearColor(0.024, 0.032, 0.065, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(this.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);

      const stride = 8 * 4;
      gl.enableVertexAttribArray(this.aPos);
      gl.vertexAttribPointer(this.aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(this.aNorm);
      gl.vertexAttribPointer(this.aNorm, 3, gl.FLOAT, false, stride, 3 * 4);
      gl.enableVertexAttribArray(this.aUv);
      gl.vertexAttribPointer(this.aUv, 2, gl.FLOAT, false, stride, 6 * 4);

      const proj = mat4Perspective(34 * Math.PI / 180, w / Math.max(1, h), 0.5, 160.0);
      const shakenEye = [eye[0] + shakeX, eye[1] + shakeY, eye[2]];
      const view = mat4LookAt(shakenEye, target, [0, 1, 0]);
      const vp = mat4Mul(proj, view);

      gl.uniformMatrix4fv(this.uViewProj, false, vp);
      gl.uniform3f(this.uCamPos, shakenEye[0], shakenEye[1], shakenEye[2]);
    }

    drawBox(modelMat, rgb, alpha, emissive, aoHeight) {
      const gl = this.gl;
      gl.uniformMatrix4fv(this.uModel, false, modelMat);
      gl.uniform3f(this.uColor, rgb[0], rgb[1], rgb[2]);
      gl.uniform1f(this.uAlpha, alpha);
      gl.uniform1f(this.uEmissive, emissive);
      gl.uniform1f(this.uAOHeight, aoHeight);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
    }
  }

  let sharedGL = null;

  class Hard3DMahjongTower {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.occupied = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.fallOffsets = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.fallVels = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.score = 0;
      this.ringsDestroyed = 0;
      this.level = 1;
      this.gameOver = false;

      this.towerYaw = 0;
      this.targetYaw = 0;
      this.shake = 0;

      // Sweeping 360° wave explosion queue + real 3D rigid-body debris + rising bottom ring timer
      this.debris = [];
      this.pendingWaves = [];
      this.fallTimer = 0;
      this.riseTimer = 0;
      this.riseVisualOffset = 0;
      this.dangerWarned = false;

      // Sequential Cascade State Machine: "PLAYING" | "CLEARING" | "FALLING"
      this.phase = "PLAYING";
      this.phaseTimer = 0;
      this.pendingClearRings = [];
      this.chainStep = 0;

      this.buildSteppedTower();
      this.nextPiece = 1 + Math.floor(Math.random() * 7);
      this.nextColor = 1 + Math.floor(Math.random() * 7);
      this.spawnNext();
    }

    getRiseInterval() {
      // Starts at 10.5s at Level 1 and speeds up steadily each level (down to 3.0s)
      return Math.max(3.0, 10.5 - (this.level - 1) * 0.85);
    }

    getRiseProgress() {
      const iv = this.getRiseInterval();
      return { remaining: Math.max(0, iv - this.riseTimer), ratio: Math.min(1, this.riseTimer / iv) };
    }

    pushRisingRing() {
      if (this.gameOver || this.phase !== "PLAYING") return;
      // If highest playable ring already occupied -> Tower overflows -> Game Over
      if (this.occupied[RINGS - 2].some(v => v !== 0)) {
        this.gameOver = true;
        if (this.cb.onGameOver) this.cb.onGameOver(this.score);
        return;
      }

      this.occupied.pop();
      this.fallOffsets.pop();
      this.fallVels.pop();

      const frontCol = wrapCol(Math.round(-this.targetYaw / (Math.PI * 2 / COLS)));
      const gapStart = wrapCol(frontCol - 1 + Math.floor((Math.random() - 0.5) * 3));
      const colId = 1 + Math.floor(Math.random() * 7);
      const newRing = Array.from({ length: COLS }, (_, c) => (c === gapStart || c === wrapCol(gapStart + 1)) ? 0 : colId);

      this.occupied.unshift(newRing);
      this.fallOffsets.unshift(Array(COLS).fill(0));
      this.fallVels.unshift(Array(COLS).fill(0));
      this.riseVisualOffset = -TILE_H; // Smooth upward heave animation!
      this.shake = Math.max(this.shake, 0.25);

      if (!this.canPlace(this.piece, this.col, this.ring, this.rot)) {
        if (this.canPlace(this.piece, this.col, this.ring + 1, this.rot)) this.ring++;
      }
      if (window.BlockAudio) window.BlockAudio.playRiseRumble();

      const high = this.occupied[RINGS - 5].some(v => v !== 0);
      if (high && !this.dangerWarned && window.BlockVoice) {
        this.dangerWarned = true;
        window.BlockVoice.speak("danger", false);
      } else if (!high) {
        this.dangerWarned = false;
      }
    }

    // Sculpt the iconic massive stepped spiral hollow cylinder centered DEAD-FRONT matching Hard.mp4 (15 visible rings x 15 front cols)!
    buildSteppedTower() {
      const initRings = 15;
      for (let r = 0; r < initRings; r++) {
        // Symmetrical V-stepped spiral staircase gap right in the center front (just like Hard.mp4 00:00!)
        const notchW = r < 4 ? 2 : (r < 8 ? 3 : (r < 11 ? 5 : (r < 13 ? 7 : 9)));
        const shift = Math.floor((r - 5) * 0.32);
        const notchStart = wrapCol(-Math.floor(notchW / 2) + shift);
        const ringColor = 1 + (Math.floor(r / 2) % 7);
        for (let c = 0; c < COLS; c++) {
          let gap = false;
          for (let n = 0; n < notchW; n++) {
            if (c === wrapCol(notchStart + n)) { gap = true; break; }
          }
          if (!gap) {
            this.occupied[r][c] = ringColor;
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
      if (this.gameOver || this.phase !== "PLAYING") return false;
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
      this.towerYaw += deltaRadians * 0.72;
    }

    rotate() {
      if (this.gameOver || this.phase !== "PLAYING") return false;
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
      if (this.gameOver || this.phase !== "PLAYING") return;
      while (this.canPlace(this.piece, this.col, this.ring - 1, this.rot)) this.ring--;
      this.lockAndDetonate();
    }

    // Launches a sweeping 360° wave of flying 3D rigid-body tiles (just like Hard.mp4 00:01-00:05!)
    queueRingWaveExplosion(ringIdx, colorsSnapshot, delaySec) {
      this.pendingWaves.push({
        ringIdx,
        colors: colorsSnapshot,
        delay: delaySec,
        colProgress: 0
      });
    }

    spawnSingleTileDebris(col, ringIdx, colorId) {
      const ang = (col / COLS) * Math.PI * 2 + this.towerYaw;
      const nx = Math.sin(ang);
      const nz = Math.cos(ang);
      const y = ringIdx * TILE_H;
      // Spawn main shattered block + 2 energetic 3D mini chunks for huge satisfying debris shower!
      for (let k = 0; k < 2; k++) {
        const spd = (k === 0 ? 5.2 : 7.5) + Math.random() * 4.2;
        const scale = k === 0 ? 0.92 : 0.56;
        this.debris.push({
          x: nx * (RADIUS + 0.15),
          y: y + (Math.random() - 0.5) * 0.25,
          z: nz * (RADIUS + 0.15),
          vx: nx * spd + (Math.random() - 0.5) * 2.4,
          vy: (k === 0 ? 2.4 : 4.2) + Math.random() * 3.0,
          vz: nz * spd + (Math.random() - 0.5) * 2.4,
          yaw: ang,
          pitch: Math.random() * 3.14,
          roll: Math.random() * 3.14,
          vyaw: (Math.random() - 0.5) * 11,
          vpitch: (Math.random() - 0.5) * 13,
          vroll: (Math.random() - 0.5) * 12,
          colorId: colorId || 1,
          scale,
          life: 2.3 + Math.random() * 0.7
        });
      }
    }

    findFullRings() {
      const full = [];
      for (let r = 0; r < RINGS; r++) {
        if (this.occupied[r].every(v => v !== 0)) full.push(r);
      }
      return full;
    }

    // STEP 1 of Sequential 3D Cascade: Glow & detonate completed 360° ring(s) FIRST (0.34s beat before upper bricks fall!)
    beginClearStep(fullRings) {
      this.phase = "CLEARING";
      this.phaseTimer = 0.34;
      this.pendingClearRings = fullRings.slice();
      this.chainStep++;
      this.shake = Math.min(1.0, 0.45 + 0.18 * this.chainStep);

      const ordered = fullRings.slice().reverse();
      ordered.forEach((ringIdx, i) => {
        this.queueRingWaveExplosion(ringIdx, this.occupied[ringIdx].slice(), i * 0.08);
      });
      if (window.BlockAudio) window.BlockAudio.playBreak(this.chainStep);

      const gained = fullRings.length; // 1 destroyed ring = 1 point!
      this.score += gained;
      this.ringsDestroyed += gained;
      this.level = 1 + Math.floor(this.ringsDestroyed / 3);

      if (this.cb.onCombo) {
        this.cb.onCombo(this.chainStep >= 2 ? `NỔ LIÊN HOÀN x${this.chainStep}! (+${gained})` : `VỠ VÒNG +${gained} ĐIỂM!`);
      }
      if (this.cb.onProgress) this.cb.onProgress(this.score, this.ringsDestroyed, this.level, this.chainStep, gained);
    }

    // STEP 2 of Sequential 3D Cascade: Erase detonated ring(s), then drop EVERY leftover upper 3D brick into empty gaps below!
    finishClearAndStartGravityFall() {
      for (const r of this.pendingClearRings) {
        for (let c = 0; c < COLS; c++) this.occupied[r][c] = 0;
      }
      this.pendingClearRings = [];

      let anyFalling = false;
      for (let c = 0; c < COLS; c++) {
        let writeR = 0;
        for (let readR = 0; readR < RINGS; readR++) {
          if (this.occupied[readR][c] !== 0) {
            if (writeR !== readR) {
              const dropDist = (readR - writeR) * TILE_H;
              this.occupied[writeR][c] = this.occupied[readR][c];
              this.occupied[readR][c] = 0;
              this.fallOffsets[writeR][c] = dropDist;
              this.fallVels[writeR][c] = 1.6;
              anyFalling = true;
            }
            writeR++;
          }
        }
      }

      if (anyFalling) {
        this.phase = "FALLING";
      } else {
        this.finishCascadeOrNextStep();
      }
    }

    // STEP 3 of Sequential 3D Cascade: Always clear BOTTOM-MOST full ring first -> drop upper 3D bricks -> re-check!
    finishCascadeOrNextStep() {
      const nextFull = this.findFullRings();
      if (nextFull.length > 0) {
        this.beginClearStep([nextFull[0]]);
      } else {
        // Keep tower tall & monumental once entire chain finishes
        let topOcc = -1;
        for (let r = RINGS - 1; r >= 0; r--) {
          if (this.occupied[r].some(v => v !== 0)) { topOcc = r; break; }
        }
        if (topOcc < 9) {
          for (let add = 0; add < 3; add++) {
            this.occupied.pop();
            this.fallOffsets.pop();
            this.fallVels.pop();
            const notch = Math.floor(Math.random() * COLS);
            const colId = 1 + Math.floor(Math.random() * 7);
            const newRing = Array.from({ length: COLS }, (_, c) => (c === notch || c === wrapCol(notch + 1)) ? 0 : colId);
            this.occupied.unshift(newRing);
            this.fallOffsets.unshift(Array(COLS).fill(0));
            this.fallVels.unshift(Array(COLS).fill(0));
          }
        }
        this.phase = "PLAYING";
        this.spawnNext();
      }
    }

    lockAndDetonate() {
      for (const [dx, dy] of window.ModeClassic.rotateCells(this.piece, this.rot)) {
        const wc = wrapCol(this.col + dx);
        const wr = this.ring + dy;
        if (wr >= 0 && wr < RINGS) this.occupied[wr][wc] = this.pieceColor;
      }

      this.chainStep = 0;
      const fullRings = this.findFullRings();
      if (fullRings.length > 0) {
        this.beginClearStep([fullRings[0]]);
      } else {
        if (window.BlockAudio) window.BlockAudio.playLand();
        if (this.cb.onProgress) this.cb.onProgress(this.score, this.ringsDestroyed, this.level, 0, 0);
        this.spawnNext();
      }
    }

    // Scripted 3-Stage Sequential 3D Cylinder Cascade Demo (Clear Ring -> Drop Leftover 3D Bricks -> Clear Ring 2 -> Drop -> Clear Ring 3!)
    triggerCascadeDemo() {
      this.occupied = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.fallOffsets = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.fallVels = Array.from({ length: RINGS }, () => Array(COLS).fill(0));
      this.targetYaw = 0;
      this.towerYaw = 0;

      // Base intact rings 0..4 with front notch so tower stays tall
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < COLS; c++) {
          this.occupied[r][c] = (c === 0 || c === 1 || c === COLS - 1) ? 0 : (1 + (r % 7));
        }
      }
      // STAGE 1 (Ring 5): FULL Cyan ring -> explodes first!
      for (let c = 0; c < COLS; c++) this.occupied[5][c] = 1;
      // STAGE 2 (Ring 6): Gold ring missing front cols 0, 1, 2 -> leftover Gold bricks perched up at Ring 9!
      for (let c = 0; c < COLS; c++) if (c !== 0 && c !== 1 && c !== 2) this.occupied[6][c] = 3;
      this.occupied[9][0] = 3; this.occupied[9][1] = 3; this.occupied[9][2] = 3;
      // STAGE 3 (Ring 7): Magenta ring missing front cols 29, 0, 1 -> leftover Magenta bricks perched up at Ring 12!
      for (let c = 0; c < COLS; c++) if (c !== COLS - 1 && c !== 0 && c !== 1) this.occupied[7][c] = 6;
      this.occupied[12][COLS - 1] = 6; this.occupied[12][0] = 6; this.occupied[12][1] = 6;
      // Extra upper carved wall rings 8..13 on flanks + leftover bricks at top so you see them drop cleanly!
      for (let r = 8; r < 14; r++) {
        for (let c = 4; c < COLS - 3; c++) this.occupied[r][c] = 1 + (Math.floor(r / 2) % 7);
      }

      this.chainStep = 0;
      this.beginClearStep([5]);
    }

    update(dt) {
      this.towerYaw += (this.targetYaw - this.towerYaw) * Math.min(1, dt * 11);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.6);

      if (this.riseVisualOffset < -0.001) {
        this.riseVisualOffset = Math.min(0, this.riseVisualOffset + dt * 4.2);
      }

      // Process sweeping 360° wave explosions
      for (const w of this.pendingWaves) {
        if (w.delay > 0) { w.delay -= dt; continue; }
        const stepCols = Math.ceil(COLS * dt * 4.5);
        for (let s = 0; s < stepCols && w.colProgress < COLS; s++) {
          this.spawnSingleTileDebris(w.colProgress, w.ringIdx, w.colors[w.colProgress]);
          w.colProgress++;
        }
      }
      this.pendingWaves = this.pendingWaves.filter(w => w.colProgress < COLS);

      // Update 3D rigid-body debris with gravity & bounce
      for (const d of this.debris) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        d.vy -= 17.5 * dt;
        if (d.y < -1.5) {
          d.y = -1.5;
          d.vy = Math.abs(d.vy) * 0.42;
          d.vx *= 0.85;
          d.vz *= 0.85;
        }
        d.yaw += d.vyaw * dt;
        d.pitch += d.vpitch * dt;
        d.roll += d.vroll * dt;
        d.life -= dt;
      }
      this.debris = this.debris.filter(d => d.life > 0);

      if (this.gameOver) return;

      // Sequential Cascade Phase 1: CLEARING (hold glowing exploding ring for 0.34s!)
      if (this.phase === "CLEARING") {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) {
          this.finishClearAndStartGravityFall();
        }
        return;
      }

      // Sequential Cascade Phase 2: FALLING (visibly drop ALL leftover 3D bricks with real gravity!)
      if (this.phase === "FALLING") {
        let stillFalling = false;
        for (let r = 0; r < RINGS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (this.fallOffsets[r][c] > 0) {
              this.fallVels[r][c] += 26.0 * dt;
              this.fallOffsets[r][c] -= this.fallVels[r][c] * dt;
              if (this.fallOffsets[r][c] <= 0) {
                this.fallOffsets[r][c] = 0;
                this.fallVels[r][c] = 0;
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
      const interval = Math.max(0.28, 0.95 - (this.level - 1) * 0.06);
      if (this.fallTimer >= interval) {
        this.fallTimer = 0;
        if (!this.move(0, -1)) this.lockAndDetonate();
      }

      this.riseTimer += dt;
      if (this.riseTimer >= this.getRiseInterval()) {
        this.riseTimer = 0;
        this.pushRisingRing();
      }
    }

    renderWebGL(canvas3D, cw, ch) {
      if (!sharedGL || sharedGL.canvas !== canvas3D) {
        sharedGL = new WebGLRenderer(canvas3D);
      }
      if (!sharedGL.ready) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.floor(cw * dpr);
      const ph = Math.floor(ch * dpr);

      // Slender Hard.mp4 Camera: entire 3D cylinder fits cleanly inside portrait margins (~82% width, zero edge clipping!)
      const eye = [0, 20.5, 31.2];
      const target = [0, 8.2, 0];
      const sx = this.shake > 0 ? (Math.random() - 0.5) * 0.45 * this.shake : 0;
      const sy = this.shake > 0 ? (Math.random() - 0.5) * 0.45 * this.shake : 0;

      sharedGL.beginFrame(pw, ph, eye, target, sx, sy);

      // 1. Opaque 3D Sculpted Cylinder Tower Tiles (glows bright white-gold during CLEARING beat!)
      for (let r = 0; r < RINGS; r++) {
        const aoH = r / RINGS;
        const isFlashingRing = (this.phase === "CLEARING" && this.pendingClearRings.includes(r));
        for (let c = 0; c < COLS; c++) {
          const cid = this.occupied[r][c];
          if (!cid) continue;
          const y = r * TILE_H + this.fallOffsets[r][c] + this.riseVisualOffset;
          const ang = (c / COLS) * Math.PI * 2 + this.towerYaw;
          const x = Math.sin(ang) * RADIUS;
          const z = Math.cos(ang) * RADIUS;
          const mat = buildModelMatrix(x, y, z, ang, 0, 0, TILE_W, TILE_H * 0.95, TILE_D);
          sharedGL.drawBox(mat, isFlashingRing ? [1.0, 0.94, 0.55] : (COLORS[cid] || COLORS[1]), 1.0, isFlashingRing ? 0.65 : 0.02, aoH);
        }
      }

      // 2. Active Glowing Falling 3D Cluster (hidden while sequential cascade animates!)
      if (!this.gameOver && this.phase === "PLAYING") {
        const cells = window.ModeClassic.rotateCells(this.piece, this.rot);
        const rgb = COLORS[this.pieceColor] || COLORS[1];
        for (const [dx, dy] of cells) {
          const wc = wrapCol(this.col + dx);
          const ang = (wc / COLS) * Math.PI * 2 + this.towerYaw;
          const x = Math.sin(ang) * (RADIUS + 0.08);
          const z = Math.cos(ang) * (RADIUS + 0.08);
          const mat = buildModelMatrix(x, (this.ring + dy) * TILE_H, z, ang, 0, 0, TILE_W * 1.02, TILE_H * 0.96, TILE_D * 1.08);
          sharedGL.drawBox(mat, rgb, 1.0, 0.24, 1.0);
        }
      }

      // 3. Flying Tumbling 3D Rigid-Body Debris
      for (const d of this.debris) {
        const rgb = COLORS[d.colorId] || COLORS[1];
        const s = d.scale;
        const mat = buildModelMatrix(d.x, d.y, d.z, d.yaw, d.pitch, d.roll, TILE_W * s, TILE_H * s, TILE_D * s);
        sharedGL.drawBox(mat, rgb, Math.min(1.0, d.life), 0.14, 1.0);
      }

      // 4. Translucent Ghost Landing Guide (drawn last with depthWrite=false, only during PLAYING)
      if (!this.gameOver && this.phase === "PLAYING") {
        const gl = sharedGL.gl;
        gl.depthMask(false);
        const gRing = this.getGhostRing();
        const cells = window.ModeClassic.rotateCells(this.piece, this.rot);
        const rgb = COLORS[this.pieceColor] || COLORS[1];
        for (const [dx, dy] of cells) {
          const wc = wrapCol(this.col + dx);
          const ang = (wc / COLS) * Math.PI * 2 + this.towerYaw;
          const x = Math.sin(ang) * (RADIUS + 0.04);
          const z = Math.cos(ang) * (RADIUS + 0.04);
          const mat = buildModelMatrix(x, (gRing + dy) * TILE_H, z, ang, 0, 0, TILE_W, TILE_H * 0.94, TILE_D);
          sharedGL.drawBox(mat, rgb, 0.28, 0.35, 1.0);
        }
        gl.depthMask(true);
      }
    }

    renderNext(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      const cells = window.ModeClassic.SHAPES[this.nextPiece];
      const rgb = COLORS[this.nextColor] || COLORS[1];
      const css = `rgb(${Math.round(rgb[0]*255)},${Math.round(rgb[1]*255)},${Math.round(rgb[2]*255)})`;
      const sz = 9;
      for (const [dx, dy] of cells) {
        const x = w / 2 + dx * sz - sz / 2;
        const y = h / 2 - dy * sz - sz / 2;
        ctx.fillStyle = css;
        ctx.fillRect(x, y, sz - 1, sz - 1);
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.fillRect(x, y, sz - 1, 2.5);
      }
    }
  }

  return { Hard3DMahjongTower, COLS };
})();
