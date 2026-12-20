# Style check against Tidy town

Same look and layout on purpose: the page is Tidy town's `index.html`, `style.css` and `app.js` with the buildings swapped for fields. Nothing in `tidy-town/` was edited.

## Page screenshots, Tidy town on the left, Field quilt on the right

Rows view on a wide window (1280 x 860), then on a phone (375 wide). The Field quilt example is Kansas, Tidy town's is Barcelona. The third picture was taken while the flight was running.

![desktop](images/style-check/side-desktop-rows.png)

![phone](images/style-check/side-mobile-rows.png)

![mid-flight](images/style-check/side-desktop-midflight.png)

## Files

In both (26): `.gitignore`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `LICENSE`, `README.md`, `docs/.nojekyll`, `docs/CNAME`, `docs/app.js`, `docs/cities.js`, `docs/draw.js`, `docs/index.html`, `docs/places.js`, `docs/poster.js`, `docs/preview.png`, `docs/shapes.js`, `docs/style.css`, `docs/vendor/earcut-LICENSE.txt`, `docs/vendor/earcut.js`, `docs/vendor/maplibre-LICENSE.txt`, `docs/vendor/maplibre-gl-shared.mjs`, `docs/vendor/maplibre-gl-worker.mjs`, `docs/vendor/maplibre-gl.css`, `docs/vendor/maplibre-gl.mjs`, `scripts/places.py`, `scripts/record.mjs`, `scripts/video.html`

Only in Tidy town (5; the town and city data folders are left out of this list): `docs/buildings.js`, `docs/tiles.js`, `images/app.png`, `images/barcelona.png`, `scripts/cities.mjs`

Only in Field quilt (42): `docs/data/india.json`, `docs/data/kansas.json`, `docs/data/measure.json`, `docs/data/netherlands.json`, `docs/data/portugal.json`, `docs/fields.js`, `docs/utm.js`, `docs/vendor/fzstd-LICENSE.txt`, `docs/vendor/hyparquet-LICENSE.txt`, `docs/vendor/hyparquet-compressors-LICENSE.txt`, `docs/vendor/hyparquet.js`, `docs/vendor/hysnappy-LICENSE.txt`, `images/app-desktop.png`, `images/app-phone.png`, `images/four-places.png`, `out/any-square-cors-headers.txt`, `out/any-square-crosscheck.txt`, `out/any-square-feasibility.jsonl`, `out/any-square-parquet-inspect-zone14.txt`, `out/any-square-parquet-inspect-zone45.txt`, `out/any-square-places.jsonl`, `out/any-square-rowgroup-pruning.txt`, `out/cands.log`, `out/cands2.log`, `out/coverage.json`, `out/measure.json`, `scripts/candidates.sh`, `scripts/coverage.py`, `scripts/crosscheck.py`, `scripts/density.py`, `scripts/fetch.py`, `scripts/fetch_chosen.sh`, `scripts/inspect_parquet.py`, `scripts/measure.py`, `scripts/places_test.mjs`, `scripts/preview_map.py`, `scripts/probe.html`, `scripts/probe.mjs`, `scripts/requirements.txt`, `scripts/rg_prune.py`, `scripts/shots.mjs`, `scripts/vendor-entry.js`

## README headings

| Tidy town | Field quilt |
|---|---|
| # Tidy town | # Field quilt |
| ## What you can do | ## What you can do |
| ## How it works | ## How it works |
| ## Run it | ## Run it |
| ## How close the numbers are | ## How close the numbers are |
| ## Limits | ## Limits |
| ## Scripts | ## Scripts |
| ## Privacy | ## Privacy |
| ## Credit and licences | ## Credit and licences |
| ## Contributing | ## Contributing |

## Differences kept on purpose

| Difference | Why |
|---|---|
| `docs/fields.js`, `docs/utm.js` instead of `tiles.js`, `buildings.js` | The data is GeoParquet read with range requests, not PMTiles. |
| `docs/vendor/hyparquet.js` and four more licence files | The Parquet reader. Bundled once, no CDN. |
| Examples are four places, not twelve, and are saved as `docs/data/<id>.json` | They are the four squares of the film. Everything else is read live. |
| Square is 5 km, not 1 km, and the link has the size (`#lat,lon,5,size,name`) | Fields are 100 to 10,000 times bigger than buildings. The size is in the link so it can change later. |
| Legend is in hectares, 0.1 ha to 100 ha | Fields are measured in hectares. Same colours and log scale as Tidy town. |
| The panel has no "Drawn by" list, but has a "predictions, not a survey" note and a line with the megabytes read | The data has one source, and the main risk is that it is a model. The megabytes line was asked for. |
| Hover text gives the size only | The data has no names or types. |
| The median in `shapes.js` is the average of the two middle fields | So the page matches `out/measure.json` for an even count. Tidy town takes the upper one. |
| No Cloudflare Web Analytics | Tidy town loads it on its live host only. Field quilt does not count visits. |
| The map is still OpenFreeMap | Same as Tidy town. It is map data, not code, and the privacy text says so. |
| The poster credit line names Fields of The World and Tidy town | Licence (CC BY 4.0) and the idea. |
| No `scripts/cities.mjs` | `scripts/measure.py` makes the example files. |
