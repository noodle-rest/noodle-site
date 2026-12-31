// Checks the two palettes for contrast, then that every file on the download page exists.
// Run it before the site goes live: bun scripts/check-site.ts
import assert from "node:assert/strict"
import { checksums, files, systems } from "../src/lib/downloads"
import { contrast, siteThemes } from "../src/lib/themes"

for (const [name, { bg, elevated, card, border, ...inks }] of Object.entries(siteThemes)) {
  for (const [ink, color] of Object.entries(inks)) for (const ground of [bg, elevated, card]) {
    assert(contrast(color, ground) >= 4.5, `${name}: ${ink} on ${ground} is ${contrast(color, ground).toFixed(2)}`)
  }
}
console.log("Contrast is fine in both modes.")

const urls = new Set([
  checksums,
  ...systems.flatMap(({ href, others }) => [href, ...others.map(([, url]) => url!)]),
  ...files.flatMap(({ desktop, terminal }) => [...desktop.map(([, url]) => url!), terminal[1]!]),
])
const missing = (await Promise.all([...urls].map(async (url) => (await fetch(url, { method: "HEAD" })).ok ? "" : url))).filter(Boolean)
assert(!missing.length, `Not in the latest release:\n${missing.join("\n")}`)
console.log(`All ${urls.size} downloads exist.`)
