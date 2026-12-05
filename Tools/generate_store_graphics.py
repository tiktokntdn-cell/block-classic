"""
Generates store-compliant graphics for Apple App Store & Google Play:
1. Release/Assets/AppIcon_1024x1024_AppStore.png (1024x1024 RGB, opaque, no alpha - Apple requirement)
2. Release/Assets/FeatureGraphic_1024x500_GooglePlay.png (1024x500 RGB - Google Play requirement)
Zero external pip dependencies (pure Python stdlib + fast scanline compression).
"""
import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "Release", "Assets")
os.makedirs(OUT, exist_ok=True)


def write_png_rgb(path, width, height, rgb_bytes):
    def chunk(ctype, data):
        c = ctype + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    raw = bytearray()
    stride = width * 3
    for y in range(height):
        raw.append(0)
        start = y * stride
        raw.extend(rgb_bytes[start:start + stride])

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)  # Color type 2 = pure opaque RGB (no alpha)
    idat = zlib.compress(bytes(raw), 6)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", idat))
        f.write(chunk(b"IEND", b""))


def draw_rounded_3d_block(buf, w, h, x0, y0, bw, bh, rgb, radius=24):
    ix0 = max(0, int(x0))
    iy0 = max(0, int(y0))
    ix1 = min(w, int(x0 + bw))
    iy1 = min(h, int(y0 + bh))
    bev = max(8.0, min(bw, bh) * 0.16)
    r0, g0, b0 = rgb

    for y in range(iy0, iy1):
        ly = y - y0
        for x in range(ix0, ix1):
            lx = x - x0
            # Rounded corner mask
            dx = 0.0
            dy = 0.0
            if lx < radius:
                dx = radius - lx
            elif lx > bw - radius:
                dx = lx - (bw - radius)
            if ly < radius:
                dy = radius - ly
            elif ly > bh - radius:
                dy = ly - (bh - radius)
            if dx * dx + dy * dy > radius * radius:
                continue

            # Glossy 3D bevel shading
            shade = 1.0
            if ly < bev and lx < bw - ly:
                shade = 1.32
            elif lx < bev and ly < bh - lx:
                shade = 1.16
            elif ly > bh - bev:
                shade = 0.60
            elif lx > bw - bev:
                shade = 0.72
            else:
                # Subtle inner sheen gradient
                t = (lx / bw * 0.4 + ly / bh * 0.6)
                shade = 1.12 - 0.22 * t

            # Specular gem dot near top-left
            sdx = (lx - bev * 1.35) / (bw * 0.14)
            sdy = (ly - bev * 1.35) / (bh * 0.14)
            spec = math.exp(-(sdx * sdx + sdy * sdy) * 1.6) * 95.0

            idx = (y * w + x) * 3
            buf[idx] = min(255, max(0, int(r0 * shade + spec)))
            buf[idx + 1] = min(255, max(0, int(g0 * shade + spec)))
            buf[idx + 2] = min(255, max(0, int(b0 * shade + spec)))


def generate_app_icon_1024():
    w = h = 1024
    buf = bytearray(w * h * 3)

    # Rich vibrant sapphire-to-cosmic-violet radial backdrop + sunlit top-right glow
    for y in range(h):
        ny = y / float(h)
        row_off = y * w * 3
        for x in range(w):
            nx = x / float(w)
            dx = nx - 0.5
            dy = ny - 0.48
            dist = math.sqrt(dx * dx + dy * dy)
            sun = math.exp(-((nx - 0.85) ** 2 + (ny - 0.14) ** 2) * 8.0)

            r = int(min(255, max(10, 22 + 34 * (1 - ny) + 125 * sun - dist * 20)))
            g = int(min(255, max(16, 44 + 52 * (1 - ny) + 115 * sun - dist * 24)))
            b = int(min(255, max(34, 102 + 78 * (1 - ny) + 40 * sun - dist * 44)))
            idx = row_off + x * 3
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b

    # 3x3 iconic T-shape + Jewel 3D cluster centered cleanly with safe padding for iOS rounded mask
    blocks = [
        (168, 188, 212, 212, (46, 204, 255)),   # Cyan
        (406, 188, 212, 212, (182, 92, 255)),   # Violet
        (644, 188, 212, 212, (255, 68, 148)),   # Hot Pink
        (406, 426, 212, 212, (255, 206, 38)),   # Gold
        (168, 664, 212, 212, (44, 232, 134)),   # Emerald
        (406, 664, 212, 212, (255, 118, 42)),   # Blaze Orange
        (644, 664, 212, 212, (255, 72, 72)),    # Ruby Red
    ]
    for bx, by, bw, bh, col in blocks:
        draw_rounded_3d_block(buf, w, h, bx, by, bw, bh, col, radius=34)

    out_path = os.path.join(OUT, "AppIcon_1024x1024_AppStore.png")
    write_png_rgb(out_path, w, h, buf)
    print(f"Created {out_path} ({w}x{h} opaque RGB)")


def generate_feature_graphic_1024x500():
    w, h = 1024, 500
    buf = bytearray(w * h * 3)

    for y in range(h):
        ny = y / float(h)
        row_off = y * w * 3
        for x in range(w):
            nx = x / float(w)
            glow_l = math.exp(-((nx - 0.24) ** 2 * 5.0 + (ny - 0.50) ** 2 * 3.5))
            glow_r = math.exp(-((nx - 0.78) ** 2 * 4.5 + (ny - 0.42) ** 2 * 3.0))
            r = int(min(255, 12 + 38 * glow_l + 96 * glow_r + 18 * (1 - ny)))
            g = int(min(255, 22 + 78 * glow_l + 44 * glow_r + 26 * (1 - ny)))
            b = int(min(255, 52 + 128 * glow_l + 118 * glow_r + 44 * (1 - ny)))
            idx = row_off + x * 3
            buf[idx] = r
            buf[idx + 1] = g
            buf[idx + 2] = b

    # Left side: 3D Cylinder Tower rings preview silhouette (colorful layered glossy blocks!)
    palette = [
        (46, 204, 255), (255, 118, 42), (255, 206, 38),
        (44, 232, 134), (182, 92, 255), (255, 68, 148)
    ]
    for ring in range(6):
        ry = 385 - ring * 54
        col = palette[ring % len(palette)]
        for c in range(7):
            # Stepped V-notch in center
            if ring >= 3 and c == 3:
                continue
            if ring >= 5 and c in (2, 3, 4):
                continue
            # Slight cylindrical foreshortening on edges
            ang = (c - 3) * 0.36
            bx = 218 + math.sin(ang) * 142 - 22
            bw = max(24, int(44 * math.cos(ang)))
            draw_rounded_3d_block(buf, w, h, bx, ry, bw, 46, col, radius=8)

    # Falling glowing cyan cluster above cylinder
    for bx in (176, 222, 268):
        draw_rounded_3d_block(buf, w, h, bx, 38, 42, 42, (46, 204, 255), radius=8)
    draw_rounded_3d_block(buf, w, h, 222, 84, 42, 42, (46, 204, 255), radius=8)

    # Right side: Stylized 3D Block Classic visual showcase mosaic (3 modes pillars!)
    showcase = [
        # Classic Neon Cluster
        (520, 120, 72, 72, (46, 204, 255)),
        (598, 120, 72, 72, (46, 204, 255)),
        (676, 120, 72, 72, (46, 204, 255)),
        (598, 198, 72, 72, (182, 92, 255)),
        # Jewel Cascade Cluster
        (778, 120, 72, 72, (255, 206, 38)),
        (856, 120, 72, 72, (255, 118, 42)),
        (778, 198, 72, 72, (44, 232, 134)),
        (856, 198, 72, 72, (255, 68, 148)),
        # Lower Accent Bar
        (520, 304, 72, 72, (44, 232, 134)),
        (598, 304, 72, 72, (255, 206, 38)),
        (676, 304, 72, 72, (255, 118, 42)),
        (778, 304, 72, 72, (255, 68, 148)),
        (856, 304, 72, 72, (182, 92, 255)),
    ]
    for bx, by, bw, bh, col in showcase:
        draw_rounded_3d_block(buf, w, h, bx, by, bw, bh, col, radius=14)

    out_path = os.path.join(OUT, "FeatureGraphic_1024x500_GooglePlay.png")
    write_png_rgb(out_path, w, h, buf)
    print(f"Created {out_path} ({w}x{h} opaque RGB)")


if __name__ == "__main__":
    generate_app_icon_1024()
    generate_feature_graphic_1024x500()
