// The Noodle theme of the apps: dark from src/ui/theme-data.ts, light from gui/src/lightThemes.ts.
const dark = {
  primary: "#c7a2fe",
  secondary: "#ff90d1",
  accent: "#7cface",
  error: "#ff7c86",
  warning: "#ffe154",
  success: "#78f56c",
  info: "#72d1fe",
  text: "#f7fafe",
  textMuted: "#9ab3d8",
  background: "#19273d",
  backgroundElement: "#22334c",
  border: "#33445e",
  borderSubtle: "#3a4c67",
}

export type ThemePalette = typeof dark

const light: ThemePalette = {
  primary: "#7b2bcf",
  secondary: "#bd118a",
  accent: "#01735c",
  error: "#cd003b",
  warning: "#826100",
  success: "#0b7700",
  info: "#0068a5",
  text: "#172846",
  textMuted: "#546783",
  background: "#f6f9fe",
  // The app mixes these three from the text and the background.
  backgroundElement: "#e4e8ef",
  border: "#d2d8e1",
  borderSubtle: "#bcc3ce",
}

export const siteThemes = { dark, light }

// Web text needs stronger contrast than some of the native terminal's muted roles.
const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
const mix = (a: string, b: string, amount: number) => "#" + channels(a).map((value, index) => Math.round(value + (channels(b)[index]! - value) * amount).toString(16).padStart(2, "0")).join("")
const luminance = (hex: string) => channels(hex).map((value) => {
  const channel = value / 255
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0)
export const contrast = (a: string, b: string) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
function readable(color: string, backgrounds: string[]) {
  const target = luminance(backgrounds[0]!) < 0.5 ? "#ffffff" : "#000000"
  for (let step = 0; step <= 100; step++) {
    const candidate = mix(color, target, step / 100)
    if (backgrounds.every((bg) => contrast(candidate, bg) >= 4.5)) return candidate
  }
  return target
}

export function siteVariables(theme: ThemePalette): Record<string, string> {
  const { background: bg, backgroundElement: panel, border, text } = theme
  const surfaces = [bg, panel]
  const accent = readable(theme.primary, surfaces)
  const muted = readable(theme.textMuted, surfaces)
  const secondary = readable(theme.secondary, surfaces)
  const orange = readable(theme.warning, surfaces)
  const green = readable(theme.success, surfaces)
  const variables: Record<string, string> = {
    "--bg": bg, "--bg-elevated": bg, "--bg-card": panel, "--panel": panel,
    "--fg": text, "--muted": muted, "--accent": accent,
    "--accent-dim": mix(accent, text, 0.12),
    "--accent-text": bg, "--accent-glow": "transparent",
    "--border": border, "--border-hover": mix(border, text, 0.25),
    "--rule": `color-mix(in srgb, ${text} 12%, transparent)`,
    "--green": green, "--orange": orange,
    "--noodle": secondary, "--coral": readable(theme.accent, surfaces),
    "--ivory": theme === light ? bg : mix(text, theme.primary, 0.08), "--ivory-ink": bg,
    "--color-orange": orange, "--color-green": green,
    "--color-blue": readable(theme.info, surfaces), "--color-red": readable(theme.error, surfaces),
    "--color-purple": secondary,
    "--sl-color-accent-low": mix(bg, accent, 0.18), "--sl-color-accent": accent, "--sl-color-accent-high": mix(accent, text, 0.75),
    "--sl-color-white": text, "--sl-color-black": bg,
    "--sl-color-gray-1": mix(text, muted, 0.2),
    "--sl-color-gray-2": muted, "--sl-color-gray-3": muted,
    "--sl-color-gray-4": mix(bg, text, 0.4), "--sl-color-gray-5": border,
    "--sl-color-gray-6": panel,
    "--sl-color-bg": bg, "--sl-color-bg-nav": bg,
    "--sl-color-bg-sidebar": bg, "--sl-color-bg-inline-code": panel,
    "--sl-color-bg-accent": accent, "--sl-color-text": text,
    "--sl-color-text-accent": accent, "--sl-color-text-invert": bg,
    "--sl-color-hairline-light": border, "--sl-color-hairline-shade": theme.borderSubtle,
    "--sl-color-border": border, "--sl-color-border-accent": accent,
    "--sl-color-hero": accent,
  }
  for (const [name, color] of Object.entries({ orange: theme.warning, green: theme.success, blue: theme.primary, red: theme.error, purple: theme.secondary })) {
    const low = mix(bg, color, 0.16)
    variables[`--sl-color-${name}`] = readable(color, surfaces)
    variables[`--sl-color-${name}-high`] = readable(color, [...surfaces, low])
    variables[`--sl-color-${name}-low`] = low
  }
  variables["--page-pattern"] = pagePattern(secondary, accent, text)
  variables["--header-pattern"] = headerPattern(secondary, accent)
  return variables
}

export const syntaxThemes = (["dark", "light"] as const).map((type) => [type, siteThemes[type]] as const).map(([type, theme]) => ({
  name: `noodle-${type}`,
  type,
  colors: {
    "editor.background": theme.background,
    "editor.foreground": theme.text,
    "editorLineNumber.foreground": theme.textMuted,
    "editor.selectionBackground": theme.backgroundElement,
  },
  tokenColors: [
    { scope: ["comment"], settings: { foreground: theme.textMuted } },
    { scope: ["string"], settings: { foreground: theme.success } },
    { scope: ["constant.numeric", "constant.language"], settings: { foreground: theme.warning } },
    { scope: ["keyword", "storage"], settings: { foreground: theme.primary } },
    { scope: ["entity.name", "support", "variable", "meta.object-literal.key", "string.quoted.double.json"], settings: { foreground: theme.secondary } },
    { scope: ["entity.name.function"], settings: { foreground: theme.info } },
    { scope: ["punctuation"], settings: { foreground: theme.text } },
  ],
}))

const css = (theme: ThemePalette) => Object.entries(siteVariables(theme)).map(([key, value]) => `${key}:${value}`).join(";")
// The dark colors also apply to any element with data-theme="dark", such as the terminal view.
export const siteThemeCSS = `:root{--font-mono:'JetBrains Mono','Fira Code',monospace}
:root,[data-theme="dark"]{color-scheme:dark;${css(dark)}}
:root[data-theme="light"]{color-scheme:light;${css(light)}}`

function pagePattern(noodle: string, accent: string, text: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg viewBox='0 0 1600 1500' xmlns='http://www.w3.org/2000/svg'><g fill='none' stroke-linecap='round'><path d='M-180 310C260 20 470 610 910 420S1390 610 1780 190' stroke='${noodle}' stroke-width='28' opacity='.075'/><path d='M1780 1080C1330 820 1160 1390 720 1190S210 910-180 1310' stroke='${accent}' stroke-width='20' opacity='.055'/><path d='M-180 330C260 40 470 630 910 440S1390 630 1780 210' stroke='${text}' stroke-width='3' opacity='.035'/></g></svg>`)}")`
}

function headerPattern(noodle: string, accent: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg viewBox='0 0 1600 160' xmlns='http://www.w3.org/2000/svg'><g fill='none' stroke-linecap='round'><path d='M-140 120C260-80 490 250 900 75S1410 235 1740 15' stroke='${noodle}' stroke-width='20' opacity='.07'/><path d='M-120 145C300-45 535 245 960 100S1390 205 1730 45' stroke='${accent}' stroke-width='12' opacity='.055'/></g></svg>`)}")`
}
