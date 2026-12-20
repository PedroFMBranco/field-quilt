"""Footer facts of one FTW zone file: row groups, sizes, sort order (via bbox stats), covering metadata. python3 -I inspect_parquet.py zone"""
import sys, duckdb, json
z = int(sys.argv[1]); U = f"https://data.source.coop/ftw/global-data-2e/vector/2025/zone={z:02d}/utm{z:02d}.parquet"
c = duckdb.connect(); c.execute("INSTALL httpfs; LOAD httpfs;")
print(c.sql(f"select num_rows,num_row_groups,format_version,footer_size,created_by from parquet_file_metadata('{U}')").fetchall())
for k, v in c.sql(f"select decode(key), decode(value) from parquet_kv_metadata('{U}')").fetchall():
    if k == "geo": g = json.loads(v); print("geo:", json.dumps({kk: g[kk] for kk in g if kk != "columns"}), json.dumps(g["columns"]["geometry"], default=str)[:700])
    else: print("kv", k, v[:200])
rg = c.sql(f"""select row_group_id, any_value(row_group_num_rows) n, any_value(row_group_compressed_bytes) bytes,
 min(case when path_in_schema='bbox, xmin' then stats_min_value::double end) xmin, max(case when path_in_schema='bbox, xmax' then stats_max_value::double end) xmax,
 min(case when path_in_schema='bbox, ymin' then stats_min_value::double end) ymin, max(case when path_in_schema='bbox, ymax' then stats_max_value::double end) ymax
 from parquet_metadata('{U}') group by row_group_id order by row_group_id""").fetchall()
print("row groups", len(rg), "rows/rg", rg[0][1], "MB/rg", round(rg[0][2]/1e6,1), "total MB", round(sum(r[2] for r in rg)/1e6))
for r in rg[:6]: print(r)
print("column paths:", [r[0] for r in c.sql(f"select distinct path_in_schema from parquet_metadata('{U}')").fetchall()])
