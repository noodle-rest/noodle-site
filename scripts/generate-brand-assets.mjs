import { readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const assets = join(root, "src/assets/noodle")
const publicDir = join(root, "public")
// The app icon without its outer margin. Phones round the corners themselves, so theirs is a full square.
const icon = (await readFile(join(assets, "icon.svg"), "utf8")).replace('viewBox="0 0 1024 1024"', 'viewBox="100 100 824 824"')
const square = icon.replace('<g clip-path="url(#c)">', "<g>")

const render = (svg, size, name) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toFile(join(publicDir, name))
await Promise.all([
  render(icon, 16, "favicon-16x16.png"),
  render(icon, 32, "favicon-32x32.png"),
  render(square, 180, "apple-touch-icon.png"),
  render(square, 192, "android-chrome-192x192.png"),
  render(square, 512, "android-chrome-512x512.png"),
])

const png = await readFile(join(publicDir, "favicon-32x32.png"))
const ico = Buffer.alloc(22)
ico.writeUInt16LE(1, 2)
ico.writeUInt16LE(1, 4)
ico[6] = 32
ico[7] = 32
ico.writeUInt16LE(1, 10)
ico.writeUInt16LE(32, 12)
ico.writeUInt32LE(png.length, 14)
ico.writeUInt32LE(22, 18)
await writeFile(join(publicDir, "favicon.ico"), Buffer.concat([ico, png]))

console.log("Generated favicons and device icons")
