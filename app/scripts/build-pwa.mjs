import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'

const output = new URL('../dist/', import.meta.url)
const files = [
  'index.html',
  'manifest.webmanifest',
  'favicon.svg',
  'oeb-192.png',
  'oeb-512.png',
  ...(await readdir(new URL('assets/', output))).sort().map((file) => `assets/${file}`),
]
const worker = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8')
const hash = createHash('sha256').update(worker)
for (const file of files) {
  hash.update(file)
  hash.update(await readFile(new URL(file, output)))
}

const version = hash.digest('hex').slice(0, 16)
await writeFile(new URL('sw.js', output),
  `const version = ${JSON.stringify(version)};\nconst files = ${JSON.stringify(files)};\n${worker}`)
