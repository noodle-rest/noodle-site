// One dark and one light palette for the whole site. The code colors come from the Noodle theme of the app.
export const siteThemes = {
  dark: {
    bg: "#0b0c0e", elevated: "#15161a", card: "#1c1e23", border: "#282a30", text: "#f4f5f7", muted: "#9aa0ab", accent: "#b9a2ff",
    pink: "#ff90d1", mint: "#7cface", green: "#78f56c", yellow: "#ffe154", blue: "#72d1fe", red: "#ff7c86", orange: "#ffb86c",
  },
  light: {
    bg: "#fcfcfd", elevated: "#f4f5f7", card: "#ffffff", border: "#dfe1e7", text: "#101216", muted: "#5a606b", accent: "#5f35c4",
    pink: "#bd118a", mint: "#01735c", green: "#0b7700", yellow: "#7d5d00", blue: "#0068a5", red: "#cd003b", orange: "#9a4b00",
  },
}

export type SitePalette = typeof siteThemes.dark

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
const mix = (a: string, b: string, amount: number) => "#" + channels(a).map((value, index) => Math.round(value + (channels(b)[index]! - value) * amount).toString(16).padStart(2, "0")).join("")
const luminance = (hex: string) => channels(hex).map((value) => {
  const channel = value / 255
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0)
export const contrast = (a: string, b: string) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)

export function siteVariables(theme: SitePalette): Record<string, string> {
  const variables: Record<string, string> = {
    "--bg": theme.bg, "--bg-elevated": theme.elevated, "--bg-card": theme.card,
    "--fg": theme.text, "--muted": theme.muted, "--accent": theme.accent,
    "--border": theme.border, "--border-hover": mix(theme.border, theme.text, 0.25),
    "--green": theme.green, "--blue": theme.blue,
    "--sl-color-accent-low": mix(theme.bg, theme.accent, 0.16), "--sl-color-accent": theme.accent, "--sl-color-accent-high": mix(theme.accent, theme.text, 0.4),
    "--sl-color-white": theme.text, "--sl-color-black": theme.bg,
    "--sl-color-gray-1": mix(theme.text, theme.muted, 0.2), "--sl-color-gray-2": theme.muted, "--sl-color-gray-3": theme.muted,
    "--sl-color-gray-4": mix(theme.bg, theme.text, 0.4), "--sl-color-gray-5": theme.border, "--sl-color-gray-6": theme.elevated,
    "--sl-color-bg": theme.bg, "--sl-color-bg-nav": theme.bg, "--sl-color-bg-sidebar": theme.bg,
    "--sl-color-bg-inline-code": theme.elevated, "--sl-color-bg-accent": theme.accent,
    "--sl-color-text": theme.text, "--sl-color-text-accent": theme.accent, "--sl-color-text-invert": theme.bg,
    "--sl-color-hairline-light": theme.border, "--sl-color-hairline-shade": theme.border,
    "--sl-color-border": theme.border, "--sl-color-border-accent": theme.accent,
  }
  for (const [name, color] of Object.entries({ orange: theme.orange, green: theme.green, blue: theme.blue, red: theme.red, purple: theme.accent })) {
    variables[`--sl-color-${name}`] = color
    variables[`--sl-color-${name}-high`] = mix(color, theme.text, 0.2)
    variables[`--sl-color-${name}-low`] = mix(theme.bg, color, 0.12)
  }
  return variables
}

export const syntaxThemes = (["dark", "light"] as const).map((name) => {
  const theme = siteThemes[name]
  return {
    name,
    type: name,
    colors: {
      "editor.background": theme.elevated,
      "editor.foreground": theme.text,
      "editorLineNumber.foreground": theme.muted,
      "editor.selectionBackground": theme.border,
    },
    tokenColors: [
      { scope: ["comment"], settings: { foreground: theme.muted } },
      { scope: ["string"], settings: { foreground: theme.mint } },
      { scope: ["constant.numeric", "constant.language"], settings: { foreground: theme.yellow } },
      { scope: ["keyword", "storage"], settings: { foreground: theme.blue } },
      { scope: ["entity.name", "support", "variable.other.env", "meta.object-literal.key", "support.type.property-name"], settings: { foreground: theme.pink } },
      { scope: ["entity.name.function", "support.function"], settings: { foreground: theme.accent } },
      { scope: ["punctuation"], settings: { foreground: theme.text } },
    ],
  }
})

const css = (theme: SitePalette) => Object.entries(siteVariables(theme)).map(([key, value]) => `${key}:${value}`).join(";")
export const siteThemeCSS = `:root{color-scheme:dark;${css(siteThemes.dark)};--font-mono:'Geist Mono',ui-monospace,Menlo,monospace}
:root[data-theme="light"]{color-scheme:light;${css(siteThemes.light)}}`
