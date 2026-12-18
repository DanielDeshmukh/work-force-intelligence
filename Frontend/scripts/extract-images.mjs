import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public')
fs.mkdirSync(pub, { recursive: true })

function extract(name) {
  const re = new RegExp(`${name}="(data:image/[^;]+;base64,[^"]+)"`)
  const m = html.match(re)
  if (!m) {
    console.error('Missing', name)
    return
  }
  const [, dataUrl] = m
  const [, meta, b64] = dataUrl.match(/^data:([^;]+);base64,(.+)$/) || []
  const ext = meta.includes('png') ? 'png' : 'svg'
  const out = path.join(pub, `${name.toLowerCase()}.${ext}`)
  fs.writeFileSync(out, Buffer.from(b64, 'base64'))
  console.log('Wrote', out)
}

extract('LOGO')
extract('POW')