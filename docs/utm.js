// WGS84 lon/lat <-> UTM (Krueger series), good to millimetres inside a zone. Used to draw the square in metres.
const A = 6378137, F = 1 / 298.257223563, K0 = 0.9996, N = F / (2 - F), RAD = Math.PI / 180
const R = (A / (1 + N)) * (1 + N * N / 4 + N ** 4 / 64)
const al = [N / 2 - 2 * N ** 2 / 3 + 5 * N ** 3 / 16, 13 * N ** 2 / 48 - 3 * N ** 3 / 5, 61 * N ** 3 / 240]
const be = [N / 2 - 2 * N ** 2 / 3 + 37 * N ** 3 / 96, N ** 2 / 48 + N ** 3 / 15, 17 * N ** 3 / 480]
const E2 = F * (2 - F), E = Math.sqrt(E2)
export const zoneOf = (lon) => Math.min(60, Math.max(1, Math.floor((lon + 180) / 6) + 1))
const lon0 = (z) => ((z - 1) * 6 - 180 + 3) * RAD
export function toUtm(lon, lat, zone) {
  const p = lat * RAD, l = lon * RAD - lon0(zone), t = Math.sinh(Math.atanh(Math.sin(p)) - E * Math.atanh(E * Math.sin(p)))
  const xi = Math.atan2(t, Math.cos(l)), eta = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t))
  let x = eta, y = xi
  for (let j = 1; j <= 3; j++) { x += al[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta); y += al[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta) }
  return [500000 + K0 * R * x, (lat < 0 ? 10000000 : 0) + K0 * R * y]
}
export function fromUtm(e, n, zone, south = false) {
  const x = (e - 500000) / (K0 * R), y = (n - (south ? 10000000 : 0)) / (K0 * R)
  let xi = y, eta = x
  for (let j = 1; j <= 3; j++) { xi -= be[j - 1] * Math.sin(2 * j * y) * Math.cosh(2 * j * x); eta -= be[j - 1] * Math.cos(2 * j * y) * Math.sinh(2 * j * x) }
  const chi = Math.asin(Math.sin(xi) / Math.cosh(eta)); let p = chi
  const d = [2 * N - 2 * N ** 2 / 3 - 2 * N ** 3, 7 * N ** 2 / 3 - 8 * N ** 3 / 5, 56 * N ** 3 / 15]
  for (let j = 1; j <= 3; j++) p += d[j - 1] * Math.sin(2 * j * chi)
  return [(lon0(zone) + Math.atan2(Math.sinh(eta), Math.cos(xi))) / RAD, p / RAD]
}
/** Metres in one degree, on the WGS 84 ellipsoid. */
export function degree(lat) {
  const r = Math.PI / 180, a = 6378137, e2 = 0.00669437999014, w = 1 - e2 * Math.sin(lat * r) ** 2
  return { lat: (r * a * (1 - e2)) / w ** 1.5, lon: (r * a * Math.cos(lat * r)) / Math.sqrt(w) }
}
