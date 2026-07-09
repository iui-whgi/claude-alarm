"""Generate a 128x128 bell icon PNG (no PIL needed)."""
import struct, zlib, math, os

SIZE = 128
ORANGE = (217, 119, 61, 255)   # claude-ish orange
WHITE = (255, 255, 255, 255)
TRANSPARENT = (0, 0, 0, 0)


def in_rounded_square(x, y, r=24):
    lo, hi = 4, SIZE - 5
    if x < lo or x > hi or y < lo or y > hi:
        return False
    cx = min(max(x, lo + r), hi - r)
    cy = min(max(y, lo + r), hi - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r or (lo + r <= x <= hi - r) or (lo + r <= y <= hi - r)


def in_bell(x, y):
    # body: y 30..84, width curves out
    if 30 <= y <= 84:
        t = (y - 30) / 54.0
        w = 8 + 28 * (t ** 1.6)
        if abs(x - 64) <= w:
            return True
    # lip
    if 84 < y <= 92 and abs(x - 64) <= 38:
        return True
    # clapper
    if (x - 64) ** 2 + (y - 101) ** 2 <= 7 ** 2:
        return True
    # top knob
    if (x - 64) ** 2 + (y - 30) ** 2 <= 6 ** 2:
        return True
    return False


rows = []
for y in range(SIZE):
    row = bytearray([0])  # filter type 0
    for x in range(SIZE):
        if in_bell(x, y):
            px = WHITE
        elif in_rounded_square(x, y):
            px = ORANGE
        else:
            px = TRANSPARENT
        row.extend(px)
    rows.append(bytes(row))

raw = b"".join(rows)


def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))


png = b"\x89PNG\r\n\x1a\n"
png += chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0))
png += chunk(b"IDAT", zlib.compress(raw, 9))
png += chunk(b"IEND", b"")

out_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icon128.png")
with open(out_path, "wb") as f:
    f.write(png)
print("written", len(png), "bytes")
