#!/usr/bin/env python3
"""
Reproducible art-pack processor for Kids-Learning («Школа Колобка»).
Uses ONLY Python 3.12 stdlib + Pillow (no numpy/cv2/scipy).

Subcommands:
  slice-grid    Slice a 3x3 sprite sheet PNG into 192x192 transparent WebP assets
  single        Process a single 1x1 illustration PNG into a 192x192 transparent WebP
  validate      Validate all .webp files in a directory
  contact-sheet Build a 4-band visual audit sheet (white, yellow, dark, silhouette)
"""
from __future__ import annotations

import argparse
import os
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

# Objects that legitimately contain enclosed white background holes (loops, spokes, handles)
DEFAULT_INTERIOR_HOLES = {
    "obj_bike",
    "obj_key",
    "obj_basket",
    "obj_teapot",
    "food_tea",
    "obj_bridge",
    "obj_glasses",
    "obj_ruler",
    "obj_watering",
    "obj_chair",
}

TARGET_SIZE = 192
INNER_MAX = 162  # ~15px (~8%) safe margin on all sides


def _pixel_white_dist(r: int, g: int, b: int) -> int:
    return max(255 - r, 255 - g, 255 - b)


def _pixel_sat(r: int, g: int, b: int) -> int:
    return max(r, g, b) - min(r, g, b)


def find_grid_cuts(img: Image.Image, rows: int = 3, cols: int = 3) -> tuple[list[int], list[int]]:
    """Find optimal row/col cut lines via minimal non-white density within +-8% of even thirds."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    # Downsample for fast valley search if huge
    scale = 1
    if max(w, h) > 900:
        scale = 2
        small = rgb.resize((w // scale, h // scale), Image.Resampling.BILINEAR)
        sw, sh = small.size
        spx = small.load()
    else:
        sw, sh = w, h
        spx = px

    # Row densities
    row_den = [0] * sh
    col_den = [0] * sw
    for y in range(sh):
        rd = 0
        for x in range(sw):
            r, g, b = spx[x, y]
            if max(255 - r, 255 - g, 255 - b) > 18:
                rd += 1
                col_den[x] += 1
        row_den[y] = rd

    def smooth(arr: list[int], k: int = 3) -> list[float]:
        n = len(arr)
        out = [0.0] * n
        for i in range(n):
            lo = max(0, i - k)
            hi = min(n, i + k + 1)
            out[i] = sum(arr[lo:hi]) / (hi - lo)
        return out

    r_sm = smooth(row_den, 3)
    c_sm = smooth(col_den, 3)

    def pick_cuts(sm: list[float], total: int, parts: int) -> list[int]:
        cuts = [0]
        win = max(4, int(total * 0.08))
        for i in range(1, parts):
            center = int(round(total * i / parts))
            lo = max(1, center - win)
            hi = min(total - 1, center + win)
            best_pos = min(range(lo, hi + 1), key=lambda p: (sm[p], abs(p - center)))
            cuts.append(best_pos * scale)
        cuts.append(total * scale)
        return cuts

    y_cuts = pick_cuts(r_sm, sh, rows)
    x_cuts = pick_cuts(c_sm, sw, cols)
    # Clamp final boundary to exact image size
    y_cuts[-1] = h
    x_cuts[-1] = w
    return x_cuts, y_cuts


def remove_white_bg_clean(
    cell: Image.Image,
    hard_dist: int = 14,
    soft_dist: int = 44,
    max_soft_sat: int = 38,
    allow_interior_holes: bool = False,
) -> Image.Image:
    """
    Border-seeded BFS flood-fill white background removal + soft edge feathering
    and white un-premultiply color decontamination (prevents white halos AND keeps
    white interiors like milk, cloud, snowman, daisy, polar bear, sheep intact).
    """
    rgba = cell.convert("RGBA")
    w, h = rgba.size
    data = bytearray(rgba.tobytes())
    n = w * h

    # 1. Border-seeded BFS over hard background pixels (d <= hard_dist)
    is_bg = bytearray(n)
    q = deque()

    def try_seed(idx: int) -> None:
        if is_bg[idx]:
            return
        o = idx * 4
        r, g, b = data[o], data[o + 1], data[o + 2]
        a = data[o + 3]
        if a < 10 or max(255 - r, 255 - g, 255 - b) <= hard_dist:
            is_bg[idx] = 1
            q.append(idx)

    for x in range(w):
        try_seed(x)
        try_seed((h - 1) * w + x)
    for y in range(h):
        try_seed(y * w)
        try_seed(y * w + (w - 1))

    # Also allow slightly warmer/cooler near-white connected to border (d <= hard_dist + 8, low sat)
    # so faint paper/JPEG gradients vanish cleanly while stopping at colored edges.
    ext_dist = hard_dist + 8
    while q:
        idx = q.popleft()
        x = idx % w
        y = idx // w
        # 4-connected BFS
        if x > 0:
            ni = idx - 1
            if not is_bg[ni]:
                o = ni * 4
                r, g, b, a = data[o], data[o + 1], data[o + 2], data[o + 3]
                if a < 10 or (max(255 - r, 255 - g, 255 - b) <= ext_dist and (max(r, g, b) - min(r, g, b)) <= 16):
                    is_bg[ni] = 1
                    q.append(ni)
        if x + 1 < w:
            ni = idx + 1
            if not is_bg[ni]:
                o = ni * 4
                r, g, b, a = data[o], data[o + 1], data[o + 2], data[o + 3]
                if a < 10 or (max(255 - r, 255 - g, 255 - b) <= ext_dist and (max(r, g, b) - min(r, g, b)) <= 16):
                    is_bg[ni] = 1
                    q.append(ni)
        if y > 0:
            ni = idx - w
            if not is_bg[ni]:
                o = ni * 4
                r, g, b, a = data[o], data[o + 1], data[o + 2], data[o + 3]
                if a < 10 or (max(255 - r, 255 - g, 255 - b) <= ext_dist and (max(r, g, b) - min(r, g, b)) <= 16):
                    is_bg[ni] = 1
                    q.append(ni)
        if y + 1 < h:
            ni = idx + w
            if not is_bg[ni]:
                o = ni * 4
                r, g, b, a = data[o], data[o + 1], data[o + 2], data[o + 3]
                if a < 10 or (max(255 - r, 255 - g, 255 - b) <= ext_dist and (max(r, g, b) - min(r, g, b)) <= 16):
                    is_bg[ni] = 1
                    q.append(ni)

    # 2. Optional explicit interior-hole cleanup ONLY for loop/handle objects
    if allow_interior_holes:
        vis = bytearray(n)
        min_area = int(n * 0.002)
        max_area = int(n * 0.18)
        for start in range(n):
            if is_bg[start] or vis[start]:
                continue
            o = start * 4
            r, g, b = data[o], data[o + 1], data[o + 2]
            if max(255 - r, 255 - g, 255 - b) > 10:
                continue
            comp = []
            cq = deque([start])
            vis[start] = 1
            while cq:
                ci = cq.popleft()
                comp.append(ci)
                cx = ci % w
                cy = ci // w
                for ni in (
                    (ci - 1) if cx > 0 else -1,
                    (ci + 1) if cx + 1 < w else -1,
                    (ci - w) if cy > 0 else -1,
                    (ci + w) if cy + 1 < h else -1,
                ):
                    if ni >= 0 and not is_bg[ni] and not vis[ni]:
                        no = ni * 4
                        if max(255 - data[no], 255 - data[no + 1], 255 - data[no + 2]) <= 12:
                            vis[ni] = 1
                            cq.append(ni)
            if min_area <= len(comp) <= max_area:
                for ci in comp:
                    is_bg[ci] = 1

    # Zero out hard background
    for i in range(n):
        if is_bg[i]:
            data[i * 4 + 3] = 0

    # 3. Distance ring (3 px) outward from background for anti-halo feathering & decontamination
    ring = bytearray(n)
    cur_frontier = [i for i in range(n) if is_bg[i]]
    # Optimize: start only from background pixels adjacent to foreground
    edge_bg = []
    for i in cur_frontier:
        x = i % w
        y = i // w
        if (
            (x > 0 and not is_bg[i - 1])
            or (x + 1 < w and not is_bg[i + 1])
            or (y > 0 and not is_bg[i - w])
            or (y + 1 < h and not is_bg[i + w])
        ):
            edge_bg.append(i)

    frontier = edge_bg
    for dist_step in (1, 2, 3):
        next_frontier = []
        for i in frontier:
            x = i % w
            y = i // w
            for ni in (
                (i - 1) if x > 0 else -1,
                (i + 1) if x + 1 < w else -1,
                (i - w) if y > 0 else -1,
                (i + w) if y + 1 < h else -1,
            ):
                if ni >= 0 and not is_bg[ni] and not ring[ni]:
                    ring[ni] = dist_step
                    next_frontier.append(ni)
        frontier = next_frontier

    # Apply soft feather + white un-premultiply color decontamination on edge ring
    denom = max(1, soft_dist - hard_dist)
    for i in range(n):
        st = ring[i]
        if not st:
            continue
        o = i * 4
        r, g, b, a_orig = data[o], data[o + 1], data[o + 2], data[o + 3]
        if a_orig == 0:
            continue
        d = max(255 - r, 255 - g, 255 - b)
        sat = max(r, g, b) - min(r, g, b)
        if st <= 2 and d <= soft_dist and sat <= max_soft_sat:
            alpha_f = max(0.0, min(1.0, (d - hard_dist) / denom))
            # Slightly tighten step 1 to remove crisp white fringe
            if st == 1:
                alpha_f *= 0.85
            if alpha_f < 0.08:
                data[o + 3] = 0
                continue
            denom_a = max(alpha_f, 0.22)
            nr = max(0, min(255, int(round((r - (1.0 - alpha_f) * 255.0) / denom_a))))
            ng = max(0, min(255, int(round((g - (1.0 - alpha_f) * 255.0) / denom_a))))
            nb = max(0, min(255, int(round((b - (1.0 - alpha_f) * 255.0) / denom_a))))
            data[o] = nr
            data[o + 1] = ng
            data[o + 2] = nb
            data[o + 3] = int(round(a_orig * alpha_f))
        elif st == 1 and d <= 68 and sat <= 24:
            # Soften very light neutral gray anti-alias rim
            alpha_f = max(0.35, min(1.0, (d - 12) / 56.0))
            denom_a = max(alpha_f, 0.35)
            data[o] = max(0, min(255, int(round((r - (1.0 - alpha_f) * 255.0) / denom_a))))
            data[o + 1] = max(0, min(255, int(round((g - (1.0 - alpha_f) * 255.0) / denom_a))))
            data[o + 2] = max(0, min(255, int(round((b - (1.0 - alpha_f) * 255.0) / denom_a))))
            data[o + 3] = int(round(a_orig * alpha_f))

    # 4. Connected-component tiny speck removal (< 0.15% of cell area)
    vis2 = bytearray(n)
    min_speck = max(12, int(n * 0.0012))
    for start in range(n):
        if vis2[start] or data[start * 4 + 3] < 20:
            continue
        comp = []
        cq = deque([start])
        vis2[start] = 1
        while cq:
            ci = cq.popleft()
            comp.append(ci)
            cx = ci % w
            cy = ci // w
            for ni in (
                (ci - 1) if cx > 0 else -1,
                (ci + 1) if cx + 1 < w else -1,
                (ci - w) if cy > 0 else -1,
                (ci + w) if cy + 1 < h else -1,
            ):
                if ni >= 0 and not vis2[ni] and data[ni * 4 + 3] >= 20:
                    vis2[ni] = 1
                    cq.append(ni)
        if len(comp) < min_speck:
            for ci in comp:
                data[ci * 4 + 3] = 0

    return Image.frombytes("RGBA", (w, h), bytes(data))


def trim_and_pack(rgba: Image.Image, target: int = TARGET_SIZE, inner_max: int = INNER_MAX) -> Image.Image:
    """Auto-trim by alpha >= 16, resize proportionally to inner_max, center on transparent target canvas."""
    w, h = rgba.size
    a_band = rgba.getchannel("A")
    mask = a_band.point(lambda v: 255 if v >= 16 else 0)
    bbox = mask.getbbox()
    if not bbox:
        raise ValueError("Cell is empty after background removal")
    crop = rgba.crop(bbox)
    cw, ch = crop.size
    scale = inner_max / max(cw, ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target, target), (0, 0, 0, 0))
    ox = (target - nw) // 2
    oy = (target - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def process_cell(cell: Image.Image, asset_id: str, out_dir: Path, force_holes: bool = False) -> Path:
    allow_holes = force_holes or (asset_id in DEFAULT_INTERIOR_HOLES)
    clean = remove_white_bg_clean(cell, allow_interior_holes=allow_holes)
    packed = trim_and_pack(clean)
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{asset_id}.webp"
    packed.save(out_path, format="WEBP", quality=84, alpha_quality=95, method=6)
    return out_path


def cmd_slice_grid(args: argparse.Namespace) -> None:
    img = Image.open(args.input).convert("RGB")
    ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    rows = args.rows
    cols = args.cols
    if len(ids) != rows * cols:
        sys.exit(f"Expected {rows * cols} IDs for {rows}x{cols} grid, got {len(ids)}")
    hole_set = {s.strip() for s in (args.interior_holes or "").split(",") if s.strip()}
    out_dir = Path(args.out_dir)

    x_cuts, y_cuts = find_grid_cuts(img, rows=rows, cols=cols)
    print(f"Grid cuts for {args.input} ({img.size[0]}x{img.size[1]}): x={x_cuts} y={y_cuts}")
    for idx, asset_id in enumerate(ids):
        r = idx // cols
        c = idx % cols
        # Tiny 2px inward inset to avoid stray divider pixels
        x0 = x_cuts[c] + (2 if c > 0 else 0)
        y0 = y_cuts[r] + (2 if r > 0 else 0)
        x1 = x_cuts[c + 1] - (2 if c + 1 < cols else 0)
        y1 = y_cuts[r + 1] - (2 if r + 1 < rows else 0)
        cell = img.crop((x0, y0, x1, y1))
        out_path = process_cell(cell, asset_id, out_dir, force_holes=(asset_id in hole_set))
        print(f"  [{idx + 1}/{len(ids)}] {asset_id} -> {out_path} ({out_path.stat().st_size} B)")


def cmd_single(args: argparse.Namespace) -> None:
    img = Image.open(args.input).convert("RGB")
    out_path = process_cell(img, args.id, Path(args.out_dir), force_holes=args.interior_holes)
    print(f"Processed single {args.id} -> {out_path} ({out_path.stat().st_size} B)")


def cmd_validate(args: argparse.Namespace) -> None:
    d = Path(args.dir)
    files = sorted(d.glob("*.webp"))
    if not files:
        sys.exit(f"No .webp files found in {d}")
    errors = []
    total_bytes = 0
    for f in files:
        sz = f.stat().st_size
        total_bytes += sz
        im = Image.open(f)
        if im.size != (TARGET_SIZE, TARGET_SIZE):
            errors.append(f"{f.name}: size {im.size} != ({TARGET_SIZE},{TARGET_SIZE})")
            continue
        if im.mode != "RGBA":
            errors.append(f"{f.name}: mode {im.mode} != RGBA")
            continue
        if sz < 1000 or sz > 35000:
            errors.append(f"{f.name}: file size {sz} B out of [1KB, 35KB]")
        a = im.getchannel("A")
        apx = a.load()
        corners = [apx[0, 0], apx[TARGET_SIZE - 1, 0], apx[0, TARGET_SIZE - 1], apx[TARGET_SIZE - 1, TARGET_SIZE - 1]]
        if any(c > 0 for c in corners):
            errors.append(f"{f.name}: opaque corner pixels {corners}")
        edge_opaque = 0
        for i in range(TARGET_SIZE):
            if apx[i, 0] > 16:
                edge_opaque += 1
            if apx[i, TARGET_SIZE - 1] > 16:
                edge_opaque += 1
            if apx[0, i] > 16:
                edge_opaque += 1
            if apx[TARGET_SIZE - 1, i] > 16:
                edge_opaque += 1
        if edge_opaque > 0:
            errors.append(f"{f.name}: {edge_opaque} opaque pixels touching 1px outer border")
        vals = a.get_flattened_data() if hasattr(a, "get_flattened_data") else a.getdata()
        opaque = sum(1 for v in vals if v >= 32)
        ratio = opaque / (TARGET_SIZE * TARGET_SIZE)
        if ratio < 0.06 or ratio > 0.88:
            errors.append(f"{f.name}: opaque ratio {ratio:.2%} out of [6%, 88%]")

    print(f"Validated {len(files)} WebP files, total size: {total_bytes / 1024:.1f} KB ({total_bytes / 1024 / 1024:.2f} MB), avg: {total_bytes / len(files) / 1024:.1f} KB/file")
    if errors:
        print(f"VALIDATION ERRORS ({len(errors)}):")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    print("VALIDATION PASSED: 0 errors")


def cmd_contact_sheet(args: argparse.Namespace) -> None:
    d = Path(args.dir)
    if args.ids:
        ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    else:
        ids = [p.stem for p in sorted(d.glob("*.webp"))]
    if not ids:
        sys.exit("No IDs for contact sheet")

    per_row = min(9, len(ids))
    rows_n = (len(ids) + per_row - 1) // per_row
    cell_w = 132
    band_h = 112
    lbl_h = 26
    block_h = lbl_h + band_h * 4 + 12
    sheet_w = per_row * cell_w + 16
    sheet_h = rows_n * block_h + 16

    sheet = Image.new("RGB", (sheet_w, sheet_h), (244, 248, 255))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 11)
    except Exception:
        font = ImageFont.load_default()

    bands = [
        (255, 255, 255),  # white
        (255, 193, 7),    # yellow
        (33, 42, 62),     # dark navy (reveals white halos)
        (244, 248, 255),  # silhouette background
    ]

    for idx, asset_id in enumerate(ids):
        r = idx // per_row
        c = idx % per_row
        x0 = 8 + c * cell_w
        y0 = 8 + r * block_h
        # Header label
        draw.rectangle([x0 + 2, y0, x0 + cell_w - 2, y0 + lbl_h - 2], fill=(230, 238, 252))
        short = asset_id if len(asset_id) <= 18 else asset_id[:17] + "…"
        draw.text((x0 + 6, y0 + 6), short, fill=(26, 31, 51), font=font)

        wp = d / f"{asset_id}.webp"
        if not wp.exists():
            draw.text((x0 + 10, y0 + 40), "MISSING", fill=(220, 38, 38), font=font)
            continue
        im = Image.open(wp).convert("RGBA")
        thumb = im.resize((96, 96), Image.Resampling.LANCZOS)
        # Pure black silhouette
        sil = Image.new("RGBA", thumb.size, (0, 0, 0, 0))
        sil_black = Image.new("RGBA", thumb.size, (18, 24, 38, 255))
        sil.paste(sil_black, (0, 0), thumb.getchannel("A"))

        for bi, bg_col in enumerate(bands):
            by = y0 + lbl_h + bi * band_h
            draw.rectangle([x0 + 2, by, x0 + cell_w - 2, by + band_h], fill=bg_col)
            src = sil if bi == 3 else thumb
            px = x0 + (cell_w - 96) // 2
            py = by + (band_h - 96) // 2
            sheet.paste(src, (px, py), src)

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, format="PNG")
    print(f"Saved contact sheet: {out_path} ({sheet.size[0]}x{sheet.size[1]}, {len(ids)} icons)")


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_grid = sub.add_parser("slice-grid")
    p_grid.add_argument("--input", required=True)
    p_grid.add_argument("--ids", required=True)
    p_grid.add_argument("--out-dir", default="web/art")
    p_grid.add_argument("--rows", type=int, default=3)
    p_grid.add_argument("--cols", type=int, default=3)
    p_grid.add_argument("--interior-holes", default="")
    p_grid.set_defaults(func=cmd_slice_grid)

    p_s = sub.add_parser("single")
    p_s.add_argument("--input", required=True)
    p_s.add_argument("--id", required=True)
    p_s.add_argument("--out-dir", default="web/art")
    p_s.add_argument("--interior-holes", action="store_true")
    p_s.set_defaults(func=cmd_single)

    p_v = sub.add_parser("validate")
    p_v.add_argument("--dir", default="web/art")
    p_v.set_defaults(func=cmd_validate)

    p_c = sub.add_parser("contact-sheet")
    p_c.add_argument("--dir", default="web/art")
    p_c.add_argument("--ids", default="")
    p_c.add_argument("--out", required=True)
    p_c.set_defaults(func=cmd_contact_sheet)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
