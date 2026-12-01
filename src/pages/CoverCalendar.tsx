import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase, FIXED_USER_ID } from '@/lib/supabase'
import styles from './Dashboard.module.css'

interface DayGame { title: string; cover: string | null; minutes: number }
interface DayGames { minutes: number; games: DayGame[] }
interface SessionRow { start_date: string; duration_minutes: number; game: string | null; cover: string | null }

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const MAX_SPLIT_COVERS = 4

/**
 * A wall-calendar year view where each played day shows the covers of the games
 * played that day (longest first), split across the cell for up to
 * MAX_SPLIT_COVERS games, with a +N badge for any beyond that.
 */
function CoverCalendarGrid({ year, days }: { year: number; days: Map<string, DayGames> }) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<{ x: number; y: number; date: string; entry: DayGames | undefined } | null>(null)

  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  function showHover(e: React.MouseEvent<HTMLDivElement>, date: string, entry: DayGames | undefined) {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const w = wrapper.getBoundingClientRect()
    const c = e.currentTarget.getBoundingClientRect()
    const x = Math.min(Math.max(c.left - w.left + c.width / 2, 100), w.width - 100)
    setHover({ x, y: c.top - w.top, date, entry })
  }

  function formatDuration(minutes: number) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return h > 0 ? `${h}h ${m}m` : `${m}m`
  }

  return (
    <div className={styles.coverWrapper} ref={wrapperRef} onMouseLeave={() => setHover(null)}>
      <div className={styles.coverMonths}>
        {MONTH_ABBR.map((monthName, m) => {
          const daysInMonth = new Date(year, m + 1, 0).getDate()
          const startCol = (new Date(year, m, 1).getDay() + 6) % 7
          return (
            <div key={monthName}>
              <div className={styles.coverMonthTitle}>{monthName}</div>
              <div className={styles.coverWeekdays}>
                {WEEKDAY_LETTERS.map((l, i) => <span key={i}>{l}</span>)}
              </div>
              <div className={styles.coverDays}>
                {Array.from({ length: startCol }, (_, i) => <div key={`b${i}`} />)}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1
                  const date = `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  const entry = days.get(date)
                  const shown = entry?.games.slice(0, MAX_SPLIT_COVERS) ?? []
                  const split = shown.length > 1
                  const classes = [
                    styles.coverCell,
                    entry ? styles.coverCellPlayed : '',
                    date === todayStr ? styles.coverCellToday : '',
                  ].join(' ')
                  return (
                    <div
                      key={date}
                      className={classes}
                      onMouseEnter={(e) => showHover(e, date, entry)}
                    >
                      {shown.length > 0 && (
                        <div className={`${styles.coverSplit} ${styles[`coverSplit${shown.length}`]}`}>
                          {shown.map((g) => (
                            <div key={g.title} className={styles.coverPiece}>
                              {g.cover ? (
                                <img src={g.cover.replace(/^\/\//, 'https://')} alt={g.title} loading="lazy" draggable={false} />
                              ) : (
                                <span className={styles.coverFallback}>{split ? '' : g.title}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      <span className={styles.coverDayNum}>{day}</span>
                      {entry && entry.games.length > MAX_SPLIT_COVERS && (
                        <span className={styles.coverBadge}>+{entry.games.length - MAX_SPLIT_COVERS}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      {hover && (
        <div className={`${styles.tooltip} ${styles.canvasTooltip}`} style={{ left: hover.x, top: hover.y }}>
          <div className={styles.tooltipLabel}>
            {new Date(`${hover.date}T00:00:00`).toLocaleDateString('en-AU', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
          {hover.entry ? (
            hover.entry.games.map((g) => (
              <div key={g.title} className={styles.tooltipValue}>{g.title} · {formatDuration(g.minutes)}</div>
            ))
          ) : (
            <div className={styles.tooltipValue}>No sessions</div>
          )}
        </div>
      )}
    </div>
  )
}

export default function CoverCalendar() {
  const [sessions, setSessions] = useState<SessionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [year, setYear] = useState(new Date().getFullYear())

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const [sessionsResult, gamesResult] = await Promise.all([
        supabase
          .from('sessions')
          .select('start_date, duration_minutes, game_id')
          .eq('user_id', FIXED_USER_ID)
          .order('start_date', { ascending: true }),
        supabase.from('games').select('game_id, title, cover_url'),
      ])
      if (!mounted) return

      if (sessionsResult.error) { setError(sessionsResult.error.message); setLoading(false); return }
      if (gamesResult.error) { setError(gamesResult.error.message); setLoading(false); return }

      const gameMap = new Map<number, { title: string; cover: string | null }>()
      for (const g of gamesResult.data as any[]) {
        gameMap.set(g.game_id, { title: g.title, cover: g.cover_url ?? null })
      }

      setSessions((sessionsResult.data as any[]).map((s) => {
        const meta = s.game_id ? gameMap.get(s.game_id) : undefined
        return {
          start_date: s.start_date,
          duration_minutes: Number(s.duration_minutes) || 0,
          game: meta?.title ?? null,
          cover: meta?.cover ?? null,
        }
      }))
      setLoading(false)
    })()
    return () => { mounted = false }
  }, [])

  // Per-day games, longest-played first.
  const dayGamesMap = useMemo(() => {
    const perDay = new Map<string, Map<string, DayGame>>()
    for (const s of sessions) {
      if (!s.start_date || !s.game) continue
      const dateStr = s.start_date.split('T')[0]
      if (!perDay.has(dateStr)) perDay.set(dateStr, new Map())
      const games = perDay.get(dateStr)!
      const g = games.get(s.game) ?? { title: s.game, cover: s.cover, minutes: 0 }
      g.minutes += s.duration_minutes
      games.set(s.game, g)
    }
    const result = new Map<string, DayGames>()
    for (const [date, games] of perDay) {
      const list = Array.from(games.values()).sort((a, b) => b.minutes - a.minutes)
      result.set(date, { minutes: list.reduce((sum, g) => sum + g.minutes, 0), games: list })
    }
    return result
  }, [sessions])

  return (
    <div className={styles.container}>
      <h1 className={styles.heading} style={{ marginBottom: 16 }}>Cover Art Calendar</h1>

      {loading && <div className={styles.loadingMessage}>Loading…</div>}
      {error && <div className={styles.errorMessage}>{error}</div>}

      {!loading && !error && (
        <section className={styles.section}>
          <div className={styles.calendarNav}>
            <button
              className={styles.calendarYearBtn}
              onClick={() => setYear(year - 1)}
              aria-label="Previous year"
            >
              ‹
            </button>
            <span className={styles.calendarYearLabel}>{year}</span>
            <button
              className={styles.calendarYearBtn}
              onClick={() => setYear(year + 1)}
              aria-label="Next year"
            >
              ›
            </button>
          </div>

          <CoverCalendarGrid year={year} days={dayGamesMap} />
        </section>
      )}
    </div>
  )
}
