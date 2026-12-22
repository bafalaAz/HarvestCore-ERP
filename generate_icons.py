#!/usr/bin/env python3
"""Generate FoodFlow ERP SVG, PNG (16..1024), Apple .icns, and Windows .ico icons."""
import os
import struct
import subprocess
import zlib

ROOT = os.path.dirname(os.path.abspath(__file__))
ICONS_DIR = os.path.join(ROOT, "assets", "icons")
os.makedirs(ICONS_DIR, exist_ok=True)

ICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E5631"/>
      <stop offset="100%" stop-color="#11331D"/>
    </linearGradient>
    <linearGradient id="leafA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7EE29A"/>
      <stop offset="100%" stop-color="#2E8B57"/>
    </linearGradient>
    <linearGradient id="leafB" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#A8F0BC"/>
      <stop offset="100%" stop-color="#48B86B"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="116" fill="url(#bg)"/>
  <circle cx="256" cy="256" r="192" fill="#FFFFFF" opacity="0.06"/>
  <path d="M256 384 C256 260, 198 188, 118 164 C118 258, 166 346, 256 384 Z" fill="url(#leafA)"/>
  <path d="M256 384 C256 244, 326 164, 404 134 C402 246, 352 344, 256 384 Z" fill="url(#leafB)"/>
  <path d="M256 384 C244 290, 260 218, 294 160 C272 224, 268 298, 256 384 Z" fill="#FFFFFF" opacity="0.88"/>
  <rect x="247" y="366" width="18" height="44" rx="9" fill="#8AE6A4"/>
</svg>
"""

svg_path = os.path.join(ICONS_DIR, "icon.svg")
with open(svg_path, "w", encoding="utf-8") as f:
    f.write(ICON_SVG)

def render_png_pure(size: int) -> bytes:
    """Pure-Python high-quality antialiased FoodFlow ERP icon rasterizer (no Pillow needed)."""
    w = h = size
    raw = bytearray()
    cx = w * 0.5
    cy = h * 0.5
    r_corner = size * 0.226
    for y in range(h):
        raw.append(0)
        fy = y / size
        for x in range(w):
            fx = x / size
            # Rounded square signed distance
            dx = abs(x + 0.5 - cx) - (w * 0.5 - r_corner)
            dy = abs(y + 0.5 - cy) - (h * 0.5 - r_corner)
            ox = max(dx, 0.0)
            oy = max(dy, 0.0)
            dist = (ox * ox + oy * oy) ** 0.5 + min(max(dx, dy), 0.0) - r_corner
            alpha = max(0.0, min(1.0, 0.5 - dist))
            if alpha <= 0.0:
                raw.extend((0, 0, 0, 0))
                continue

            # Rich forest green background gradient
            t = (fx + fy) * 0.5
            r = 30 * (1 - t) + 16 * t
            g = 86 * (1 - t) + 50 * t
            b = 49 * (1 - t) + 29 * t

            # Subtle inner halo
            d_center = ((fx - 0.5) ** 2 + (fy - 0.48) ** 2) ** 0.5
            if d_center < 0.38:
                halo = (1.0 - d_center / 0.38) * 14.0
                r += halo * 0.4
                g += halo
                b += halo * 0.6

            # Left leaf shape (rotated organic almond)
            lx = fx - 0.36
            ly = fy - 0.52
            # rotate -34 deg
            u1 = lx * 0.829 - ly * 0.559
            v1 = lx * 0.559 + ly * 0.829
            in_left = (u1 / 0.135) ** 2 + (v1 / 0.245) ** 2
            if in_left < 1.0 and fy < 0.74:
                lt = max(0.0, min(1.0, (0.74 - fy) / 0.44))
                lr = 54 + 68 * lt
                lg = 152 + 78 * lt
                lb = 88 + 64 * lt
                blend = min(1.0, (1.0 - in_left) * 8.0)
                r = r * (1 - blend) + lr * blend
                g = g * (1 - blend) + lg * blend
                b = b * (1 - blend) + lb * blend

            # Right leaf shape (larger vibrant sprout)
            rx = fx - 0.635
            ry = fy - 0.49
            u2 = rx * 0.819 + ry * 0.574
            v2 = -rx * 0.574 + ry * 0.819
            in_right = (u2 / 0.145) ** 2 + (v2 / 0.275) ** 2
            if in_right < 1.0 and fy < 0.75:
                rt = max(0.0, min(1.0, (0.75 - fy) / 0.50))
                rr = 76 + 96 * rt
                rg = 188 + 56 * rt
                rb = 112 + 76 * rt
                blend = min(1.0, (1.0 - in_right) * 8.0)
                r = r * (1 - blend) + rr * blend
                g = g * (1 - blend) + rg * blend
                b = b * (1 - blend) + rb * blend

            # Crisp white center vein + stem
            if 0.68 <= fy <= 0.81 and abs(fx - 0.5) < 0.022:
                blend = max(0.0, min(1.0, (0.022 - abs(fx - 0.5)) * 120.0))
                r = r * (1 - blend) + 150 * blend
                g = g * (1 - blend) + 236 * blend
                b = b * (1 - blend) + 174 * blend

            # Top highlight gleam on right leaf vein
            if 0.34 <= fy <= 0.72:
                vein_x = 0.50 + (0.72 - fy) * 0.24
                if abs(fx - vein_x) < 0.011:
                    blend = max(0.0, min(1.0, (0.011 - abs(fx - vein_x)) * 140.0)) * 0.85
                    r = r * (1 - blend) + 245 * blend
                    g = g * (1 - blend) + 255 * blend
                    b = b * (1 - blend) + 248 * blend

            raw.extend((
                max(0, min(255, int(r))),
                max(0, min(255, int(g))),
                max(0, min(255, int(b))),
                max(0, min(255, int(alpha * 255))),
            ))

    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 9)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")

# Generate 1024px master PNG directly and re-encode via sips so Apple iconutil validates sRGB/metadata cleanly
raw_master = os.path.join(ICONS_DIR, "_raw_master.png")
master_png = os.path.join(ICONS_DIR, "icon-1024.png")
with open(raw_master, "wb") as f:
    f.write(render_png_pure(512))

subprocess.run(["sips", "-s", "format", "png", "-z", "1024", "1024", raw_master, "--out", master_png], check=True, stdout=subprocess.DEVNULL)
os.remove(raw_master)

for sz in [512, 256, 192, 180, 128, 64, 48, 32, 16]:
    out = os.path.join(ICONS_DIR, f"icon-{sz}.png")
    subprocess.run(["sips", "-s", "format", "png", "-z", str(sz), str(sz), master_png, "--out", out], check=True, stdout=subprocess.DEVNULL)

# Apple Touch Icon
subprocess.run(["cp", os.path.join(ICONS_DIR, "icon-180.png"), os.path.join(ICONS_DIR, "apple-touch-icon.png")], check=True)

# Build valid Apple .icns binary directly (ic07=128, ic08=256, ic09=512, ic10=1024, ic11=32@2x, ic12=64@2x, ic13=256@2x, ic14=512@2x)
icns_entries = [
    (b"icp4", 16),
    (b"icp5", 32),
    (b"icp6", 64),
    (b"ic07", 128),
    (b"ic08", 256),
    (b"ic09", 512),
    (b"ic10", 1024),
]
icns_body = bytearray()
for tag, sz in icns_entries:
    with open(os.path.join(ICONS_DIR, f"icon-{sz}.png"), "rb") as f:
        blob = f.read()
    icns_body += tag + struct.pack(">I", len(blob) + 8) + blob

with open(os.path.join(ICONS_DIR, "icon.icns"), "wb") as f:
    f.write(b"icns" + struct.pack(">I", len(icns_body) + 8) + bytes(icns_body))

# Windows multi-size .ico (PNG-in-ICO format supported by Windows Vista+ / 10 / 11)
ico_sizes = [16, 32, 48, 64, 128, 256]
images = []
for sz in ico_sizes:
    with open(os.path.join(ICONS_DIR, f"icon-{sz}.png"), "rb") as f:
        images.append((sz, f.read()))

header = struct.pack("<HHH", 0, 1, len(images))
offset = 6 + 16 * len(images)
entries = bytearray()
blobs = bytearray()
for sz, data in images:
    dim = 0 if sz >= 256 else sz
    entries += struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(data), offset)
    blobs += data
    offset += len(data)

with open(os.path.join(ICONS_DIR, "icon.ico"), "wb") as f:
    f.write(header + bytes(entries) + bytes(blobs))

print("Generated FoodFlow ERP icon suite: SVG, PNGs, icon.icns, icon.ico")
