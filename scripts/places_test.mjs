// Opens the real page for each place in a fresh headless browser (nothing cached) and saves count, MB, time and a screenshot of the rows.
// node scripts/places_test.mjs <out.jsonl> <screenshot folder> "name,lat,lon" ...    (PLAYWRIGHT=<path to index.mjs>, PORT=8821, serves docs/ itself)
import { createServer } from 'node:http'
import { readFile, appendFile, mkdir } from 'node:fs/promises'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright'), root = new URL('../docs/', import.meta.url).pathname, PORT = +(process.env.PORT ?? 8821)
const kinds = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', mjs: 'text/javascript' }, [outFile, shots, ...cases] = process.argv.slice(2)
await mkdir(shots, { recursive: true })
const server = createServer(async (q, r) => { const p0 = new URL(q.url, 'http://x').pathname, p = p0 === '/' ? '/index.html' : p0; try { r.writeHead(200, { 'Content-Type': kinds[p.split('.').pop()] ?? 'application/octet-stream' }).end(await readFile(root + p.slice(1))) } catch { r.writeHead(404).end() } }).listen(PORT, '127.0.0.1')
const browser = await chromium.launch()
try {
  for (const c of cases) {
    const [name, lat, lon, km = '5'] = c.split(','), page = await browser.newPage({ viewport: { width: 1280, height: 860 } }), errs = []
    page.on('pageerror', (e) => errs.push(String(e)))
    const t = Date.now(); await page.goto(`http://127.0.0.1:${PORT}/#${lat},${lon},${km},size,${encodeURIComponent(name)}`)
    await page.waitForFunction(() => { const n = document.getElementById('note'); return document.querySelector('#count b').textContent || /No predicted|no 2025|did not load|too long/.test(n.textContent) }, null, { timeout: 120000 })
    const sec = (Date.now() - t) / 1000
    await page.waitForTimeout(8500)
    const r = await page.evaluate(() => ({ count: document.querySelector('#count b').textContent, label: document.querySelector('#count span').textContent, note: document.getElementById('note').hidden ? '' : document.querySelector('#note p').textContent, more: document.getElementById('more').textContent, sizes: document.getElementById('sizes').textContent, view: document.getElementById('stage').dataset.view }))
    const line = { name, lat: +lat, lon: +lon, km: +km, load_s: +sec.toFixed(1), ...r, mb: +(r.more.match(/Read ([\d.]+) MB/)?.[1] ?? 0), errs, when: new Date().toISOString() }
    await page.screenshot({ path: `${shots}/${name.replace(/\W+/g, '-').toLowerCase()}.png` })
    console.log(JSON.stringify(line)); await appendFile(outFile, JSON.stringify(line) + '\n'); await page.close()
  }
} finally { await browser.close(); server.close() }
