import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const start = html.indexOf('const GEOS={')
const end = html.indexOf('const GEO={}', start)
const block = html.slice(start, end) + 'return GEOS'
const GEOS = new Function(block)()
const GEO = {}
Object.keys(GEOS).forEach((st) => {
  GEO[st] = {}
  GEOS[st].split('|').forEach((x) => {
    const [d, c] = x.split(':')
    GEO[st][d] = c.split(',')
  })
})
const out = `/** District → cities map — from index.html GEO */
export const GEO: Record<string, Record<string, string[]>> = ${JSON.stringify(GEO)}
`
fs.writeFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/geo.ts'),
  out,
)
console.log('GEO states', Object.keys(GEO).length)