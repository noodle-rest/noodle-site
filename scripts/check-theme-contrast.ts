// Run with: bun scripts/check-theme-contrast.ts
import assert from "node:assert/strict"
import { noodleTheme, siteThemes, siteVariables, contrast } from "../src/lib/themes"

assert.equal(siteThemes.length, 8)
assert.equal(new Set(siteThemes.map(({ theme }) => theme.name)).size, 8)
for (const { label, theme } of siteThemes) {
  const web = siteVariables(theme)
  for (const background of ["--bg", "--bg-elevated", "--bg-card"]) {
    for (const foreground of ["--fg", "--muted", "--accent", "--green", "--orange", "--coral", "--color-blue", "--color-red", "--color-purple"]) {
      assert.ok(contrast(web[foreground]!, web[background]!) >= 4.5, `${label}: ${foreground} on ${background}`)
    }
  }
  for (const background of ["--accent", "--accent-dim"]) assert.ok(contrast(web["--accent-text"]!, web[background]!) >= 4.5, `${label}: button contrast`)
  assert.ok(contrast(web["--coral-ink"]!, web["--ivory"]!) >= 4.5, `${label}: paper panel contrast`)
  assert.ok(label)
  assert.deepEqual(Object.keys(theme).sort(), Object.keys(noodleTheme).sort(), `${label}: complete palette`)
  for (const [role, value] of Object.entries(theme)) {
    if (role !== "name") assert.match(value, /^#[\da-f]{6}$/i, `${label}: valid ${role}`)
  }
}
console.log("Site theme palettes and text contrast passed")
