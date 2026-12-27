# Field quilt

Pick any 5 km square on Earth. Every predicted farm field in it lifts off the map, turns to sit square and lands in rows, biggest first.

**[Open the page](https://field-quilt.coldlabs.app/)**

![Four places, tidied up: Kansas, the Netherlands, northern Portugal and West Bengal](images/four-places.png)

The idea is [Armelle Caron's](https://www.armellecaron.fr/works/les-villes-rangees/). In her prints *Les villes rangées*, the blocks of a city are taken off the map and put in rows. [Tidy town](https://github.com/PedroFMBranco/tidy-town) does this with buildings. Field quilt does it with fields, using the field outlines of [Fields of The World](https://fieldsofthe.world/).

## What you can do

- **Pick a place.** Search 237,000 towns by name, use your location, type a latitude and longitude, or move the map under the square and press **Tidy this square**.
- **Sort it.** By size, by shape (square to long and thin) or by direction (the way each field runs on the map).
- **Read it.** Point at a field, or tap it, to see its size. The panel says how many fields there are, how big half of them are, and how many megabytes the page read.
- **Keep it.** Save a 3200 x 4000 PNG, or copy a link that opens the same square in the same order.
- **Try four examples.** Kansas (centre pivots), the Wieringermeer polder in the Netherlands, northern Portugal and West Bengal. The same 25 km² hold 169, 388, 1,036 and 2,364 predicted fields.

![The page on a wide screen](images/app-desktop.png)

![The page on a phone](images/app-phone.png)

## How it works

There is no server. The page is static files, and the browser does the rest.

1. The fields come from the [Fields of The World](https://source.coop/ftw/global-data-2e) 2nd edition, year 2025. It is one GeoParquet file for each UTM zone, 0.4 to 6 GB each, hosted on source.coop, which allows reading from any web page and reading parts of a file.
2. The page reads the end of the file, which says where every block of 8,192 fields is and what area it covers. It picks the blocks that touch the square, reads only their `bbox` and `geometry` columns, and keeps the fields that touch the square. That was 7 to 17 MB for a 5 km square in the places tried, instead of gigabytes.
3. The files are compressed with zstd and the outlines are stored as WKB. [hyparquet](https://github.com/hyparquet/hyparquet) decodes both. It is vendored in `docs/vendor`, so nothing is loaded from a CDN.
4. Positions are turned into metres with a UTM projection (`docs/utm.js`), so the square is a true square and areas are in square metres. A square that reaches into the next zone also reads that zone's file.
5. Each field is turned so that its smallest surrounding rectangle lies flat, and placed in rows. One very long shape would shrink the whole square, so shapes like that are drawn smaller and the page says so.
6. WebGL draws them. The shapes are cut into triangles once and the graphics card moves them.

| File | What it does |
|---|---|
| `docs/fields.js` | reads one square out of the GeoParquet files |
| `docs/utm.js` | longitude and latitude to UTM metres and back |
| `docs/shapes.js` | measures, sorts and places the fields |
| `docs/draw.js` | draws them, with WebGL or a 2D canvas |
| `docs/poster.js` | draws the PNG |
| `docs/places.js` | the town search |
| `docs/cities.js` | the four examples |
| `docs/app.js` | the page |

## Run it

```bash
python3 -m http.server -d docs
```

There is nothing to build or install.

## How close the numbers are

Each square was also counted a second way, outside the page: DuckDB reads the same file, and Shapely tests every outline against the square in the zone's UTM projection (`scripts/crosscheck.py`). A field counts when any part of it is inside the square. The page was run in a fresh headless browser for each place (`scripts/places_test.mjs`), so nothing was cached. The table is in `out/any-square-places.jsonl`, `out/any-square-crosscheck.txt` and `out/measure.json`.

| Place (centre) | Page | Other count | Read by the page |
|---|---|---|---|
| Kansas (37.75, -100.80) | 169 | 169 (`measure.py`) | 12 MB |
| Wieringermeer, Netherlands (52.85, 4.95) | 388 | 388 (`measure.py`) | 10 MB |
| Northern Portugal (41.40, -8.65) | 1,036 | 1,036 (`measure.py`) | 10 MB |
| West Bengal, India (22.45, 88.75) | 2,364 | 2,364 (`measure.py`) | 6.7 MB |
| Poltava, Ukraine (49.60, 34.55) | 41 | 41 | 10 MB |
| Normandy, France (49.00, -0.60) | 250 | 250 | 10 MB |
| Rhineland, Germany (51.05, 6.00), over two zones | 1,162 | 1,162 | 12 MB |
| Kisii, Kenya (-0.68, 34.77) | 0 | 0 | none |

Four places, 5 km squares, year 2025. Loading took 2 to 12 seconds on a fast connection.

## Limits

- **These are predictions, not a survey.** A computer model drew the outlines from 10 m Sentinel-2 images. Neighbouring fields can be merged into one shape (the 118 ha shape in the Kansas example is probably several fields), and some outlines may be ponds or other things.
- **Small plots are the weak spot.** Shapes under 900 m² are not published, and the model is weaker for smallholder farming than for big fields. In the West Bengal example the model's own score is low (median 37 out of 100) and the fields cover 28% of the square.
- **Gaps are not proof of no fields.** The Kisii square in Kenya is small plots, but the data has none there. An empty square can be forest, water, desert, town, or a gap in the model.
- **One year.** The page reads 2025. If a zone has no 2025 file the page says so. It does not fall back to another year.
- **Edges.** A field with any part inside the square counts whole, as in Tidy town, so the largest shapes can reach past the edge.
- **Sizes are for one place at a time.** The rows are scaled to fit the screen. Compare fields within a square, not between squares.
- **Cost.** A square read 7 to 17 MB in the places tried (up to about 22 MB by the block count, `out/any-square-rowgroup-pruning.txt`), whatever its size, because the files are cut into blocks of 8,192 fields and a block is read whole. The first square in a zone also reads the end of the file (0.3 to 1.4 MB).

## Scripts

| Script | What it does |
|---|---|
| `scripts/measure.py` | measures the four examples and writes `out/measure.json` and `docs/data/<example>.json` |
| `scripts/fetch.py`, `fetch_chosen.sh`, `candidates.sh` | read a square from the Fields of The World files into `data-raw/` |
| `scripts/places_test.mjs`, `probe.mjs` | run the page, or the reader alone, in a headless browser and save counts, megabytes and seconds |
| `scripts/crosscheck.py`, `inspect_parquet.py`, `rg_prune.py` | the second count, the file layout, and how many blocks a square touches |
| `scripts/places.py` | builds the town list from GeoNames |
| `scripts/record.mjs`, `video.html` | record the 12.5 s film of the four examples (1080 x 1080) |

The Python scripts need `scripts/requirements.txt` in a venv. Playwright is only for the browser scripts. Raw downloads go in `data-raw/`, which is not in git.

## Privacy

The town search runs inside the page: the first two letters fetch a list of names from this site, and the rest never leaves your browser. Your browser asks OpenFreeMap for the map, and source.coop for the fields, so both can see the area and your IP address. A location from your device is rounded to about 100 m first. On the live site, Cloudflare Web Analytics counts visits. It gets your IP address, the kind of browser and how fast the page loaded, but not the place you picked. No cookies and no storage.

## Credit and licences

The code is [MIT](LICENSE). If you share a picture, keep its credit line or put the credit next to it.

| What | Source | Licence |
|---|---|---|
| Field outlines | [Fields of The World](https://fieldsofthe.world/), global data 2nd edition, 2025, made from Copernicus Sentinel-2 images | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Example squares in `docs/data` | Extracts of the same data | CC BY 4.0 |
| Map | [OpenFreeMap](https://openfreemap.org/), © OpenMapTiles, data from OpenStreetMap | ODbL |
| Town names in `docs/data/places` | [GeoNames](https://www.geonames.org/) | CC BY 4.0 |
| Map library | [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js), in `docs/vendor` | BSD-3-Clause |
| Triangles | [earcut](https://github.com/mapbox/earcut), in `docs/vendor` | ISC |
| Parquet reader | [hyparquet](https://github.com/hyparquet/hyparquet), hyparquet-compressors, fzstd, hysnappy, bundled in `docs/vendor/hyparquet.js` | MIT |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
