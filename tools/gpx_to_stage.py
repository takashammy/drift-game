#!/usr/bin/env python3
"""Convert a GPX route into a Rally & Touge stage JSON file.

Uses only the Python standard library.
"""

from __future__ import annotations

import argparse
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path


EARTH_M = 6371000.0


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert a GPX route into a stage JSON file.")
    parser.add_argument("gpx", help="Input .gpx route from Strava, OpenStreetMap, or Rally-Maps")
    parser.add_argument("--out", required=True, help="Output stage JSON path")
    parser.add_argument("--discipline", choices=("touge", "rally"), default="touge")
    parser.add_argument("--name", default=None, help="Stage display name")
    parser.add_argument("--spacing", type=float, default=14.0, help="Resample spacing in meters")
    parser.add_argument("--smooth", type=int, default=2, help="Elevation smoothing radius in samples")
    parser.add_argument("--night", action="store_true", help="Set defaultNight true")
    args = parser.parse_args()

    raw = read_gpx(Path(args.gpx))
    if len(raw) < 2:
        raise SystemExit("GPX file needs at least two track points")

    local = to_local_meters(raw)
    sampled = resample(local, max(4.0, args.spacing))
    if args.smooth > 0:
        smooth_elevation(sampled, args.smooth)
    origin_y = sampled[0]["y"]
    for point in sampled:
        point["y"] -= origin_y
    tag_geometry(sampled, args.discipline)

    biome = "japan_touge" if args.discipline == "touge" else "portugal_gravel"
    surface = "tarmac" if args.discipline == "touge" else "gravel"
    stage = {
        "id": Path(args.out).stem,
        "name": args.name or Path(args.gpx).stem,
        "discipline": args.discipline,
        "biome": biome,
        "defaultNight": bool(args.night or args.discipline == "touge"),
        "roadWidth": 7.4 if args.discipline == "touge" else 8.6,
        "loop": False,
        "points": [
            {
                "x": round(p["x"], 2),
                "y": round(p["y"], 2),
                "z": round(p["z"], 2),
                "bankDeg": p["bankDeg"],
                "surface": surface,
                "gutterSide": p["gutterSide"],
            }
            for p in sampled
        ],
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(stage, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(stage['points'])} points to {out}")


def read_gpx(path: Path) -> list[dict]:
    tree = ET.parse(path)
    root = tree.getroot()
    points = []
    for node in root.iter():
        tag = node.tag.rsplit("}", 1)[-1]
        if tag not in ("trkpt", "rtept"):
            continue
        lat = float(node.attrib["lat"])
        lon = float(node.attrib["lon"])
        ele = 0.0
        for child in node:
            if child.tag.rsplit("}", 1)[-1] == "ele" and child.text:
                ele = float(child.text)
                break
        points.append({"lat": lat, "lon": lon, "ele": ele})
    return points


def to_local_meters(points: list[dict]) -> list[dict]:
    lat0 = math.radians(points[0]["lat"])
    lon0 = math.radians(points[0]["lon"])
    ele0 = points[0]["ele"]
    out = []
    for point in points:
        lat = math.radians(point["lat"])
        lon = math.radians(point["lon"])
        x = (lon - lon0) * math.cos(lat0) * EARTH_M
        z = (lat - lat0) * EARTH_M
        out.append({"x": x, "y": point["ele"] - ele0, "z": z})
    return out


def resample(points: list[dict], spacing: float) -> list[dict]:
    distances = [0.0]
    for i in range(1, len(points)):
        dx = points[i]["x"] - points[i - 1]["x"]
        dy = points[i]["y"] - points[i - 1]["y"]
        dz = points[i]["z"] - points[i - 1]["z"]
        distances.append(distances[-1] + math.sqrt(dx * dx + dy * dy + dz * dz))
    total = distances[-1]
    if total < spacing:
        return [dict(points[0]), dict(points[-1])]

    sampled = []
    target = 0.0
    index = 0
    while target <= total + 1e-6:
        while index < len(distances) - 2 and distances[index + 1] < target:
            index += 1
        span = max(1e-6, distances[index + 1] - distances[index])
        t = min(1.0, max(0.0, (target - distances[index]) / span))
        a = points[index]
        b = points[index + 1]
        sampled.append({
            "x": a["x"] + (b["x"] - a["x"]) * t,
            "y": a["y"] + (b["y"] - a["y"]) * t,
            "z": a["z"] + (b["z"] - a["z"]) * t,
        })
        target += spacing
    if sampled[-1] != points[-1]:
        sampled.append(dict(points[-1]))
    return sampled


def smooth_elevation(points: list[dict], radius: int) -> None:
    ys = [p["y"] for p in points]
    for i, point in enumerate(points):
        lo = max(0, i - radius)
        hi = min(len(points), i + radius + 1)
        point["y"] = sum(ys[lo:hi]) / (hi - lo)


def tag_geometry(points: list[dict], discipline: str) -> None:
    for i, point in enumerate(points):
        point["bankDeg"] = 0
        point["gutterSide"] = 0
        if i == 0 or i == len(points) - 1:
            continue
        prev = points[i - 1]
        nxt = points[i + 1]
        radius, turn = corner_radius(prev, point, nxt)
        if discipline == "touge" and radius < 38:
            # Positive turn is left in this +X-left / +Z-forward frame's heading delta.
            point["gutterSide"] = 1 if turn > 0 else -1
            point["bankDeg"] = 4 if turn > 0 else -4


def corner_radius(a: dict, b: dict, c: dict) -> tuple[float, float]:
    h1 = math.atan2(b["x"] - a["x"], b["z"] - a["z"])
    h2 = math.atan2(c["x"] - b["x"], c["z"] - b["z"])
    turn = math.atan2(math.sin(h2 - h1), math.cos(h2 - h1))
    chord = math.hypot(c["x"] - a["x"], c["z"] - a["z"])
    if abs(turn) < 1e-4:
        return float("inf"), turn
    radius = abs(chord / (2.0 * math.sin(turn / 2.0)))
    return radius, turn


if __name__ == "__main__":
    main()
