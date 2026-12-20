// Runs scripts/probe.html in a headless browser for each square and appends one JSON line per run.
// node scripts/probe.mjs <out.jsonl> "name,lat,lon,km" ...      (PLAYWRIGHT=<path to index.mjs>, PORT=8821)
import { createServer } from 'node:http'
import { readFile, appendFile } from 'node:fs/promises'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright'), root = new URL('../', import.meta.url).pathname, PORT = +(process.env.PORT ?? 8821)
const kinds = { html: 'text/html', js: 'text/javascript', json: 'application/json' }, [outFile, ...cases] = process.argv.slice(2)
const server = createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; try { r.writeHead(200, { 'Content-Type': kinds[p.split('.').pop()] ?? 'application/octet-stream' }).end(await readFile(root + p.slice(1))) } catch { r.writeHead(404).end() } }).listen(PORT, '127.0.0.1')
const browser = await chromium.launch()
try {
  for (const c of cases) {
    const [name, lat, lon, km] = c.split(','), page = await browser.newPage(), errs = []
    page.on('pageerror', (e) => errs.push(String(e)))
    const t = Date.now(); await page.goto(`http://127.0.0.1:${PORT}/scripts/probe.html?lat=${lat}&lon=${lon}&km=${km}`)
    await page.waitForFunction(() => window.RESULT, null, { timeout: 180000 })
    const r = await page.evaluate(() => window.RESULT), line = { name, lat: +lat, lon: +lon, km: +km, wall_s: +((Date.now() - t) / 1000).toFixed(1), ...r, errs, when: new Date().toISOString() }
    console.log(JSON.stringify(line)); await appendFile(outFile, JSON.stringify(line) + '\n'); await page.close()
  }
} finally { await browser.close(); server.close() }
