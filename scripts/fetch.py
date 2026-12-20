"""Range-read one square of predicted fields from the FTW 2nd edition GeoParquet.
python3 -I fetch.py <name> <lat> <lon> <size_km> <year> <zone>
Writes data-raw/<name>.geojson (every polygon whose bbox touches the square, WGS84) -- untrusted data, only read by other scripts."""
import sys, os, json, duckdb
from pyproj import Transformer
name, lat, lon, km, year, zone = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
utm = 32600 + zone if lat >= 0 else 32700 + zone
fw = Transformer.from_crs(4326, utm, always_xy=True); bw = Transformer.from_crs(utm, 4326, always_xy=True)
cx, cy = fw.transform(lon, lat); h = km * 500
corners = [bw.transform(cx + sx * h, cy + sy * h) for sx in (-1, 1) for sy in (-1, 1)]
x0, x1 = min(c[0] for c in corners), max(c[0] for c in corners); y0, y1 = min(c[1] for c in corners), max(c[1] for c in corners)
U = f"https://data.source.coop/ftw/global-data-2e/vector/{year}/zone={zone:02d}/utm{zone:02d}.parquet"
c = duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
rows = c.sql(f"""select id, "metrics:area", score, ST_AsGeoJSON(geometry) from read_parquet('{U}')
 where bbox.xmin<={x1} and bbox.xmax>={x0} and bbox.ymin<={y1} and bbox.ymax>={y0}""").fetchall()
feats = [{"type": "Feature", "properties": {"id": r[0], "area_m2": r[1], "score": r[2]}, "geometry": json.loads(r[3])} for r in rows]
json.dump({"type": "FeatureCollection", "meta": {"name": name, "lat": lat, "lon": lon, "km": km, "year": year, "zone": zone, "utm_epsg": utm, "src": U}, "features": feats}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data-raw", f"{name}.geojson"), "w"))
print(name, len(feats), "bbox-touching polygons")
