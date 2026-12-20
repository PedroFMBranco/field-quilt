"""How many row groups does a square touch, by footer stats alone? python3 -I rg_prune.py"""
import duckdb, math
c = duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs;")
places = {"kansas": (37.75, -100.80, 14), "netherlands": (52.85, 4.95, 31), "portugal": (41.40, -8.65, 29), "india": (22.45, 88.75, 45)}
for n, (lat, lon, z) in places.items():
    U = f"https://data.source.coop/ftw/global-data-2e/vector/2025/zone={z:02d}/utm{z:02d}.parquet"
    d = 2.5 / 111.0; dx = d / math.cos(math.radians(lat))
    r = c.sql(f"""select count(*), sum(b), max(b) from (select row_group_id, any_value(row_group_compressed_bytes) b,
      min(case when path_in_schema='bbox, xmin' then stats_min_value::double end) xmin, max(case when path_in_schema='bbox, xmax' then stats_max_value::double end) xmax,
      min(case when path_in_schema='bbox, ymin' then stats_min_value::double end) ymin, max(case when path_in_schema='bbox, ymax' then stats_max_value::double end) ymax
      from parquet_metadata('{U}') group by row_group_id) where xmin<={lon+dx} and xmax>={lon-dx} and ymin<={lat+d} and ymax>={lat-d}""").fetchall()
    print(n, "row groups touched:", r[0][0], "their compressed MB:", round(r[0][1]/1e6, 1))
