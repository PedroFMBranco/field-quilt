"""Polygon density per 0.1 deg cell in a window, reading only the bbox column. python3 -I density.py zone x0 y0 x1 y1"""
import sys, duckdb, time
z,x0,y0,x1,y1=int(sys.argv[1]),*map(float,sys.argv[2:6])
c=duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs;")
U=f"https://data.source.coop/ftw/global-data-2e/vector/2025/zone={z:02d}/utm{z:02d}.parquet"
t=time.time()
r=c.sql(f"""select round(floor(bbox.ymin*10)/10,1) lat, round(floor(bbox.xmin*10)/10,1) lon, count(*) n, median("metrics:area") med from read_parquet('{U}')
 where bbox.xmin between {x0} and {x1} and bbox.ymin between {y0} and {y1} group by 1,2 order by n desc limit 8""").fetchall()
print(z,(x0,y0,x1,y1),round(time.time()-t),"s"); [print(" ",x) for x in r]
