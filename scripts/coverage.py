import duckdb,json
c=duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs;")
U="https://data.source.coop/ftw/global-data-2e/index/vector.parquet"
zones={'Kansas':14,'Netherlands':31,'Minho/Portugal':29,'India (Bihar/UP)':45,'India(Maharashtra)':43,'West Bahia':23,'Ukraine':36,'Normandy':30}
rows=c.sql(f"select year,zone,n_parcels,size_bytes,xmin,ymin,xmax,ymax from read_parquet('{U}') where zone in (14,29,30,31,36,43,44,45,23,24,37) order by zone,year").fetchall()
out=[dict(year=r[0],zone=r[1],n_parcels=r[2],size_mb=round(r[3]/1e6),bbox=[round(v,2) for v in r[4:]]) for r in rows]
json.dump(out,open('out/coverage.json','w'),indent=1)
for o in out: print(o)
