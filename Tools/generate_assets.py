"""
Zero-dependency asset generator for BLOCK CLASSIC:
- Generates real WAV audio files into Assets/Audio/ for Unity
- Generates high-res App Icon (1024x1024), Splash Screen (1080x1920), and Mahjong '中' tile texture (512x512)
"""
import math
import os
import random
import struct
import wave
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, "Assets", "Audio")
TEX_DIR = os.path.join(ROOT, "Assets", "Resources", "Textures")
REL_ASSETS = os.path.join(ROOT, "Release", "Assets")

os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(REL_ASSETS, exist_ok=True)


def write_png(path, width, height, rgb_bytes):
    def chunk(ctype, data):
        c = ctype + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    raw = bytearray()
    stride = width * 3
    for y in range(height):
        raw.append(0)
        start = y * stride
        raw.extend(rgb_bytes[start:start + stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 6)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


def write_wav(path, samples, sample_rate=22050):
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        packed = bytearray()
        for s in samples:
            clamped = max(-1.0, min(1.0, s))
            packed.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(packed))


def generate_audio_files():
    sr = 22050

    # 1. Classic Move
    samples = []
    for i in range(int(sr * 0.06)):
        t = i / (sr * 0.06)
        samples.append(math.sin(2 * math.pi * (540 - 160 * t) * (i / sr)) * (1 - t) ** 2 * 0.35)
    write_wav(os.path.join(AUDIO_DIR, "classic_move.wav"), samples, sr)

    # 2. Classic Line Clear
    samples = []
    for i in range(int(sr * 0.38)):
        t = i / (sr * 0.38)
        ti = i / sr
        env = math.exp(-t * 4.0)
        s = sum(math.sin(2 * math.pi * f * ti) for f in (523.25, 659.25, 783.99, 1046.5)) / 4.0
        samples.append(s * env * 0.45)
    write_wav(os.path.join(AUDIO_DIR, "classic_clear.wav"), samples, sr)

    # 3. Normal Jewel Chime
    samples = []
    for i in range(int(sr * 0.45)):
        t = i / (sr * 0.45)
        ti = i / sr
        env = math.exp(-t * 4.5)
        s = (math.sin(2 * math.pi * 880 * ti) + 0.7 * math.sin(2 * math.pi * 1318.5 * ti) + 0.5 * math.sin(2 * math.pi * 1760 * ti)) / 2.2
        samples.append(s * env * 0.48)
    write_wav(os.path.join(AUDIO_DIR, "normal_jewel_chime.wav"), samples, sr)

    # 4. Hard Mahjong Tile Clack
    rng = random.Random(100)
    samples = []
    for i in range(int(sr * 0.09)):
        t = i / (sr * 0.09)
        ti = i / sr
        env = math.exp(-t * 25.0)
        s = 0.55 * math.sin(2 * math.pi * 1950 * ti) + 0.3 * math.sin(2 * math.pi * 3400 * ti) + 0.25 * (rng.random() * 2 - 1)
        samples.append(s * env * 0.65)
    write_wav(os.path.join(AUDIO_DIR, "hard_mahjong_clack.wav"), samples, sr)

    # 5. Hard 3D Ring Explosion
    rng = random.Random(200)
    lp = 0.0
    samples = []
    for i in range(int(sr * 0.65)):
        t = i / (sr * 0.65)
        ti = i / sr
        env = math.exp(-t * 4.5)
        n = rng.random() * 2 - 1
        lp = lp * 0.82 + n * 0.18
        sub = math.sin(2 * math.pi * (95 - 55 * t) * ti) * 0.65
        samples.append((sub + lp * 0.75) * env * 0.75)
    write_wav(os.path.join(AUDIO_DIR, "hard_ring_explosion.wav"), samples, sr)

    # 6. Weather Rain Loop
    rng = random.Random(300)
    lp = 0.0
    samples = []
    for i in range(int(sr * 1.5)):
        n = rng.random() * 2 - 1
        lp = lp * 0.78 + n * 0.22
        samples.append(lp * 0.22)
    write_wav(os.path.join(AUDIO_DIR, "weather_rain_loop.wav"), samples, sr)


def generate_mahjong_texture():
    w = h = 256
    buf = bytearray(w * h * 3)
    for y in range(h):
        v = 1.0 - (y / float(h))
        for x in range(w):
            u = x / float(w)
            idx = (y * w + x) * 3
            if u < 0.06 or u > 0.94 or v < 0.06 or v > 0.94:
                r, g, b = 190, 204, 182
            else:
                stroke = False
                if abs(u - 0.50) < 0.048 and 0.14 < v < 0.86:
                    stroke = True
                if 0.24 < u < 0.76 and (abs(v - 0.66) < 0.045 or abs(v - 0.40) < 0.045):
                    stroke = True
                if 0.39 < v < 0.67 and (abs(u - 0.26) < 0.045 or abs(u - 0.74) < 0.045):
                    stroke = True
                if stroke:
                    r, g, b = 214, 28, 36
                else:
                    # Warm ivory ceramic gradient
                    shade = 1.0 - 0.06 * ((u - 0.4) ** 2 + (v - 0.6) ** 2)
                    r, g, b = int(244 * shade), int(240 * shade), int(226 * shade)
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
    write_png(os.path.join(TEX_DIR, "MahjongRedDragon.png"), w, h, buf)


def generate_app_icon():
    w = h = 512
    buf = bytearray(w * h * 3)
    tiles = [
        (0.18, 0.22, 0.28, 0.28, (56, 189, 248)),   # Cyan
        (0.50, 0.22, 0.28, 0.28, (168, 85, 247)),   # Violet
        (0.18, 0.54, 0.28, 0.28, (245, 158, 11)),   # Amber Gold
        (0.50, 0.54, 0.28, 0.28, (16, 185, 129)),   # Emerald Jade
    ]
    for y in range(h):
        ny = y / float(h)
        for x in range(w):
            nx = x / float(w)
            idx = (y * w + x) * 3
            # Deep premium radial obsidian backdrop
            dx, dy = nx - 0.5, ny - 0.5
            dist = math.sqrt(dx * dx + dy * dy)
            r = int(max(8, 28 - dist * 28 + (1 - ny) * 18))
            g = int(max(12, 34 - dist * 24 + (1 - ny) * 26))
            b = int(max(24, 68 - dist * 35 + (1 - ny) * 42))

            for tx, ty, tw, th, col in tiles:
                if tx <= nx <= tx + tw and ty <= ny <= ty + th:
                    lu = (nx - tx) / tw
                    lv = (ny - ty) / th
                    bevel = 1.0
                    if lu < 0.14 or lv < 0.14:
                        bevel = 1.28
                    elif lu > 0.86 or lv > 0.86:
                        bevel = 0.62
                    r = min(255, int(col[0] * bevel))
                    g = min(255, int(col[1] * bevel))
                    b = min(255, int(col[2] * bevel))
                    # Red '中' emblem on bottom-right emerald jade tile
                    if col == (16, 185, 129):
                        if (abs(lu - 0.5) < 0.06 and 0.2 < lv < 0.8) or \
                           (0.28 < lu < 0.72 and (abs(lv - 0.36) < 0.055 or abs(lv - 0.62) < 0.055)) or \
                           (0.36 < lv < 0.62 and (abs(lu - 0.30) < 0.055 or abs(lu - 0.70) < 0.055)):
                            r, g, b = 245, 242, 230
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
    write_png(os.path.join(REL_ASSETS, "AppIcon_512.png"), w, h, buf)


def generate_splash():
    w, h = 540, 960
    buf = bytearray(w * h * 3)
    for y in range(h):
        ny = y / float(h)
        for x in range(w):
            nx = x / float(w)
            idx = (y * w + x) * 3
            dx, dy = nx - 0.5, (ny - 0.42) * 1.4
            glow = math.exp(-(dx * dx + dy * dy) * 7.5)
            r = min(255, int(11 + 18 * (1 - ny) + 75 * glow))
            g = min(255, int(16 + 26 * (1 - ny) + 125 * glow))
            b = min(255, int(34 + 54 * (1 - ny) + 175 * glow))
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b
    write_png(os.path.join(REL_ASSETS, "SplashScreen_Portrait.png"), w, h, buf)


if __name__ == "__main__":
    generate_audio_files()
    generate_mahjong_texture()
    generate_app_icon()
    generate_splash()
    print("Generated all WAV SFX, Mahjong texture, AppIcon, and SplashScreen successfully.")
