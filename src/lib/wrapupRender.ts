import type { DayGame, GameStat, Slice, WrapupStats } from '@/lib/wrapupStats'
import type { Theme } from '@/lib/theme'
import { CHART_COLORS, platformColor } from '@/lib/platforms'
import '@fontsource/pixelify-sans/400.css'
import '@fontsource/pixelify-sans/600.css'
import '@fontsource/pixelify-sans/700.css'
import '@fontsource/orbitron/600.css'
import '@fontsource/orbitron/700.css'
import '@fontsource/russo-one/400.css'
import '@fontsource/lilita-one/400.css'
import '@fontsource/exo-2/600.css'
import '@fontsource/exo-2/700.css'
import '@fontsource/rajdhani/600.css'
import '@fontsource/rajdhani/700.css'
import '@fontsource/nunito/700.css'
import '@fontsource/nunito/800.css'

interface Palette {
  bg: string
  panel: string
  raised: string
  border: string
  text: string
  dim: string
  faint: string
  accent: string
  secondary: string
  glow: string
  bars: string[]
  /** Hard drop-shadow colour for styles with a shadow offset. */
  shadow?: string
  /** Multiplied over cover art to match a limited-colour display. */
  coverTint?: string
}

export type WrapupColorTheme = 'default' | 'ocean' | 'forest' | 'sunset' | 'violet' | 'ps1' | 'ps2' | 'gameboy' | 'gba' | 'n64' | 'xbox' | 'switch'

type IconSet = 'none' | 'ps1' | 'ps2' | 'gb' | 'gba' | 'n64' | 'xbox' | 'switch'
type Backdrop = 'glow' | 'lcd' | 'grid' | 'pillars' | 'dots' | 'diagonal' | 'orb' | 'joycon'

/** Everything about a theme that isn't colour: fonts, shape language, icons and background. */
interface Style {
  display: string
  body: string
  /** Fonts can differ a lot in width; this keeps display text inside its layout. */
  displayScale: number
  /** Set when the display font only ships a single weight. */
  displayWeight?: number
  fonts: string[]
  panelR: number
  coverR: number
  barH: number
  barR: number
  chartR: number
  /** Width of each block when bars are drawn segmented; 0 for solid bars. */
  segment: number
  borderW: number
  shadow: number
  edgeGlow: boolean
  icons: IconSet
  backdrop: Backdrop
  /** Whether platform bars keep their brand colours instead of the theme's. */
  platformColors: boolean
}

interface ThemeDef {
  label: string
  style: Style
  dark: Palette
  light: Palette
}

const SYSTEM_BODY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
const SPACE_GROTESK = '"Space Grotesk", system-ui, sans-serif'

const MODERN: Style = {
  display: SPACE_GROTESK,
  body: SYSTEM_BODY,
  displayScale: 1,
  fonts: [`600 22px ${SPACE_GROTESK}`, `700 22px ${SPACE_GROTESK}`],
  panelR: 18,
  coverR: 8,
  barH: 9,
  barR: 4.5,
  chartR: 6,
  segment: 0,
  borderW: 1,
  shadow: 0,
  edgeGlow: false,
  icons: 'none',
  backdrop: 'glow',
  platformColors: true,
}

const PIXELIFY = '"Pixelify Sans", monospace'
const ORBITRON = '"Orbitron", system-ui, sans-serif'
const RUSSO = '"Russo One", system-ui, sans-serif'
const LILITA = '"Lilita One", system-ui, sans-serif'

const PS1_STYLE: Style = {
  ...MODERN,
  display: RUSSO,
  displayScale: 0.92,
  displayWeight: 400,
  fonts: [`400 22px ${RUSSO}`],
  panelR: 3,
  coverR: 2,
  barH: 10,
  barR: 2,
  chartR: 2,
  segment: 10,
  borderW: 2,
  shadow: 4,
  icons: 'ps1',
  backdrop: 'grid',
  platformColors: false,
}

const PS2_STYLE: Style = {
  ...MODERN,
  display: ORBITRON,
  displayScale: 0.82,
  fonts: [`600 22px ${ORBITRON}`, `700 22px ${ORBITRON}`],
  panelR: 8,
  coverR: 4,
  barH: 8,
  barR: 4,
  chartR: 3,
  edgeGlow: true,
  icons: 'ps2',
  backdrop: 'pillars',
  platformColors: false,
}

const GB_STYLE: Style = {
  ...MODERN,
  display: PIXELIFY,
  body: PIXELIFY,
  fonts: [`400 16px ${PIXELIFY}`, `600 16px ${PIXELIFY}`, `700 16px ${PIXELIFY}`],
  panelR: 0,
  coverR: 0,
  barH: 12,
  barR: 0,
  chartR: 0,
  segment: 8,
  borderW: 3,
  shadow: 5,
  icons: 'gb',
  backdrop: 'lcd',
  platformColors: false,
}

const N64_STYLE: Style = {
  ...MODERN,
  display: LILITA,
  displayScale: 1.05,
  displayWeight: 400,
  fonts: [`400 22px ${LILITA}`],
  panelR: 26,
  coverR: 12,
  barH: 12,
  barR: 6,
  chartR: 8,
  borderW: 3,
  shadow: 6,
  icons: 'n64',
  backdrop: 'dots',
  platformColors: false,
}

const EXO = '"Exo 2", system-ui, sans-serif'
const RAJDHANI = '"Rajdhani", system-ui, sans-serif'

const GBA_STYLE: Style = {
  ...MODERN,
  display: EXO,
  displayScale: 0.95,
  fonts: [`600 22px ${EXO}`, `700 22px ${EXO}`],
  panelR: 22,
  coverR: 10,
  barH: 12,
  barR: 6,
  chartR: 8,
  borderW: 2,
  icons: 'gba',
  backdrop: 'diagonal',
  platformColors: false,
}

const NUNITO = '"Nunito", system-ui, sans-serif'

const SWITCH_STYLE: Style = {
  ...MODERN,
  display: NUNITO,
  displayScale: 1,
  fonts: [`700 22px ${NUNITO}`, `800 22px ${NUNITO}`],
  panelR: 16,
  coverR: 8,
  barH: 10,
  barR: 5,
  chartR: 7,
  borderW: 1,
  icons: 'switch',
  backdrop: 'joycon',
  platformColors: false,
}

const XBOX_STYLE: Style = {
  ...MODERN,
  display: RAJDHANI,
  displayScale: 1.12,
  fonts: [`600 22px ${RAJDHANI}`, `700 22px ${RAJDHANI}`],
  panelR: 14,
  coverR: 6,
  barH: 10,
  barR: 3,
  chartR: 4,
  edgeGlow: true,
  icons: 'xbox',
  backdrop: 'orb',
  platformColors: false,
}

const BAR_FILLER_DARK = ['#10b981', '#ec4899', '#06b6d4', '#3b82f6', '#ef4444']
const BAR_FILLER_LIGHT = ['#1f8f4e', '#d6336c', '#0891b2', '#2563eb', '#d63c45']

// Leads with the theme's own colours, then pads with generic category colours.
const bars = (accent: string, secondary: string, light: boolean) =>
  [accent, secondary, ...(light ? BAR_FILLER_LIGHT : BAR_FILLER_DARK)]

// The default theme mirrors the app's dark/light --c-* tokens (see index.css).
const THEMES: Record<WrapupColorTheme, ThemeDef> = {
  default: {
    label: 'Default',
    style: MODERN,
    dark: {
      bg: '#11151c',
      panel: '#1b212c',
      raised: '#232b38',
      border: '#2c3442',
      text: '#eef1f6',
      dim: '#9aa3b2',
      faint: '#5d6675',
      accent: '#f2a541',
      secondary: '#8b7cf0',
      glow: 'rgba(242,165,65,0.20)',
      bars: ['#f2a541', '#8b7cf0', '#ec4899', '#10b981', '#06b6d4', '#3b82f6', '#ef4444'],
    },
    light: {
      bg: '#f3f5f9',
      panel: '#ffffff',
      raised: '#eef1f6',
      border: '#d3d9e3',
      text: '#1c2330',
      dim: '#566072',
      faint: '#8a93a3',
      accent: '#b86e00',
      secondary: '#6552cc',
      glow: 'rgba(184,110,0,0.12)',
      bars: ['#d98a12', '#6552cc', '#d6336c', '#1f8f4e', '#0891b2', '#2563eb', '#d63c45'],
    },
  },
  ocean: {
    label: 'Ocean',
    style: MODERN,
    dark: {
      bg: '#0e1a24',
      panel: '#15242f',
      raised: '#1c303d',
      border: '#26404f',
      text: '#e8f2f7',
      dim: '#94aebd',
      faint: '#58737f',
      accent: '#38bdf8',
      secondary: '#2dd4bf',
      glow: 'rgba(56,189,248,0.20)',
      bars: bars('#38bdf8', '#2dd4bf', false),
    },
    light: {
      bg: '#eef6fa',
      panel: '#ffffff',
      raised: '#e4eff5',
      border: '#c5dbe6',
      text: '#12293a',
      dim: '#4a6477',
      faint: '#85a0b0',
      accent: '#0369a1',
      secondary: '#0f766e',
      glow: 'rgba(3,105,161,0.12)',
      bars: bars('#0369a1', '#0f766e', true),
    },
  },
  forest: {
    label: 'Forest',
    style: MODERN,
    dark: {
      bg: '#111a14',
      panel: '#1a261e',
      raised: '#223128',
      border: '#2d4035',
      text: '#ecf4ee',
      dim: '#9bb3a2',
      faint: '#5f776a',
      accent: '#84cc16',
      secondary: '#34d399',
      glow: 'rgba(132,204,22,0.18)',
      bars: bars('#84cc16', '#34d399', false),
    },
    light: {
      bg: '#f1f6f1',
      panel: '#ffffff',
      raised: '#e7f0e8',
      border: '#cfdfd2',
      text: '#18281d',
      dim: '#506656',
      faint: '#86a08d',
      accent: '#4d7c0f',
      secondary: '#047857',
      glow: 'rgba(77,124,15,0.12)',
      bars: bars('#4d7c0f', '#047857', true),
    },
  },
  sunset: {
    label: 'Sunset',
    style: MODERN,
    dark: {
      bg: '#1a1214',
      panel: '#261a1d',
      raised: '#322226',
      border: '#47303a',
      text: '#f8eef0',
      dim: '#b89aa2',
      faint: '#7d6068',
      accent: '#fb7185',
      secondary: '#fb923c',
      glow: 'rgba(251,113,133,0.20)',
      bars: bars('#fb7185', '#fb923c', false),
    },
    light: {
      bg: '#fbf3f1',
      panel: '#ffffff',
      raised: '#f7e8e5',
      border: '#ecd0cc',
      text: '#2b1618',
      dim: '#6d4a50',
      faint: '#a58489',
      accent: '#be123c',
      secondary: '#c2410c',
      glow: 'rgba(190,18,60,0.12)',
      bars: bars('#be123c', '#c2410c', true),
    },
  },
  violet: {
    label: 'Violet',
    style: MODERN,
    dark: {
      bg: '#140f20',
      panel: '#1e1730',
      raised: '#281f3f',
      border: '#38295a',
      text: '#f3eefc',
      dim: '#a99cc6',
      faint: '#6c5f8a',
      accent: '#c084fc',
      secondary: '#f472b6',
      glow: 'rgba(192,132,252,0.22)',
      bars: bars('#c084fc', '#f472b6', false),
    },
    light: {
      bg: '#f6f2fc',
      panel: '#ffffff',
      raised: '#eee6fa',
      border: '#d9cdee',
      text: '#241a38',
      dim: '#5d4f7a',
      faint: '#9488ad',
      accent: '#7e22ce',
      secondary: '#be185d',
      glow: 'rgba(126,34,206,0.12)',
      bars: bars('#7e22ce', '#be185d', true),
    },
  },
  ps1: {
    label: 'PlayStation 1',
    style: PS1_STYLE,
    dark: {
      bg: '#15161a',
      panel: '#202228',
      raised: '#2b2e36',
      border: '#3b3f4a',
      text: '#e9e9ee',
      dim: '#a3a6b0',
      faint: '#6a6e7a',
      accent: '#5b9bf5',
      secondary: '#e5605a',
      glow: 'rgba(91,155,245,0.12)',
      shadow: 'rgba(0,0,0,0.55)',
      bars: ['#3fbf86', '#e5605a', '#5b9bf5', '#dd78b0', '#e0a83a', '#9a9fb0', '#9d7dff'],
    },
    light: {
      bg: '#d9dadf',
      panel: '#ececf0',
      raised: '#c9cbd2',
      border: '#8f93a0',
      text: '#1b1d24',
      dim: '#4a4e5a',
      faint: '#7a7e8a',
      accent: '#2457c5',
      secondary: '#c8362e',
      glow: 'rgba(36,87,197,0.08)',
      shadow: 'rgba(40,44,60,0.35)',
      bars: ['#1f9a63', '#d9423a', '#2f66d0', '#c75592', '#c98f12', '#6a6e7a', '#7a4fe0'],
    },
  },
  ps2: {
    label: 'PlayStation 2',
    style: PS2_STYLE,
    dark: {
      bg: '#04060e',
      panel: '#0a1124',
      raised: '#121c3a',
      border: '#25479a',
      text: '#e8eeff',
      dim: '#8fa3d6',
      faint: '#52638f',
      accent: '#4d8dff',
      secondary: '#9ec5ff',
      glow: 'rgba(77,141,255,0.22)',
      bars: ['#4d8dff', '#9ec5ff', '#2dd4ee', '#7c6cf0', '#e8eeff', '#3b5bdb', '#ff5d73'],
    },
    light: {
      bg: '#e6ecf7',
      panel: '#ffffff',
      raised: '#dbe3f3',
      border: '#a9bce3',
      text: '#0b1630',
      dim: '#43557f',
      faint: '#8190b3',
      accent: '#1d4ed8',
      secondary: '#4f7bd9',
      glow: 'rgba(29,78,216,0.12)',
      bars: ['#1d4ed8', '#4f7bd9', '#0891b2', '#6552cc', '#0b1630', '#2f4fa8', '#d63c45'],
    },
  },
  gameboy: {
    label: 'Game Boy',
    style: GB_STYLE,
    // Classic DMG greens; dark mode inverts the same four shades.
    dark: {
      bg: '#0f380f',
      panel: '#306230',
      raised: '#0f380f',
      border: '#9bbc0f',
      text: '#c9e04a',
      dim: '#9bbc0f',
      faint: '#8bac0f',
      accent: '#d6ed5a',
      secondary: '#9bbc0f',
      glow: 'rgba(0,0,0,0)',
      shadow: '#081f08',
      coverTint: '#b8d84a',
      bars: ['#d6ed5a', '#9bbc0f', '#c9e04a', '#8bac0f'],
    },
    light: {
      bg: '#8bac0f',
      panel: '#9bbc0f',
      raised: '#8bac0f',
      border: '#0f380f',
      text: '#0f380f',
      dim: '#306230',
      faint: '#306230',
      accent: '#0f380f',
      secondary: '#306230',
      glow: 'rgba(0,0,0,0)',
      shadow: '#306230',
      coverTint: '#9bbc0f',
      bars: ['#0f380f', '#306230', '#0f380f', '#306230'],
    },
  },
  n64: {
    label: 'Nintendo 64',
    style: N64_STYLE,
    dark: {
      bg: '#17171f',
      panel: '#22222d',
      raised: '#2d2d3a',
      border: '#4a4a5e',
      text: '#f4f4f8',
      dim: '#a9a9bb',
      faint: '#6e6e82',
      accent: '#ffd21f',
      secondary: '#3a8bff',
      glow: 'rgba(255,210,31,0.12)',
      shadow: 'rgba(0,0,0,0.6)',
      bars: ['#ff4b4b', '#2fcf6b', '#3a8bff', '#ffd21f', '#b084ff', '#ff8a3d', '#27d3e6'],
    },
    light: {
      bg: '#e6e6ec',
      panel: '#f8f8fa',
      raised: '#dcdce3',
      border: '#a9a9bb',
      text: '#1a1a24',
      dim: '#52526a',
      faint: '#8a8aa0',
      accent: '#c28a00',
      secondary: '#1f6fd6',
      glow: 'rgba(194,138,0,0.10)',
      shadow: 'rgba(30,30,50,0.30)',
      bars: ['#d62828', '#12994b', '#1f6fd6', '#c28a00', '#7b4fd6', '#d9661f', '#0f9fb3'],
    },
  },
  gba: {
    label: 'Game Boy Advance',
    style: GBA_STYLE,
    // Dark mode is the classic indigo shell; light mode is the Arctic white one.
    dark: {
      bg: '#120f2b',
      panel: '#1c1744',
      raised: '#272058',
      border: '#3a3187',
      text: '#eeeaff',
      dim: '#a69fdc',
      faint: '#6a62a8',
      accent: '#9a8cff',
      secondary: '#ff7ad9',
      glow: 'rgba(154,140,255,0.24)',
      bars: ['#9a8cff', '#ff7ad9', '#5ad1ff', '#ffd166', '#7be0a6', '#ff8a6a', '#c9b8ff'],
    },
    light: {
      bg: '#eceef6',
      panel: '#ffffff',
      raised: '#e0e3f1',
      border: '#b9bedd',
      text: '#1a1840',
      dim: '#4d5080',
      faint: '#8c90b6',
      accent: '#4b3fc7',
      secondary: '#c2308f',
      glow: 'rgba(75,63,199,0.12)',
      bars: ['#4b3fc7', '#c2308f', '#0e8fbf', '#b8860b', '#1f8f4e', '#d9541f', '#7a68e0'],
    },
  },
  xbox: {
    label: 'Xbox',
    style: XBOX_STYLE,
    dark: {
      bg: '#080d08',
      panel: '#111a11',
      raised: '#1b261b',
      border: '#2c5a2c',
      text: '#ecf5ec',
      dim: '#98b398',
      faint: '#5d775d',
      accent: '#6fe51b',
      secondary: '#2fa32f',
      glow: 'rgba(111,229,27,0.20)',
      bars: ['#6fe51b', '#ff4b4b', '#3b9dff', '#ffd21f', '#b084ff', '#ff8a3d', '#27d3e6'],
    },
    light: {
      bg: '#eef3ee',
      panel: '#ffffff',
      raised: '#e1eae1',
      border: '#bcd0bc',
      text: '#101a10',
      dim: '#455a45',
      faint: '#87a087',
      accent: '#107c10',
      secondary: '#3f8f2a',
      glow: 'rgba(16,124,16,0.12)',
      bars: ['#107c10', '#d62828', '#1f6fd6', '#c28a00', '#7b4fd6', '#d9661f', '#0f9fb3'],
    },
  },
  switch: {
    label: 'Nintendo Switch',
    style: SWITCH_STYLE,
    dark: {
      bg: '#1b1b1d',
      panel: '#2b2b2e',
      raised: '#38383c',
      border: '#47474c',
      text: '#f2f2f2',
      dim: '#a8a8ae',
      faint: '#6e6e75',
      accent: '#ff4554',
      secondary: '#00c3e3',
      glow: 'rgba(0,0,0,0)',
      bars: ['#ff4554', '#00c3e3', '#ffd21f', '#7be04a', '#b084ff', '#ff8a3d', '#f472b6'],
    },
    light: {
      bg: '#ebebed',
      panel: '#ffffff',
      raised: '#e0e0e3',
      border: '#cfcfd4',
      text: '#232326',
      dim: '#5c5c63',
      faint: '#94949b',
      accent: '#e60012',
      secondary: '#0094c8',
      glow: 'rgba(0,0,0,0)',
      bars: ['#e60012', '#0094c8', '#c28a00', '#2f9e44', '#7b4fd6', '#d9661f', '#d6336c'],
    },
  },
}

export const WRAPUP_COLOR_THEMES = (Object.keys(THEMES) as WrapupColorTheme[]).map((id) => ({ id, label: THEMES[id].label }))

// Set once per render; every drawing helper reads the active palette and style.
let C = THEMES.default.dark
let S = MODERN
let PALETTE = C.bars
let markerCount = 0
const W = 1080
const PAD = 56
const CW = W - PAD * 2
const GAP = 24
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTH_ABBR = MONTH_NAMES.map((m) => m.slice(0, 3))
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MAX_SPLIT_COVERS = 4

type Ctx = CanvasRenderingContext2D
type Images = Map<string, HTMLImageElement | null>

interface Block {
  height: number
  draw: (ctx: Ctx, x: number, y: number, w: number, h: number) => void
}

// ---------- formatting ----------

const fmtHours = (minutes: number) => `${(minutes / 60).toFixed(1)}h`
const pct = (part: number, whole: number) => Math.round((part / whole) * 100)

function fmtDuration(minutes: number) {
  const rounded = Math.round(minutes)
  const h = Math.floor(rounded / 60)
  const m = rounded % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function fmtDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
}

// ---------- drawing primitives ----------

function setFont(ctx: Ctx, size: number, weight: number | string = 400, family = S.body) {
  const isDisplay = family === S.display
  const px = isDisplay ? size * S.displayScale : size
  const w = isDisplay && S.displayWeight ? S.displayWeight : weight
  ctx.font = `${w} ${px}px ${family}`
}

function fitText(ctx: Ctx, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}

interface TextOpts {
  size?: number
  weight?: number | string
  color?: string
  align?: CanvasTextAlign
  display?: boolean
  maxWidth?: number
}

function text(ctx: Ctx, str: string, x: number, y: number, opts: TextOpts = {}) {
  setFont(ctx, opts.size ?? 16, opts.weight ?? 400, opts.display ? S.display : S.body)
  ctx.fillStyle = opts.color ?? C.text
  ctx.textAlign = opts.align ?? 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(opts.maxWidth ? fitText(ctx, str, opts.maxWidth) : str, x, y)
}

function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

const MARKER_W = 28

/** One of the four PlayStation face-button symbols, centred on (cx, cy). */
function psSymbol(ctx: Ctx, kind: number, cx: number, cy: number, r: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineWidth = Math.max(2, r * 0.3)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  if (kind === 0) {
    ctx.moveTo(cx, cy - r)
    ctx.lineTo(cx + r * 0.95, cy + r * 0.75)
    ctx.lineTo(cx - r * 0.95, cy + r * 0.75)
    ctx.closePath()
  } else if (kind === 1) {
    ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2)
  } else if (kind === 2) {
    ctx.moveTo(cx - r * 0.8, cy - r * 0.8)
    ctx.lineTo(cx + r * 0.8, cy + r * 0.8)
    ctx.moveTo(cx + r * 0.8, cy - r * 0.8)
    ctx.lineTo(cx - r * 0.8, cy + r * 0.8)
  } else {
    ctx.rect(cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6)
  }
  ctx.stroke()
}

function dot(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
}

function diamond(ctx: Ctx, cx: number, cy: number, r: number, color: string) {
  ctx.beginPath()
  ctx.moveTo(cx, cy - r)
  ctx.lineTo(cx + r, cy)
  ctx.lineTo(cx, cy + r)
  ctx.lineTo(cx - r, cy)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

/** Pixel-style plus, like a D-pad. `unit` is the size of one block. */
function dpad(ctx: Ctx, cx: number, cy: number, unit: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(cx - unit / 2, cy - unit * 1.5, unit, unit * 3)
  ctx.fillRect(cx - unit * 1.5, cy - unit / 2, unit * 3, unit)
}

function pill(ctx: Ctx, cx: number, cy: number, w: number, h: number, color: string) {
  rrect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2)
  ctx.fillStyle = color
  ctx.fill()
}

const XBOX_BUTTONS = ['A', 'B', 'X', 'Y']

/** A Joy-Con: tall rounded body with the outer edge curved more than the inner one. */
function joycon(ctx: Ctx, x: number, y: number, w: number, h: number, left: boolean, color: string, stickY: number) {
  const big = w / 2
  const small = Math.min(3, w / 4)
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, left ? [big, small, small, big] : [small, big, big, small])
  ctx.fillStyle = color
  ctx.fill()
  dot(ctx, x + w / 2, y + stickY, w * 0.2, 'rgba(255,255,255,0.85)')
}

/** An Xbox face button: a coloured disc with its letter. */
function xboxButton(ctx: Ctx, kind: number, cx: number, cy: number, r: number) {
  dot(ctx, cx, cy, r, C.bars[kind])
  ctx.font = `700 ${Math.round(r * 1.15)}px ${S.display}`
  ctx.fillStyle = '#0b130b'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(XBOX_BUTTONS[kind], cx, cy + 1)
  ctx.textBaseline = 'alphabetic'
}

/** Small icon drawn beside panel titles; the index lets each panel pick a different one. */
function drawMarker(ctx: Ctx, cx: number, cy: number, index: number) {
  const b = C.bars
  switch (S.icons) {
    case 'ps1': psSymbol(ctx, index % 4, cx, cy, 8, b[index % 4]); break
    case 'ps2': diamond(ctx, cx, cy, 8, C.accent); break
    case 'gb': dpad(ctx, cx, cy, 5, C.accent); break
    case 'n64': dot(ctx, cx, cy, 8, b[index % 4]); break
    case 'gba': pill(ctx, cx, cy, 20, 10, index % 2 === 0 ? C.accent : C.secondary); break
    case 'xbox': xboxButton(ctx, index % 4, cx, cy, 9); break
    case 'switch':
      joycon(ctx, cx - 11, cy - 9, 10, 18, true, b[0], 6)
      joycon(ctx, cx + 1, cy - 9, 10, 18, false, b[1], 12)
      break
  }
}

/** Larger emblem in the top-right of the header. */
function drawEmblem(ctx: Ctx, right: number, y: number) {
  const b = C.bars
  switch (S.icons) {
    case 'ps1': {
      const cx = right - 26
      const cy = y + 30
      psSymbol(ctx, 0, cx, cy - 18, 9, b[0])
      psSymbol(ctx, 1, cx + 18, cy, 9, b[1])
      psSymbol(ctx, 2, cx, cy + 18, 9, b[2])
      psSymbol(ctx, 3, cx - 18, cy, 9, b[3])
      break
    }
    case 'ps2': {
      const heights = [26, 44, 34]
      heights.forEach((h, i) => {
        ctx.fillStyle = i === 1 ? C.accent : C.secondary
        ctx.fillRect(right - 40 + i * 14, y + 52 - h, 8, h)
      })
      break
    }
    case 'gb': {
      dpad(ctx, right - 62, y + 28, 11, C.accent)
      dot(ctx, right - 22, y + 38, 10, C.accent)
      dot(ctx, right - 2, y + 20, 10, C.accent)
      break
    }
    case 'n64': {
      const cx = right - 28
      const cy = y + 28
      dot(ctx, cx, cy - 18, 9, b[3])
      dot(ctx, cx + 18, cy, 9, b[2])
      dot(ctx, cx, cy + 18, 9, b[1])
      dot(ctx, cx - 18, cy, 9, b[0])
      break
    }
    case 'gba': {
      pill(ctx, right - 66, y + 10, 36, 12, C.secondary)
      pill(ctx, right - 18, y + 10, 36, 12, C.secondary)
      dot(ctx, right - 22, y + 36, 11, C.accent)
      dot(ctx, right - 52, y + 42, 11, C.accent)
      break
    }
    case 'xbox': {
      const cx = right - 30
      const cy = y + 30
      xboxButton(ctx, 3, cx, cy - 21, 11)
      xboxButton(ctx, 2, cx - 21, cy, 11)
      xboxButton(ctx, 1, cx + 21, cy, 11)
      xboxButton(ctx, 0, cx, cy + 21, 11)
      break
    }
    case 'switch': {
      joycon(ctx, right - 52, y + 4, 24, 50, true, b[0], 14)
      joycon(ctx, right - 26, y + 4, 24, 50, false, b[1], 36)
      break
    }
    default:
      rrect(ctx, right - 14, y + 12, 14, 14, 3)
      ctx.fillStyle = C.accent
      ctx.fill()
  }
}

function panel(ctx: Ctx, x: number, y: number, w: number, h: number, title?: string) {
  if (S.shadow) {
    rrect(ctx, x + S.shadow, y + S.shadow, w, h, S.panelR)
    ctx.fillStyle = C.shadow ?? 'rgba(0,0,0,0.35)'
    ctx.fill()
  }
  rrect(ctx, x, y, w, h, S.panelR)
  ctx.fillStyle = C.panel
  ctx.fill()
  ctx.strokeStyle = C.border
  ctx.lineWidth = S.borderW
  if (S.edgeGlow) {
    ctx.save()
    ctx.shadowColor = C.accent
    ctx.shadowBlur = 14
    ctx.stroke()
    ctx.restore()
  }
  ctx.stroke()
  if (title) {
    let tx = x + 24
    if (S.icons !== 'none') {
      drawMarker(ctx, tx + 9, y + 33, markerCount++)
      tx += MARKER_W
    }
    text(ctx, title, tx, y + 40, { size: 22, weight: 600, display: true })
  }
}

/** Draws a track plus fill; segmented styles render as blocks instead of a smooth bar. */
function progressBar(ctx: Ctx, x: number, y: number, w: number, h: number, fillW: number, color: string) {
  if (S.segment > 0) {
    const step = S.segment + 2
    const count = Math.max(1, Math.floor((w + 2) / step))
    const filled = fillW > 0 ? Math.max(1, Math.round((count * fillW) / w)) : 0
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i < filled ? color : C.raised
      ctx.fillRect(x + i * step, y, S.segment, h)
    }
    return
  }
  const r = Math.min(S.barR, h / 2)
  rrect(ctx, x, y, w, h, r)
  ctx.fillStyle = C.raised
  ctx.fill()
  if (fillW > 0) {
    rrect(ctx, x, y, Math.max(h, fillW), h, r)
    ctx.fillStyle = color
    ctx.fill()
  }
}

function drawImageCover(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  if (C.coverTint) {
    ctx.save()
    ctx.filter = 'grayscale(1) contrast(1.15)'
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = C.coverTint
    ctx.fillRect(x, y, w, h)
    ctx.restore()
    return
  }
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
}

function drawCover(ctx: Ctx, images: Images, cover: string | null, title: string, x: number, y: number, w: number, h: number, r = S.coverR) {
  const img = cover ? images.get(cover) : null
  ctx.save()
  rrect(ctx, x, y, w, h, r)
  ctx.clip()
  if (img) {
    drawImageCover(ctx, img, x, y, w, h)
  } else {
    ctx.fillStyle = C.raised
    ctx.fillRect(x, y, w, h)
    text(ctx, title.trim().slice(0, 2).toUpperCase(), x + w / 2, y + h / 2 + 7, { size: Math.min(22, w / 2.2), weight: 700, color: C.faint, align: 'center', display: true })
  }
  ctx.restore()
  rrect(ctx, x, y, w, h, r)
  ctx.strokeStyle = S.borderW > 1 ? C.border : 'rgba(128,128,128,0.25)'
  ctx.lineWidth = Math.min(S.borderW, 2)
  ctx.stroke()
}

// ---------- image loading ----------

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    const timer = setTimeout(() => resolve(null), 15000)
    img.onload = () => { clearTimeout(timer); resolve(img) }
    img.onerror = () => { clearTimeout(timer); resolve(null) }
    img.src = url
  })
}

async function loadImages(urls: string[]): Promise<Images> {
  const unique = Array.from(new Set(urls))
  const loaded = await Promise.all(unique.map(loadImage))
  return new Map(unique.map((u, i) => [u, loaded[i]]))
}

async function loadFonts() {
  try {
    await Promise.all(S.fonts.map((f) => document.fonts.load(f)))
  } catch {
    // Fall back to system fonts.
  }
}

// ---------- blocks ----------

interface Kpi { label: string; value: string; sub?: string }

const KPI_H = 116
const KPI_GAP = 16

function kpiBlock(kpis: Kpi[]): Block {
  const rows = Math.ceil(kpis.length / 4)
  return {
    height: rows * KPI_H + (rows - 1) * KPI_GAP,
    draw(ctx, x, y, w) {
      const cardW = (w - KPI_GAP * 3) / 4
      kpis.forEach((k, i) => {
        const cx = x + (i % 4) * (cardW + KPI_GAP)
        const cy = y + Math.floor(i / 4) * (KPI_H + KPI_GAP)
        panel(ctx, cx, cy, cardW, KPI_H)
        text(ctx, k.label.toUpperCase(), cx + 18, cy + 30, { size: 12, weight: 700, color: C.dim })
        text(ctx, k.value, cx + 18, cy + 70, { size: 36, weight: 700, color: PALETTE[i % 4], display: true, maxWidth: cardW - 36 })
        if (k.sub) text(ctx, k.sub, cx + 18, cy + 96, { size: 13, color: C.faint, maxWidth: cardW - 36 })
      })
    },
  }
}

interface GamesOpts { title: string; ranked: boolean; regular: { cw: number; ch: number; rowH: number } }

const HERO = { cw: 96, ch: 128, rowH: 156 }

function gamesBlock(games: GameStat[], images: Images, opts: GamesOpts): Block {
  const { regular } = opts
  const height = games.length === 0
    ? 64 + 60 + 8
    : 64 + HERO.rowH + (games.length - 1) * regular.rowH + 16
  return {
    height,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, opts.title)
      if (games.length === 0) {
        text(ctx, 'No games played', x + 24, y + 96, { color: C.dim })
        return
      }
      const max = games[0].minutes || 1
      let ry = y + 64
      games.forEach((g, i) => {
        const hero = i === 0
        const spec = hero ? HERO : regular
        const rankW = opts.ranked ? 56 : 0
        const coverX = x + 24 + rankW
        const coverY = ry + (spec.rowH - spec.ch) / 2
        const textX = coverX + spec.cw + 20
        const rightX = x + w - 24
        const color = hero ? C.accent : C.text

        if (i > 0) {
          ctx.fillStyle = C.border
          ctx.fillRect(x + 24, ry, w - 48, 1)
        }
        if (opts.ranked) {
          text(ctx, `#${i + 1}`, x + 24, ry + spec.rowH / 2 + 8, { size: hero ? 28 : 20, weight: 700, color: hero ? C.accent : C.faint, display: true })
        }
        drawCover(ctx, images, g.cover, g.title, coverX, coverY, spec.cw, spec.ch)

        const hoursText = fmtHours(g.minutes)
        setFont(ctx, hero ? 32 : 22, 700, S.display)
        const hoursW = ctx.measureText(hoursText).width
        const titleMax = rightX - textX - hoursW - 24
        const titleY = coverY + (hero ? 40 : 24)
        text(ctx, g.title, textX, titleY, { size: hero ? 28 : 20, weight: 600, display: true, maxWidth: titleMax })
        text(ctx, hoursText, rightX, titleY, { size: hero ? 32 : 22, weight: 700, display: true, color, align: 'right' })
        text(ctx, `${g.sessions} session${g.sessions === 1 ? '' : 's'} · ${fmtDuration(g.minutes)}`, textX, titleY + (hero ? 28 : 22), { size: 14, color: C.dim })

        const barH = S.barH - 1
        progressBar(ctx, textX, coverY + spec.ch - barH - 2, rightX - textX, barH, ((rightX - textX) * g.minutes) / max, hero ? C.accent : C.secondary)
        ry += spec.rowH
      })
    },
  }
}

/** Keeps the top entries and folds the remainder into a single "Other" slice. */
function limitSlices(items: Slice[], max: number): Slice[] {
  if (items.length <= max) return items
  const head = items.slice(0, max - 1)
  const rest = items.slice(max - 1)
  return [...head, {
    name: 'Other',
    minutes: rest.reduce((s, i) => s + i.minutes, 0),
    sessions: rest.reduce((s, i) => s + i.sessions, 0),
  }]
}

const BAR_ROW = 46

function barsHeight(n: number) {
  return Math.max(1, n) * BAR_ROW
}

type ColorFor = (item: Slice, index: number) => string

const defaultColor: ColorFor = (_item, i) => PALETTE[i % PALETTE.length]

const platformBarColor: ColorFor = (item, i) =>
  S.platformColors ? (platformColor(item.name) ?? CHART_COLORS[i % CHART_COLORS.length]) : PALETTE[i % PALETTE.length]

function drawBars(ctx: Ctx, x: number, y: number, w: number, items: Slice[], total: number, colorFor: ColorFor = defaultColor) {
  if (items.length === 0) {
    text(ctx, 'No data', x, y + 24, { color: C.dim })
    return
  }
  const max = Math.max(...items.map((i) => i.minutes), 1)
  items.forEach((item, i) => {
    const ry = y + i * BAR_ROW
    const pct = total > 0 ? Math.round((item.minutes / total) * 100) : 0
    const right = `${fmtHours(item.minutes)} · ${pct}%`
    setFont(ctx, 15, 600)
    const rightW = ctx.measureText(right).width
    text(ctx, item.name, x, ry + 18, { size: 16, weight: 600, maxWidth: w - rightW - 16 })
    text(ctx, right, x + w, ry + 18, { size: 15, weight: 600, color: C.dim, align: 'right' })
    progressBar(ctx, x, ry + 26, w, S.barH, item.minutes > 0 ? (w * item.minutes) / max : 0, colorFor(item, i))
  })
}

interface BreakdownOpts { maxItems?: number; fold?: boolean; colorFor?: ColorFor }

function breakdownBlock(title: string, items: Slice[], total: number, opts: BreakdownOpts = {}): Block {
  const { maxItems = 6, fold = true, colorFor } = opts
  const shown = fold ? limitSlices(items, maxItems) : items.slice(0, maxItems)
  return {
    height: 64 + barsHeight(shown.length) + 16,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, title)
      drawBars(ctx, x + 24, y + 64, w - 48, shown, total, colorFor)
    },
  }
}

const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

function weekdayBlock(stats: WrapupStats): Block {
  const items: Slice[] = stats.weekdayMinutes.map((minutes, i) => ({ name: WEEKDAY_NAMES[i], minutes, sessions: 0 }))
  const busiest = Math.max(...stats.weekdayMinutes)
  return breakdownBlock('Playtime by Weekday', items, stats.totalMinutes, {
    maxItems: 7,
    fold: false,
    colorFor: (item) => (item.minutes === busiest && busiest > 0 ? C.accent : C.secondary),
  })
}

function playedWithSummary(ctx: Ctx, x: number, y: number, w: number, stats: WrapupStats) {
  const pct = stats.totalMinutes > 0 ? Math.round((stats.withOthersMinutes / stats.totalMinutes) * 100) : 0
  text(ctx, `${pct}%`, x, y + 34, { size: 36, weight: 700, color: C.accent, display: true })
  setFont(ctx, 36, 700, S.display)
  const pctW = ctx.measureText(`${pct}%`).width
  text(ctx, 'of playtime with others', x + pctW + 12, y + 22, { size: 15, weight: 600, maxWidth: w - pctW - 12 })
  text(ctx, `${stats.withOthersSessions} session${stats.withOthersSessions === 1 ? '' : 's'} · ${fmtHours(stats.withOthersMinutes)}`, x + pctW + 12, y + 42, { size: 14, color: C.dim, maxWidth: w - pctW - 12 })
}

const SUMMARY_H = 64

function playedWithBlock(stats: WrapupStats, maxPlayers = 5): Block {
  const shown = stats.players.slice(0, maxPlayers)
  const hasOthers = stats.withOthersSessions > 0
  return {
    height: 64 + (hasOthers ? SUMMARY_H + barsHeight(shown.length) : 40) + 16,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, 'Played With')
      if (!hasOthers) {
        text(ctx, 'All solo this period', x + 24, y + 96, { color: C.dim })
        return
      }
      playedWithSummary(ctx, x + 24, y + 64, w - 48, stats)
      drawBars(ctx, x + 24, y + 64 + SUMMARY_H, w - 48, shown, stats.totalMinutes)
    },
  }
}

function monthlyChartBlock(stats: WrapupStats): Block {
  const chartH = 190
  return {
    height: 64 + chartH + 52,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, 'Playtime by Month')
      const innerX = x + 24
      const innerW = w - 48
      const slot = innerW / 12
      const barW = slot * 0.62
      const base = y + 64 + chartH
      const max = Math.max(...stats.monthlyMinutes, 1)
      const busiest = stats.busiestMonth?.month ?? 0
      stats.monthlyMinutes.forEach((m, i) => {
        const bx = innerX + i * slot + (slot - barW) / 2
        const bh = m > 0 ? Math.max(6, ((chartH - 28) * m) / max) : 0
        if (bh > 0) {
          rrect(ctx, bx, base - bh, barW, bh, Math.min(S.chartR, barW / 2))
          ctx.fillStyle = i + 1 === busiest ? C.accent : C.secondary
          ctx.fill()
          text(ctx, String(Math.round(m / 60)), bx + barW / 2, base - bh - 8, { size: 14, weight: 700, color: C.dim, align: 'center' })
        } else {
          ctx.fillStyle = C.raised
          ctx.fillRect(bx, base - 3, barW, 3)
        }
        text(ctx, MONTH_ABBR[i], bx + barW / 2, base + 26, { size: 14, weight: 600, color: C.dim, align: 'center' })
      })
      text(ctx, 'hours', x + w - 24, y + 40, { size: 13, color: C.faint, align: 'right' })
    },
  }
}

function drawCalendarCell(ctx: Ctx, images: Images, x: number, y: number, size: number, day: number, games: DayGame[] | undefined) {
  const r = S.coverR
  ctx.save()
  rrect(ctx, x, y, size, size, r)
  ctx.clip()
  ctx.fillStyle = C.raised
  ctx.fillRect(x, y, size, size)

  if (games && games.length > 0) {
    const shown = games.slice(0, MAX_SPLIT_COVERS)
    const half = size / 2
    const rects: [number, number, number, number][] =
      shown.length === 1 ? [[0, 0, size, size]]
        : shown.length === 2 ? [[0, 0, half, size], [half, 0, half, size]]
          : shown.length === 3 ? [[0, 0, half, size], [half, 0, half, half], [half, half, half, half]]
            : [[0, 0, half, half], [half, 0, half, half], [0, half, half, half], [half, half, half, half]]
    shown.forEach((g, i) => {
      const [dx, dy, dw, dh] = rects[i]
      const img = g.cover ? images.get(g.cover) : null
      ctx.save()
      ctx.beginPath()
      ctx.rect(x + dx, y + dy, dw, dh)
      ctx.clip()
      if (img) {
        drawImageCover(ctx, img, x + dx, y + dy, dw, dh)
      } else {
        ctx.fillStyle = C.border
        ctx.fillRect(x + dx, y + dy, dw, dh)
      }
      ctx.restore()
    })
    const grad = ctx.createLinearGradient(0, y + size * 0.4, 0, y + size)
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, 'rgba(0,0,0,0.75)')
    ctx.fillStyle = grad
    ctx.fillRect(x, y, size, size)
  }
  ctx.restore()

  const played = !!games && games.length > 0
  text(ctx, String(day), x + 6, y + size - 6, { size: 13, weight: 700, color: played ? '#fff' : C.faint })
  if (games && games.length > MAX_SPLIT_COVERS) {
    const label = `+${games.length - MAX_SPLIT_COVERS}`
    setFont(ctx, 11, 700)
    const bw = ctx.measureText(label).width + 10
    rrect(ctx, x + size - bw - 4, y + 4, bw, 17, Math.min(8, S.coverR))
    ctx.fillStyle = 'rgba(0,0,0,0.75)'
    ctx.fill()
    text(ctx, label, x + size - bw / 2 - 4, y + 16.5, { size: 11, weight: 700, color: '#fff', align: 'center' })
  }
}

const CALENDAR_W = 500
const CAL_GAP = 5
const calendarCell = (w: number) => (w - 48 - 6 * CAL_GAP) / 7

function calendarBlock(stats: WrapupStats, images: Images): Block {
  const month = stats.month ?? 1
  const gap = CAL_GAP
  const startCol = (new Date(stats.year, month - 1, 1).getDay() + 6) % 7
  const daysInMonth = new Date(stats.year, month, 0).getDate()
  const weeks = Math.ceil((startCol + daysInMonth) / 7)
  const WEEKDAY_H = 26
  return {
    height: 64 + WEEKDAY_H + weeks * (calendarCell(CALENDAR_W) + gap) + 12,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, 'Calendar')
      const size = calendarCell(w)
      const left = x + 24
      WEEKDAY_LETTERS.forEach((l, i) => {
        text(ctx, l, left + i * (size + gap) + size / 2, y + 64 + 14, { size: 13, weight: 700, color: C.faint, align: 'center' })
      })
      for (let d = 1; d <= daysInMonth; d++) {
        const idx = startCol + d - 1
        const cx = left + (idx % 7) * (size + gap)
        const cy = y + 64 + WEEKDAY_H + Math.floor(idx / 7) * (size + gap)
        const date = `${stats.year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`
        drawCalendarCell(ctx, images, cx, cy, size, d, stats.days.get(date))
      }
    },
  }
}

function monthlyBreakdownBlock(stats: WrapupStats): Block {
  const platforms = limitSlices(stats.platforms, 4)
  const modes = limitSlices(stats.modes, 4)
  const HEADING = 34
  const hasOthers = stats.withOthersSessions > 0
  const othersH = hasOthers ? SUMMARY_H : 28
  return {
    height: 64 + HEADING + barsHeight(platforms.length) + 8 + HEADING + barsHeight(modes.length) + 8 + HEADING + othersH + 16,
    draw(ctx, x, y, w, h) {
      panel(ctx, x, y, w, h, 'Breakdown')
      const ix = x + 24
      const iw = w - 48
      let cy = y + 64
      const heading = (label: string) => {
        text(ctx, label.toUpperCase(), ix, cy + 14, { size: 12, weight: 700, color: C.accent })
        cy += HEADING
      }
      heading('Platforms')
      drawBars(ctx, ix, cy, iw, platforms, stats.totalMinutes, platformBarColor)
      cy += barsHeight(platforms.length) + 8
      heading('Game modes')
      drawBars(ctx, ix, cy, iw, modes, stats.totalMinutes)
      cy += barsHeight(modes.length) + 8
      heading('Played with')
      if (hasOthers) {
        playedWithSummary(ctx, ix, cy, iw, stats)
        const names = stats.players.slice(0, 3).map((p) => p.name).join(', ')
        text(ctx, names, ix, cy + 62, { size: 13, color: C.dim, maxWidth: iw })
      } else {
        text(ctx, 'All solo this month', ix, cy + 18, { color: C.dim })
      }
    },
  }
}

// ---------- layout ----------

interface Section { height: number; draw: (ctx: Ctx, y: number) => void }

const single = (b: Block): Section => ({ height: b.height, draw: (ctx, y) => b.draw(ctx, PAD, y, CW, b.height) })

function row(blocks: Block[], widths?: number[]): Section {
  const available = CW - GAP * (blocks.length - 1)
  const ws = widths ?? blocks.map(() => available / blocks.length)
  const height = Math.max(...blocks.map((b) => b.height))
  return {
    height,
    draw(ctx, y) {
      let x = PAD
      blocks.forEach((b, i) => {
        b.draw(ctx, x, y, ws[i], height)
        x += ws[i] + GAP
      })
    },
  }
}

function headerSection(stats: WrapupStats): Section {
  const monthly = stats.month !== null
  const title = monthly ? `${MONTH_NAMES[stats.month! - 1]} ${stats.year}` : String(stats.year)
  return {
    height: 150,
    draw(ctx, y) {
      text(ctx, `${monthly ? 'MONTHLY' : 'YEARLY'} WRAPUP`, PAD, y + 24, { size: 15, weight: 700, color: C.accent })
      text(ctx, title, PAD, y + 98, { size: 80, weight: 700, display: true })
      text(ctx, monthly ? 'Your month in games' : 'Your year in games', PAD, y + 134, { size: 20, color: C.dim })
      drawEmblem(ctx, W - PAD, y)
    },
  }
}

const footerSection: Section = {
  height: 24,
  draw(ctx, y) {
    text(ctx, 'Game Tracker', PAD, y + 16, { size: 14, weight: 600, color: C.faint, display: true })
    text(ctx, `Generated ${new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}`, W - PAD, y + 16, { size: 14, color: C.faint, align: 'right' })
  },
}

function yearlyKpis(stats: WrapupStats): Kpi[] {
  const daysInYear = new Date(stats.year, 1, 29).getDate() === 29 ? 366 : 365
  return [
    { label: 'Total playtime', value: fmtHours(stats.totalMinutes), sub: `${fmtHours(stats.totalMinutes / daysInYear)} per day on average` },
    { label: 'Sessions', value: String(stats.sessionCount) },
    { label: 'Games played', value: String(stats.games.length), sub: `${stats.newGames} new this year` },
    { label: 'Days played', value: String(stats.activeDays), sub: `${pct(stats.activeDays, daysInYear)}% of ${daysInYear} days` },
    { label: 'Avg session', value: fmtDuration(stats.avgSessionMinutes) },
    { label: 'Longest session', value: stats.longestSession ? fmtDuration(stats.longestSession.minutes) : '–', sub: stats.longestSession?.game ?? undefined },
    { label: 'Longest streak', value: `${stats.longestStreak} day${stats.longestStreak === 1 ? '' : 's'}` },
    { label: 'Busiest month', value: stats.busiestMonth ? MONTH_NAMES[stats.busiestMonth.month - 1] : '–', sub: stats.busiestMonth ? fmtHours(stats.busiestMonth.minutes) : undefined },
  ]
}

function monthlyKpis(stats: WrapupStats): Kpi[] {
  const daysInMonth = new Date(stats.year, stats.month!, 0).getDate()
  return [
    { label: 'Total playtime', value: fmtHours(stats.totalMinutes), sub: `${fmtHours(stats.totalMinutes / daysInMonth)} per day on average` },
    { label: 'Sessions', value: String(stats.sessionCount) },
    { label: 'Games played', value: String(stats.games.length), sub: `${stats.newGames} new this month` },
    { label: 'Days played', value: String(stats.activeDays), sub: `${pct(stats.activeDays, daysInMonth)}% of ${daysInMonth} days` },
    { label: 'Avg session', value: fmtDuration(stats.avgSessionMinutes) },
    { label: 'Longest session', value: stats.longestSession ? fmtDuration(stats.longestSession.minutes) : '–', sub: stats.longestSession?.game ?? undefined },
    { label: 'Longest streak', value: `${stats.longestStreak} day${stats.longestStreak === 1 ? '' : 's'}` },
    { label: 'Busiest day', value: stats.busiestDay ? fmtDate(stats.busiestDay.date) : '–', sub: stats.busiestDay ? fmtHours(stats.busiestDay.minutes) : undefined },
  ]
}

function buildSections(stats: WrapupStats, images: Images): Section[] {
  if (stats.month === null) {
    const top = stats.games.slice(0, 10)
    return [
      headerSection(stats),
      single(kpiBlock(yearlyKpis(stats))),
      single(gamesBlock(top, images, { title: 'Top 10 Games', ranked: true, regular: { cw: 54, ch: 72, rowH: 88 } })),
      single(monthlyChartBlock(stats)),
      row([
        breakdownBlock('Playtime by Platform', stats.platforms, stats.totalMinutes, { colorFor: platformBarColor }),
        breakdownBlock('Playtime by Game Mode', stats.modes, stats.totalMinutes),
      ]),
      row([
        playedWithBlock(stats),
        weekdayBlock(stats),
      ]),
      footerSection,
    ]
  }
  return [
    headerSection(stats),
    single(kpiBlock(monthlyKpis(stats))),
    row([calendarBlock(stats, images), monthlyBreakdownBlock(stats)], [CALENDAR_W, CW - CALENDAR_W - GAP]),
    single(gamesBlock(stats.games, images, { title: 'Games Played', ranked: false, regular: { cw: 46, ch: 62, rowH: 76 } })),
    footerSection,
  ]
}

function coverUrlsFor(stats: WrapupStats): string[] {
  const urls: string[] = []
  if (stats.month === null) {
    for (const g of stats.games.slice(0, 10)) if (g.cover) urls.push(g.cover)
  } else {
    for (const g of stats.games) if (g.cover) urls.push(g.cover)
    for (const games of stats.days.values()) {
      for (const g of games.slice(0, MAX_SPLIT_COVERS)) if (g.cover) urls.push(g.cover)
    }
  }
  return urls
}

function drawBackdrop(ctx: Ctx, height: number) {
  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, height)
  const glow = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, 700)
  glow.addColorStop(0, C.glow)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, 700)

  ctx.save()
  switch (S.backdrop) {
    case 'lcd':
      ctx.fillStyle = 'rgba(0,0,0,0.07)'
      for (let gx = 0; gx < W; gx += 4) ctx.fillRect(gx, 0, 1, height)
      for (let gy = 0; gy < height; gy += 4) ctx.fillRect(0, gy, W, 1)
      break
    case 'grid':
      ctx.strokeStyle = C.border
      ctx.globalAlpha = 0.35
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let gx = 0; gx <= W; gx += 54) { ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, height) }
      for (let gy = 0; gy <= height; gy += 54) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5) }
      ctx.stroke()
      break
    case 'pillars': {
      // Light towers rising out of the top edge, like the PS2 boot screen.
      const count = 18
      const slot = W / count
      for (let i = 0; i < count; i++) {
        const len = 260 + 340 * Math.abs(Math.sin(i * 1.9 + 0.6))
        const g = ctx.createLinearGradient(0, 0, 0, len)
        g.addColorStop(0, C.accent)
        g.addColorStop(1, C.bg)
        ctx.globalAlpha = 0.2
        ctx.fillStyle = g
        ctx.fillRect(i * slot + slot * 0.2, 0, slot * 0.6, len)
      }
      break
    }
    case 'diagonal':
      ctx.strokeStyle = C.accent
      ctx.globalAlpha = 0.07
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let d = -height; d < W; d += 22) {
        ctx.moveTo(d, height)
        ctx.lineTo(d + height, 0)
      }
      ctx.stroke()
      break
    case 'orb': {
      // A glowing sphere with faint rings, like the Xbox boot animation.
      const ox = W * 0.82
      const oy = 120
      const orb = ctx.createRadialGradient(ox, oy, 0, ox, oy, 380)
      orb.addColorStop(0, C.accent)
      orb.addColorStop(1, C.bg)
      ctx.globalAlpha = 0.22
      ctx.fillStyle = orb
      ctx.fillRect(0, 0, W, 520)
      ctx.globalAlpha = 0.12
      ctx.strokeStyle = C.accent
      ctx.lineWidth = 1.5
      for (const r of [90, 160, 240, 330]) {
        ctx.beginPath()
        ctx.arc(ox, oy, r, 0, Math.PI * 2)
        ctx.stroke()
      }
      break
    }
    case 'joycon':
      // Red and blue washes from the top corners, like the Joy-Con colours.
      for (const [gx, color] of [[W * 0.05, C.bars[0]], [W * 0.95, C.bars[1]]] as const) {
        const g = ctx.createRadialGradient(gx, 0, 0, gx, 0, 560)
        g.addColorStop(0, color)
        g.addColorStop(1, C.bg)
        ctx.globalAlpha = 0.2
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, 560)
      }
      break
    case 'dots': {
      // Deterministic confetti so the same wrapup always looks the same.
      let seed = 64
      const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
      ctx.globalAlpha = 0.22
      for (let i = 0; i < 46; i++) {
        diamond(ctx, rand() * W, rand() * 720, 5 + rand() * 7, C.bars[i % 4])
      }
      break
    }
  }
  ctx.restore()
}

/** Renders the wrapup for the given stats to a PNG blob. */
export async function renderWrapup(stats: WrapupStats, mode: Theme, colorTheme: WrapupColorTheme = 'default'): Promise<Blob> {
  const def = THEMES[colorTheme]
  C = def[mode]
  S = def.style
  PALETTE = C.bars
  markerCount = 0
  const [images] = await Promise.all([loadImages(coverUrlsFor(stats)), loadFonts()])
  const sections = buildSections(stats, images)
  const height = PAD * 2 + sections.reduce((sum, s) => sum + s.height, 0) + GAP * (sections.length - 1)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser')

  drawBackdrop(ctx, height)
  let y = PAD
  for (const s of sections) {
    s.draw(ctx, y)
    y += s.height + GAP
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create image'))), 'image/png')
  })
}
