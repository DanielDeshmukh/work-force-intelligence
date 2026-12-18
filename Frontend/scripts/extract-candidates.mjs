import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const start = html.indexOf('let CANDS=[')
const end = html.indexOf('const ANS=', start)
const block = html.slice(start, end)
const fn = new Function(`${block} return CANDS`)
const raw = fn()

const out = `import type { Candidate } from '../types/candidate'

/** Seed applicants — parity with index.html CANDS */
export const SEED_CANDIDATES: Candidate[] = ${JSON.stringify(raw, null, 2)}
`
fs.writeFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/seedCandidates.ts'),
  out,
)
console.log('Wrote', raw.length, 'candidates')