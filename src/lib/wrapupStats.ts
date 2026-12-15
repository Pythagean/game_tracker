import { supabase, FIXED_USER_ID } from '@/lib/supabase'
import { igdbCoverUrl } from '@/lib/igdb'
import { shortPlatformName } from '@/lib/platforms'

export interface WrapupSession {
  date: string // YYYY-MM-DD
  minutes: number
  mode: string
  platform: string | null
  gameId: number | null
  players: string[]
}

export interface WrapupGameMeta {
  title: string
  cover: string | null
}

export interface WrapupData {
  sessions: WrapupSession[]
  games: Map<number, WrapupGameMeta>
}

export interface GameStat {
  id: number
  title: string
  cover: string | null
  minutes: number
  sessions: number
}

export interface Slice {
  name: string
  minutes: number
  sessions: number
}

export interface DayGame {
  title: string
  cover: string | null
  minutes: number
}

export interface WrapupStats {
  year: number
  month: number | null // 1-12 for monthly, null for yearly
  totalMinutes: number
  sessionCount: number
  activeDays: number
  avgSessionMinutes: number
  longestSession: { minutes: number; game: string | null; date: string } | null
  longestStreak: number
  busiestDay: { date: string; minutes: number } | null
  newGames: number
  games: GameStat[]
  platforms: Slice[]
  modes: Slice[]
  players: Slice[]
  withOthersMinutes: number
  withOthersSessions: number
  monthlyMinutes: number[]
  weekdayMinutes: number[] // Monday first
  busiestMonth: { month: number; minutes: number } | null
  days: Map<string, DayGame[]>
}

export async function loadWrapupData(): Promise<WrapupData> {
  const [sessionsResult, playersResult, sessionPlayersResult, gamesResult] = await Promise.all([
    supabase
      .from('sessions')
      .select('session_id, start_date, duration_minutes, game_mode, game_id, platforms ( name )')
      .eq('user_id', FIXED_USER_ID)
      .order('start_date', { ascending: true }),
    supabase.from('players').select('player_id, name'),
    supabase.from('session_player').select('*'),
    supabase.from('games').select('game_id, title, cover_url'),
  ])

  for (const result of [sessionsResult, playersResult, sessionPlayersResult, gamesResult]) {
    if (result.error) throw new Error(result.error.message)
  }

  const playerNames = new Map<number, string>()
  for (const p of playersResult.data as any[]) playerNames.set(p.player_id, p.name)

  const sessionPlayers = new Map<number, string[]>()
  for (const sp of sessionPlayersResult.data as any[]) {
    const name = playerNames.get(sp.player_id)
    if (!name) continue
    if (!sessionPlayers.has(sp.session_id)) sessionPlayers.set(sp.session_id, [])
    sessionPlayers.get(sp.session_id)!.push(name)
  }

  const games = new Map<number, WrapupGameMeta>()
  for (const g of gamesResult.data as any[]) {
    games.set(g.game_id, {
      title: g.title,
      cover: g.cover_url ? igdbCoverUrl(g.cover_url) : null,
    })
  }

  const sessions: WrapupSession[] = (sessionsResult.data as any[])
    .filter((s) => s.start_date)
    .map((s) => ({
      date: String(s.start_date).split('T')[0],
      minutes: Number(s.duration_minutes) || 0,
      mode: s.game_mode ?? 'Unknown',
      platform: s.platforms?.name ?? null,
      gameId: s.game_id ?? null,
      players: sessionPlayers.get(s.session_id) ?? [],
    }))

  return { sessions, games }
}

function addTo(map: Map<string, Slice>, name: string, minutes: number) {
  const slice = map.get(name) ?? { name, minutes: 0, sessions: 0 }
  slice.minutes += minutes
  slice.sessions += 1
  map.set(name, slice)
}

const byMinutes = (a: { minutes: number }, b: { minutes: number }) => b.minutes - a.minutes
const toSorted = (map: Map<string, Slice>) => Array.from(map.values()).sort(byMinutes)

function longestStreak(dates: string[]): number {
  const sorted = Array.from(new Set(dates)).sort()
  let best = 0
  let run = 0
  let prev = NaN
  for (const d of sorted) {
    const t = Date.parse(`${d}T00:00:00Z`)
    run = t - prev === 86_400_000 ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

export function availableYears(sessions: WrapupSession[]): number[] {
  const years = new Set(sessions.map((s) => Number(s.date.slice(0, 4))))
  return Array.from(years).sort((a, b) => b - a)
}

/** Computes wrapup stats for a whole year (month = null) or a single month (1-12). */
export function computeWrapupStats(data: WrapupData, year: number, month: number | null): WrapupStats {
  const prefix = month === null ? `${year}-` : `${year}-${String(month).padStart(2, '0')}-`
  const inPeriod = data.sessions.filter((s) => s.date.startsWith(prefix))

  const gameMap = new Map<number, GameStat>()
  const platforms = new Map<string, Slice>()
  const modes = new Map<string, Slice>()
  const players = new Map<string, Slice>()
  const monthlyMinutes = new Array<number>(12).fill(0)
  const weekdayMinutes = new Array<number>(7).fill(0)
  const dayMinutes = new Map<string, number>()
  const dayGames = new Map<string, Map<number, DayGame>>()
  let totalMinutes = 0
  let withOthersMinutes = 0
  let withOthersSessions = 0
  let longestSession: WrapupStats['longestSession'] = null

  for (const s of inPeriod) {
    const meta = s.gameId !== null ? data.games.get(s.gameId) : undefined
    totalMinutes += s.minutes
    monthlyMinutes[Number(s.date.slice(5, 7)) - 1] += s.minutes
    weekdayMinutes[(new Date(`${s.date}T00:00:00Z`).getUTCDay() + 6) % 7] += s.minutes
    dayMinutes.set(s.date, (dayMinutes.get(s.date) ?? 0) + s.minutes)
    addTo(modes, s.mode, s.minutes)
    if (s.platform) addTo(platforms, shortPlatformName(s.platform), s.minutes)

    if (!longestSession || s.minutes > longestSession.minutes) {
      longestSession = { minutes: s.minutes, game: meta?.title ?? null, date: s.date }
    }

    if (s.players.length > 0) {
      withOthersMinutes += s.minutes
      withOthersSessions += 1
      for (const p of new Set(s.players)) addTo(players, p, s.minutes)
    }

    if (s.gameId !== null && meta) {
      const g = gameMap.get(s.gameId) ?? { id: s.gameId, title: meta.title, cover: meta.cover, minutes: 0, sessions: 0 }
      g.minutes += s.minutes
      g.sessions += 1
      gameMap.set(s.gameId, g)

      if (!dayGames.has(s.date)) dayGames.set(s.date, new Map())
      const perDay = dayGames.get(s.date)!
      const d = perDay.get(s.gameId) ?? { title: meta.title, cover: meta.cover, minutes: 0 }
      d.minutes += s.minutes
      perDay.set(s.gameId, d)
    }
  }

  // A game is "new" if its very first session ever falls in this period.
  const firstSeen = new Map<number, string>()
  for (const s of data.sessions) {
    if (s.gameId === null) continue
    const prev = firstSeen.get(s.gameId)
    if (!prev || s.date < prev) firstSeen.set(s.gameId, s.date)
  }
  const newGames = Array.from(firstSeen.values()).filter((d) => d.startsWith(prefix)).length

  const busiestDayEntry = Array.from(dayMinutes.entries()).sort((a, b) => b[1] - a[1])[0]
  const busiestMonthIndex = monthlyMinutes.indexOf(Math.max(...monthlyMinutes))

  const days = new Map<string, DayGame[]>()
  for (const [date, perDay] of dayGames) {
    days.set(date, Array.from(perDay.values()).sort(byMinutes))
  }

  return {
    year,
    month,
    totalMinutes,
    sessionCount: inPeriod.length,
    activeDays: dayMinutes.size,
    avgSessionMinutes: inPeriod.length ? totalMinutes / inPeriod.length : 0,
    longestSession,
    longestStreak: longestStreak(Array.from(dayMinutes.keys())),
    busiestDay: busiestDayEntry ? { date: busiestDayEntry[0], minutes: busiestDayEntry[1] } : null,
    newGames,
    games: Array.from(gameMap.values()).sort(byMinutes),
    platforms: toSorted(platforms),
    modes: toSorted(modes),
    players: toSorted(players),
    withOthersMinutes,
    withOthersSessions,
    monthlyMinutes,
    weekdayMinutes,
    busiestMonth: totalMinutes > 0 ? { month: busiestMonthIndex + 1, minutes: monthlyMinutes[busiestMonthIndex] } : null,
    days,
  }
}
