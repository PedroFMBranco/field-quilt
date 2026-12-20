// Reads the predicted fields inside one square straight from the Fields of The World GeoParquet files, with HTTP range requests.
// A zone file is 0.4 to 6 GB, so the page reads the footer, picks the row groups whose bounding boxes touch the square, reads only the bbox and geometry columns of those, and keeps the fields that touch the square.
import { parquetMetadataAsync, parquetRead, asyncBufferFromUrl, cachedAsyncBuffer, compressors } from './vendor/hyparquet.js'
import { toUtm, fromUtm, zoneOf } from './utm.js'

export const BASE = 'https://data.source.coop/ftw/global-data-2e/vector'
export const YEAR = 2025
const footers = new Map() // url -> { metadata, file } so a second square in the same zone costs no footer

/** The square in UTM metres, and the lon/lat box around it. */
export function squareAt(lat, lon, km) {
  const zone = zoneOf(lon), south = lat < 0, [cx, cy] = toUtm(lon, lat, zone), h = km * 500
  const c = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([x, y]) => fromUtm(cx + x, cy + y, zone, south))
  const lons = c.map((p) => p[0]), lats = c.map((p) => p[1])
  return { zone, south, cx, cy, h, west: Math.min(...lons), east: Math.max(...lons), south_: Math.min(...lats), north: Math.max(...lats) }
}

// The cached reader counts what really crosses the network. f.meter points at the current square's tally, and f.signal lets a late or replaced square stop reading.
async function open(url, meter, signal) {
  const old = footers.get(url); if (old) { old.meter = meter; old.signal = signal; return old }
  const f = { meter, signal }, raw = await asyncBufferFromUrl({ url }), counted = { byteLength: raw.byteLength, async slice(a, b) { f.signal?.throwIfAborted(); const r = await raw.slice(a, b); f.meter.bytes += r.byteLength; f.meter.requests++; return r } }
  f.file = cachedAsyncBuffer(counted); f.metadata = await parquetMetadataAsync(f.file); footers.set(url, f); return f
}
const stat = (rg, name) => { const c = rg.columns.find((c) => c.meta_data.path_in_schema.join('.') === `bbox.${name}`)?.meta_data.statistics; return c }

// Is any part of the polygon (rings in metres, y up) inside the square [-h, h]?
function touches(poly, h) {
  const inside = (x, y) => x >= -h && x <= h && y >= -h && y <= h
  for (const ring of poly) for (const [x, y] of ring) if (inside(x, y)) return true
  const cross = (ax, ay, bx, by, cx, cy, dx, dy) => { const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (!d) return false; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d; return t >= 0 && t <= 1 && u >= 0 && u <= 1 }
  const sq = [[-h, -h], [h, -h], [h, h], [-h, h]]
  for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) for (let k = 0; k < 4; k++) { const [p, q] = [sq[k], sq[(k + 1) % 4]]; if (cross(ring[j][0], ring[j][1], ring[i][0], ring[i][1], p[0], p[1], q[0], q[1])) return true }
  // the whole square may lie inside the polygon
  let n = 0; const [px, py] = sq[0]
  for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) n++ }
  return n % 2 === 1
}

/** Reads one zone file. Returns { fields, covered } where covered is false if the file does not exist. */
async function readZone(zone, sq, year, meter, say, signal) {
  const url = `${BASE}/${year}/zone=${String(zone).padStart(2, '0')}/utm${String(zone).padStart(2, '0')}.parquet`
  let f; try { say?.(`Reading zone ${zone}`); f = await open(url, meter, signal) } catch (e) { if (/ 40[34]$/.test(String(e))) return { fields: [], covered: false }; throw e }
  const { file, metadata } = f, out = []; let start = 0
  for (const rg of metadata.row_groups) {
    signal?.throwIfAborted()
    const n = Number(rg.num_rows), s = start; start += n
    const x0 = stat(rg, 'xmin'), x1 = stat(rg, 'xmax'), y0 = stat(rg, 'ymin'), y1 = stat(rg, 'ymax')
    if (x0 && x1 && y0 && y1 && (x0.min_value > sq.east || x1.max_value < sq.west || y0.min_value > sq.north || y1.max_value < sq.south_)) continue
    let boxes = []; await parquetRead({ file, metadata, compressors, columns: ['bbox'], rowStart: s, rowEnd: s + n, rowFormat: 'object', onComplete: (r) => { boxes = r } })
    const hit = []; boxes.forEach((r, i) => { const b = r.bbox; if (b.xmin <= sq.east && b.xmax >= sq.west && b.ymin <= sq.north && b.ymax >= sq.south_) hit.push(i) })
    if (!hit.length) continue
    say?.(`Reading ${hit.length} candidate fields`)
    let rows = []; await parquetRead({ file, metadata, compressors, columns: ['id', 'geometry'], rowStart: s + hit[0], rowEnd: s + hit[hit.length - 1] + 1, rowFormat: 'object', onComplete: (r) => { rows = r } })
    const keep = new Set(hit.map((i) => i - hit[0]))
    rows.forEach((r, i) => { if (keep.has(i)) out.push(r) })
  }
  return { fields: out, covered: true }
}

/** Every predicted field that touches the square, as polygons in metres from its centre, x east and y down.
 *  Returns { fields: [{ id, m2, shape }], bytes, requests, ms, zones, covered } */
export async function fieldsInSquare(lat, lon, km, { year = YEAR, say, signal } = {}) {
  const t0 = performance.now(), meter = { bytes: 0, requests: 0 }, sq = squareAt(lat, lon, km), zones = []
  for (let z = zoneOf(Math.max(-180, sq.west - 0.3)); z <= zoneOf(Math.min(180, sq.east + 0.3)); z++) zones.push(z) // a field can reach past the edge of its own zone
  if (!zones.includes(sq.zone)) zones.push(sq.zone)
  const seen = new Set(), fields = []; let covered = false
  for (const z of zones) {
    const r = await readZone(z, sq, year, meter, say, signal); covered ||= r.covered
    for (const row of r.fields) {
      const g = row.geometry; if (!g) continue
      const polys = g.type === 'MultiPolygon' ? g.coordinates : g.type === 'Polygon' ? [g.coordinates] : []
      const shape = [], key = `${row.id}|${polys[0]?.[0]?.[0]}`
      if (seen.has(key)) continue
      let m2 = 0, touch = false
      for (const poly of polys) {
        const rings = poly.map((ring) => ring.map(([x, y]) => { const [e, n] = toUtm(x, y, sq.zone); return [e - sq.cx, n - sq.cy] }))
        if (touches(rings, sq.h)) touch = true
        rings.forEach((ring, k) => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]; m2 += (k ? -1 : 1) * Math.abs(a / 2) })
        shape.push(rings.map((ring) => ring.flatMap(([x, y]) => [Math.round(x * 10) / 10, -Math.round(y * 10) / 10])))
      }
      if (!touch || !(m2 > 0)) continue
      seen.add(key); fields.push({ id: row.id, m2, shape })
    }
  }
  return { fields, bytes: meter.bytes, requests: meter.requests, ms: Math.round(performance.now() - t0), zones, covered, year, square: sq }
}
