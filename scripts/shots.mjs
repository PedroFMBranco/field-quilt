// Screenshots of the page: node scripts/shots.mjs <folder> "<name>|<hash>|<width>x<height>|<wait ms>[|full]" ...   (PLAYWRIGHT=..., PORT=8821)
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright'), root = process.env.ROOT ?? new URL('../docs/', import.meta.url).pathname, PORT = +(process.env.PORT ?? 8821)
const kinds = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', mjs: 'text/javascript' }, [dir, ...cases] = process.argv.slice(2); await mkdir(dir, { recursive: true })
const server = createServer(async (q, r) => { const p0 = new URL(q.url, 'http://x').pathname, p = p0 === '/' ? '/index.html' : p0; try { r.writeHead(200, { 'Content-Type': kinds[p.split('.').pop()] ?? 'application/octet-stream' }).end(await readFile(root + p.slice(1))) } catch { r.writeHead(404).end() } }).listen(PORT, '127.0.0.1')
const browser = await chromium.launch()
try { for (const c of cases) {
  const [name, hash, vp, wait, full] = c.split('|'), [w, h] = vp.split('x').map(Number), page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, hasTouch: w < 500 })
  await page.goto(`http://127.0.0.1:${PORT}/#${hash}`); await page.waitForTimeout(+wait); await page.screenshot({ path: `${dir}/${name}.png`, fullPage: !!full }); console.log(name, await page.evaluate(() => document.documentElement.scrollWidth + 'px wide')); await page.close()
} } finally { await browser.close(); server.close() }
