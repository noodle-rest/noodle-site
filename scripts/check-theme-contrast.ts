// Run with: bun scripts/check-theme-contrast.ts
import assert from "node:assert/strict"
import { siteThemes, siteVariables, contrast } from "../src/lib/themes"

for (const [mode, theme] of Object.entries(siteThemes)) {
  const web = siteVariables(theme)
  for (const background of ["--bg", "--bg-elevated", "--bg-card"]) {
    for (const foreground of ["--fg", "--muted", "--accent", "--green", "--orange", "--coral", "--noodle", "--color-blue", "--color-red", "--color-purple"]) {
      assert.ok(contrast(web[foreground]!, web[background]!) >= 4.5, `${mode}: ${foreground} on ${background}`)
    }
  }
  for (const background of ["--accent", "--accent-dim"]) assert.ok(contrast(web["--accent-text"]!, web[background]!) >= 4.5, `${mode}: button contrast`)
}
console.log("Light and dark text contrast passed")
