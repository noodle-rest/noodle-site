import update from "../../public/update.json"

export const version = update.version
export const curlInstall = "curl -LsSf https://noodlerest.dev/install.sh | sh"

const release = "https://github.com/noodle-rest/noodle/releases/latest/download/"
const desktop = (file: string) => `${release}Noodle-Desktop-beta-${file}`
const terminal = (file: string) => `${release}noodle-${file}`
export const checksums = `${release}SHA256SUMS`

export const systems = [
  {
    id: "windows", name: "Windows", needs: "Windows x64",
    button: "Download for Windows", href: desktop("windows-x86_64-setup.exe"),
    others: [["Terminal version, .exe", terminal("windows-x86_64.exe")]],
    note: "Windows support is in beta and the files are not signed yet, so Windows may ask you to confirm. Defender has flagged version 0.10.1.",
    noteLink: ["See what we know", "/docs/getting-started/installation/#windows-x64-beta"],
    command: "irm https://noodlerest.dev/install.ps1 | iex",
  },
  {
    id: "macos", name: "macOS", needs: "macOS 13 or later",
    button: "Download for Apple Silicon", href: desktop("macos-arm64.dmg"),
    others: [["Intel Mac", desktop("macos-x86_64.dmg")]],
    note: "On a new Mac, pick Apple Silicon. Macs from before late 2020 use Intel.",
    command: "brew install noodle",
  },
  {
    id: "linux", name: "Linux", needs: "x86_64 or arm64, glibc",
    button: "Download AppImage", href: desktop("linux-x86_64.AppImage"),
    others: [[".deb", desktop("linux-x86_64.deb")], [".rpm", desktop("linux-x86_64.rpm")], ["arm64 AppImage", desktop("linux-arm64.AppImage")]],
    note: "The .deb and .rpm packages suit Debian, Ubuntu, Fedora, and their relatives.",
    command: curlInstall,
  },
]

const linux = (processor: string) => ["AppImage", "deb", "rpm"].map((type) => [`.${type}`, desktop(`linux-${processor}.${type}`)])
const binary = (file: string) => [`noodle-${file}`, terminal(file)]

export const files = [
  { system: "macOS", processor: "Apple Silicon", desktop: [[".dmg", desktop("macos-arm64.dmg")]], terminal: binary("macos-arm64") },
  { system: "macOS", processor: "Intel", desktop: [[".dmg", desktop("macos-x86_64.dmg")]], terminal: binary("macos-x86_64") },
  { system: "Windows", processor: "x64", desktop: [[".exe", desktop("windows-x86_64-setup.exe")]], terminal: binary("windows-x86_64.exe") },
  { system: "Linux", processor: "x86_64", desktop: linux("x86_64"), terminal: binary("linux-x86_64") },
  { system: "Linux", processor: "arm64", desktop: linux("arm64"), terminal: binary("linux-arm64") },
]
