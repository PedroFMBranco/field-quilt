"""Independent count (DuckDB + shapely in the zone's UTM) for squares tested in the page. python3 -I crosscheck.py name lat lon zone ..."""
import sys, duckdb
from pyproj import Transformer
from shapely import wkb
from shapely.geometry import box
from shapely.ops import transform
c = duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial;")
a = sys.argv[1:]
for i in range(0, len(a), 4):
    name, lat, lon, zone = a[i], float(a[i+1]), float(a[i+2]), int(a[i+3])
    epsg = 32600 + zone; fw = Transformer.from_crs(4326, epsg, always_xy=True); bw = Transformer.from_crs(epsg, 4326, always_xy=True)
    cx, cy = fw.transform(lon, lat); h = 2500; sq = box(cx-h, cy-h, cx+h, cy+h)
    cs = [bw.transform(cx+sx*h, cy+sy*h) for sx in (-1,1) for sy in (-1,1)]
    x0,x1,y0,y1 = min(p[0] for p in cs), max(p[0] for p in cs), min(p[1] for p in cs), max(p[1] for p in cs)
    tot = 0
    for z in sorted({zone, int((x0+180)//6)+1, int((x1+180)//6)+1}):
        U = f"https://data.source.coop/ftw/global-data-2e/vector/2025/zone={z:02d}/utm{z:02d}.parquet"
        rows = c.sql(f"select ST_AsWKB(geometry) from read_parquet('{U}') where bbox.xmin<={x1} and bbox.xmax>={x0} and bbox.ymin<={y1} and bbox.ymax>={y0}").fetchall()
        tot += sum(1 for r in rows if transform(fw.transform, wkb.loads(bytes(r[0]))).intersects(sq))
    print(name, "fields touching the square:", tot)
