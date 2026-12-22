// Saves every food photo into public/food/ and switches the app to the local copies.
import { mkdir, writeFile, readFile } from 'node:fs/promises'
const src = await readFile(new URL('../src/data/photos.js', import.meta.url), 'utf8')
const ids = [...src.matchAll(/^\s+(\w+): '([\w-]+)',$/gm)].map((m) => [m[1], m[2]])
const out = new URL('../public/food/', import.meta.url)
await mkdir(out, { recursive: true })
const saved = []
for (const [key, id] of ids) {
  try {
    const res = await fetch(`https://images.unsplash.com/photo-${id}?w=1200&q=75&fm=jpg&fit=crop`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    await writeFile(new URL(`${key}.jpg`, out), Buffer.from(await res.arrayBuffer()))
    saved.push(key)
    console.log('saved', key)
  } catch (e) { console.error('failed', key, e.message) }
}
await writeFile(new URL('../src/data/localPhotos.json', import.meta.url), JSON.stringify(saved))
console.log(`${saved.length}/${ids.length} photos are now local. Restart the dev server.`)
