"""Measure the four chosen squares and write out/measure.json (every number in the post/page/video comes from it)
and docs/data/<id>.json (shapes in metres from the square centre, y down, whole polygons that touch the square).
Edge rule: a predicted field counts WHOLE if any part of it is inside the square (as Tidy town does with buildings).
Area = polygon area in the local UTM zone (m2), recomputed here; metrics:area from the file is kept for comparison."""
import json, statistics, os, math
from pyproj import Transformer
from shapely.geometry import shape, box, mapping
from shapely.ops import transform
from shapely import make_valid
SIZE_KM = 5.0
YEAR = 2025
PLACES = [  # id, label, raw file, short caption
 ("kansas", "Kansas, USA", "ks6", "Centre pivots"),
 ("netherlands", "Wieringermeer, NL", "nl2", "Polder"),
 ("portugal", "Northern Portugal", "pt7", "Small farms"),
 ("india", "West Bengal, India", "in12", "Smallholders"),
]
res = {"year": YEAR, "square_km": SIZE_KM, "edge_rule": "polygons with any part inside the square count whole; share of square uses the part inside", "places": []}
os.makedirs("docs/data", exist_ok=True)
for pid, label, raw, cap in PLACES:
    d = json.load(open(f"data-raw/{raw}.geojson")); m = d["meta"]
    fw = Transformer.from_crs(4326, m["utm_epsg"], always_xy=True)
    cx, cy = fw.transform(m["lon"], m["lat"]); h = SIZE_KM * 500; sq = box(cx - h, cy - h, cx + h, cy + h)
    items = []
    for f in d["features"]:
        g = make_valid(transform(fw.transform, shape(f["geometry"])))
        if not g.intersects(sq) or g.area <= 0: continue
        polys = [p for p in (g.geoms if hasattr(g, "geoms") else [g]) if p.geom_type == "Polygon" and p.area > 0]
        items.append((g, polys, f["properties"], g.intersection(sq).area))
    areas = sorted(i[0].area for i in items)
    inside = sum(1 for i in items if sq.contains(i[0]))
    scores = [i[2]["score"] for i in items]
    r = dict(id=pid, label=label, caption=cap, raw_file=raw + ".geojson", lat=m["lat"], lon=m["lon"], zone=m["zone"], utm_epsg=m["utm_epsg"], source=m["src"],
        n_fields=len(items), n_fully_inside=inside, n_cut_by_edge=len(items) - inside,
        median_m2=round(statistics.median(areas)), mean_m2=round(sum(areas) / len(areas)), largest_m2=round(areas[-1]), smallest_m2=round(areas[0]),
        p10_m2=round(areas[len(areas)//10]), p90_m2=round(areas[len(areas)*9//10]),
        share_of_square_pct=round(100 * sum(i[3] for i in items) / sq.area, 1), fields_per_km2=round(len(items) / SIZE_KM**2, 1),
        median_score=statistics.median(scores),
        sum_file_area_vs_recomputed_pct=round(100 * sum(i[2]["area_m2"] for i in items) / sum(areas), 2))
    res["places"].append(r)
    b = []
    for g, polys, pr, _ in items:
        shp = []
        for p in polys:
            p = p.simplify(0.5, preserve_topology=True)
            if p.is_empty: continue
            for q in (p.geoms if hasattr(p, "geoms") else [p]):
                rings = [list(q.exterior.coords)] + [list(x.coords) for x in q.interiors]
                shp.append([[round(v, 1) for c in ring for v in (c[0] - cx, -(c[1] - cy))] for ring in rings])
        b.append(["", "", f"{pr['area_m2']:.0f}", shp])
    json.dump({"year": YEAR, "square_km": SIZE_KM, "b": b}, open(f"docs/data/{pid}.json", "w"), separators=(",", ":"))
json.dump(res, open("out/measure.json", "w"), indent=1)
print(f"{'place':28}{'n':>6}{'median':>9}{'largest':>10}{'smallest':>9}{'share%':>7}{'cut':>5}")
for r in res["places"]: print(f"{r['label']:28}{r['n_fields']:>6}{r['median_m2']:>9}{r['largest_m2']:>10}{r['smallest_m2']:>9}{r['share_of_square_pct']:>7}{r['n_cut_by_edge']:>5}")
