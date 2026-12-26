#!/usr/bin/env python3
"""Landmark Expansion 0.9.84: prepare SQL from local Wikidata/OSM exports.
No network requests or credentials. Default output is a reviewable SQL file;
execute separately with psql and a privileged database connection.
New entries are inactive until separately enabled.
Input: JSON array of normalized records, see --help.
"""
import argparse
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

BONUSES = {
    "historic": ("titanium", (10, 15, 20)),
    "cultural": ("xp", (5, 8, 10)),
    "civic": ("defense", (5, 10, 15)),
    "iconic": ("energy", (5, 8, 10)),
}
RARITIES = ("common", "rare", "legendary")

def sector(lat, lon):
    x = math.radians(lon) * 6378137 / 61
    z = math.asinh(math.tan(math.radians(lat))) * 6378137 / 61
    q0 = math.floor(x / math.sqrt(3) - z / 3 + .5)
    r0 = math.floor(z / 1.5 + .5)
    q, r = min(((q, r) for q in range(q0-1, q0+2)
                for r in range(r0-1, r0+2)),
               key=lambda a: (x-(a[0]+a[1]/2)*math.sqrt(3))**2 +
                             (z-a[1]*1.5)**2)
    return f"{q}:{r}"

def clean(value, maxlen):
    if not isinstance(value, str):
        raise ValueError("invalid text")
    value = unicodedata.normalize("NFC", value).strip()
    if not value or len(value) > maxlen or any(ord(c)<32 for c in value):
        raise ValueError("invalid text length/control character")
    return value

def normalize(raw):
    lat, lon = float(raw["latitude"]), float(raw["longitude"])
    if not (-85.05 <= lat <= 85.05 and -180 <= lon < 180):
        raise ValueError("coordinates out of range")
    country = clean(raw["country_code"], 2).upper()
    if not re.fullmatch(r"[A-Z]{2}", country):
        raise ValueError("country code")
    category = raw["category"]
    if category not in BONUSES:
        raise ValueError("category")
    wd, osm = raw.get("wikidata_id"), raw.get("osm_id")
    if wd and not re.fullmatch(r"Q[1-9][0-9]*", wd):
        raise ValueError("Wikidata ID")
    if osm and not re.fullmatch(r"(node|way|relation)/[1-9][0-9]*", osm):
        raise ValueError("OSM ID")
    if not (wd or osm):
        raise ValueError("missing source ID")
    # Conservative classification; thresholds are proxies, not verified fame.
    links = int(raw.get("sitelinks", 0))
    if links < 0:
        raise ValueError("negative sitelinks")
    rarity = "legendary" if links >= 80 else "rare" if links >= 15 else "common"
    kind, rates = BONUSES[category]
    source = ("https://www.openstreetmap.org/"+osm if osm
              else "https://www.wikidata.org/wiki/"+wd)
    license_ = "ODbL-1.0; Wikidata CC0" if osm and wd else "ODbL-1.0" if osm else "CC0"
    return dict(id="wd-"+wd if wd else "osm-"+osm.replace("/", "-"),
        name=clean(raw["name"], 200), latitude=lat, longitude=lon,
        sector=sector(lat,lon), category=category, bonus_type=kind,
        bonus_percent=rates[RARITIES.index(rarity)],
        city=clean(raw.get("city") or country, 200), country_code=country,
        rarity=rarity, wikidata_id=wd or None, osm_id=osm or None,
        source_url=source, source_license=license_, active=False)

def literal(value):
    if value is None: return "NULL"
    if isinstance(value, bool): return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float)): return str(value)
    return "'" + value.replace("'", "''") + "'"

def main():
    p = argparse.ArgumentParser(description=__doc__, epilog=
        'Records: name, latitude, longitude, country_code, category, '
        'wikidata_id and/or osm_id, optional city and sitelinks. '
        'Categories: historic, cultural, civic, iconic.')
    p.add_argument("input", type=Path)
    p.add_argument("--output", type=Path, required=True)
    p.add_argument("--limit", type=int, default=50000)
    args = p.parse_args()
    if not 1 <= args.limit <= 50000: p.error("limit must be 1..50000")
    raw = json.loads(args.input.read_text(encoding="utf-8"))
    if not isinstance(raw, list): p.error("expected a JSON array")
    candidates = []
    rejected = 0
    for row in raw:
        try: candidates.append(normalize(row))
        except (ValueError, KeyError, TypeError, OverflowError): rejected += 1
    candidates.sort(key=lambda r: (-RARITIES.index(r["rarity"]), r["id"], r["sector"]))
    seen = {key: set() for key in ("id","sector","wikidata_id","osm_id")}
    rows = []
    for row in candidates:
        if any(row[k] is not None and row[k] in seen[k] for k in seen): continue
        for k in seen:
            if row[k] is not None: seen[k].add(row[k])
        rows.append(row)
        if len(rows) >= args.limit: break
    with args.output.open("x", encoding="utf-8") as f:
        f.write("BEGIN;\nSET LOCAL standard_conforming_strings = on;\n")
        for i in range(0,len(rows),250):
            batch=rows[i:i+250]
            cols=list(batch[0])
            f.write("INSERT INTO public.landmarks_980 ("+",".join(cols)+") VALUES\n")
            f.write(",\n".join("("+",".join(literal(r[k]) for k in cols)+")" for r in batch))
            f.write("\nON CONFLICT DO NOTHING;\n")
        f.write("COMMIT;\n")
    print(json.dumps({"input":len(raw),"rejected":rejected,
        "valid_unique_selected":len(rows),"active":False,
        "note":"SQL generated only; database not modified"}))

if __name__ == "__main__":
    main()
