"""Outline map of candidate squares (first 3 km of each 6 km fetch, centred) to check the pattern shows. python3 -I preview_map.py <size_km> name..."""
import sys, json, matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pyproj import Transformer
from shapely.geometry import shape, box
from shapely.ops import transform
km = float(sys.argv[1]); names = sys.argv[2:]
fig, axs = plt.subplots(1, len(names), figsize=(5 * len(names), 5.3), dpi=100, squeeze=False)
for ax, n in zip(axs[0], names):
    d = json.load(open(f"data-raw/{n}.geojson")); m = d["meta"]
    fw = Transformer.from_crs(4326, m["utm_epsg"], always_xy=True); cx, cy = fw.transform(m["lon"], m["lat"]); h = km * 500
    sq = box(cx - h, cy - h, cx + h, cy + h); k = 0; a = []
    for f in d["features"]:
        g = transform(fw.transform, shape(f["geometry"]))
        if g.intersects(sq):
            k += 1; a.append(g.area)
            for p in (g.geoms if g.geom_type == "MultiPolygon" else [g]):
                x, y = p.exterior.xy; ax.plot([v - cx for v in x], [v - cy for v in y], lw=.6, c="#222")
    a.sort(); ax.set_xlim(-h, h); ax.set_ylim(-h, h); ax.set_aspect("equal"); ax.set_xticks([]); ax.set_yticks([])
    ax.set_title(f"{n} ({m['lat']},{m['lon']}) n={k} med={a[len(a)//2] if a else 0:.0f} m2", fontsize=9)
plt.tight_layout(); out = f"previews/cand-{'-'.join(names)}.png"; plt.savefig(out); print(out)
