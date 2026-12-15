import type { DayGame, GameStat, Slice, WrapupStats } from '@/lib/wrapupStats'
import type { Theme } from '@/lib/theme'
import { CHART_COLORS, platformColor } from '@/lib/platforms'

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
}

const BAR_COLORS_DARK = ['#f2a541', '#8b7cf0', '#ec4899', '#10b981', '#06b6d4', '#3b82f6', '#ef4444']

// Mirrors the app's dark/light --c-* tokens (see index.css).
const PALETTES: Record<Theme, Palette> = {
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
    bars: BAR_COLORS_DARK,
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
}

// Set once per render; every drawing helper reads the active palette.
let C = PALETTES.dark
let PALETTE = C.bars
const DISPLAY = '"Space Grotesk", system-ui, sans-serif'
const BODY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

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

function setFont(ctx: Ctx, size: number, weight: number | string = 400, family = BODY) {
  ctx.font = `${weight} ${size}px ${family}`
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
  setFont(ctx, opts.size ?? 16, opts.weight ?? 400, opts.display ? DISPLAY : BODY)
  ctx.fillStyle = opts.color ?? C.text
  ctx.textAlign = opts.align ?? 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(opts.maxWidth ? fitText(ctx, str, opts.maxWidth) : str, x, y)
}

function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function panel(ctx: Ctx, x: number, y: number, w: number, h: number, title?: string) {
  rrect(ctx, x, y, w, h, 18)
  ctx.fillStyle = C.panel
  ctx.fill()
  ctx.strokeStyle = C.border
  ctx.lineWidth = 1
  ctx.stroke()
  if (title) text(ctx, title, x + 24, y + 40, { size: 22, weight: 600, display: true })
}

function drawImageCover(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight)
  const sw = w / scale
  const sh = h / scale
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h)
}

function drawCover(ctx: Ctx, images: Images, cover: string | null, title: string, x: number, y: number, w: number, h: number, r = 8) {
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
  ctx.strokeStyle = 'rgba(128,128,128,0.25)'
  ctx.lineWidth = 1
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
    await Promise.all([
      document.fonts.load(`600 22px ${DISPLAY}`),
      document.fonts.load(`700 22px ${DISPLAY}`),
    ])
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
        setFont(ctx, hero ? 32 : 22, 700, DISPLAY)
        const hoursW = ctx.measureText(hoursText).width
        const titleMax = rightX - textX - hoursW - 24
        const titleY = coverY + (hero ? 40 : 24)
        text(ctx, g.title, textX, titleY, { size: hero ? 28 : 20, weight: 600, display: true, maxWidth: titleMax })
        text(ctx, hoursText, rightX, titleY, { size: hero ? 32 : 22, weight: 700, display: true, color, align: 'right' })
        text(ctx, `${g.sessions} session${g.sessions === 1 ? '' : 's'} · ${fmtDuration(g.minutes)}`, textX, titleY + (hero ? 28 : 22), { size: 14, color: C.dim })

        const barY = coverY + spec.ch - 10
        rrect(ctx, textX, barY, rightX - textX, 8, 4)
        ctx.fillStyle = C.raised
        ctx.fill()
        rrect(ctx, textX, barY, Math.max(8, ((rightX - textX) * g.minutes) / max), 8, 4)
        ctx.fillStyle = hero ? C.accent : C.secondary
        ctx.fill()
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

const platformBarColor: ColorFor = (item, i) => platformColor(item.name) ?? CHART_COLORS[i % CHART_COLORS.length]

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
    rrect(ctx, x, ry + 26, w, 9, 4.5)
    ctx.fillStyle = C.raised
    ctx.fill()
    if (item.minutes > 0) {
      rrect(ctx, x, ry + 26, Math.max(9, (w * item.minutes) / max), 9, 4.5)
      ctx.fillStyle = colorFor(item, i)
      ctx.fill()
    }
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
  setFont(ctx, 36, 700, DISPLAY)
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
          rrect(ctx, bx, base - bh, barW, bh, 6)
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
  const r = 8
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
    rrect(ctx, x + size - bw - 4, y + 4, bw, 17, 8)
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
      rrect(ctx, W - PAD - 14, y + 12, 14, 14, 3)
      ctx.fillStyle = C.accent
      ctx.fill()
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

/** Renders the wrapup for the given stats to a PNG blob. */
export async function renderWrapup(stats: WrapupStats, theme: Theme): Promise<Blob> {
  C = PALETTES[theme]
  PALETTE = C.bars
  const [images] = await Promise.all([loadImages(coverUrlsFor(stats)), loadFonts()])
  const sections = buildSections(stats, images)
  const height = PAD * 2 + sections.reduce((sum, s) => sum + s.height, 0) + GAP * (sections.length - 1)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not supported in this browser')

  ctx.fillStyle = C.bg
  ctx.fillRect(0, 0, W, height)
  const glow = ctx.createRadialGradient(W * 0.8, 0, 0, W * 0.8, 0, 700)
  glow.addColorStop(0, C.glow)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, 700)

  let y = PAD
  for (const s of sections) {
    s.draw(ctx, y)
    y += s.height + GAP
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create image'))), 'image/png')
  })
}
