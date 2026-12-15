import { useEffect, useMemo, useState } from 'react'
import { loadWrapupData, availableYears, computeWrapupStats, type WrapupData } from '@/lib/wrapupStats'
import { renderWrapup } from '@/lib/wrapupRender'
import { useTheme } from '@/lib/theme'
import dashboardStyles from './Dashboard.module.css'
import styles from './Wrapups.module.css'

type Mode = 'yearly' | 'monthly'

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December']

interface Generated { url: string; filename: string }

export default function Wrapups() {
  const [theme] = useTheme()
  const [data, setData] = useState<WrapupData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('yearly')
  const [year, setYear] = useState<number | null>(null)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState<Generated | null>(null)

  useEffect(() => {
    let mounted = true
    loadWrapupData()
      .then((d) => {
        if (!mounted) return
        setData(d)
        const latest = d.sessions.reduce((max, s) => (s.date > max ? s.date : max), '')
        if (latest) {
          setYear(Number(latest.slice(0, 4)))
          setMonth(Number(latest.slice(5, 7)))
        }
        setLoading(false)
      })
      .catch((e) => {
        if (!mounted) return
        setError(e instanceof Error ? e.message : 'Failed to load sessions')
        setLoading(false)
      })
    return () => { mounted = false }
  }, [])

  const years = useMemo(() => (data ? availableYears(data.sessions) : []), [data])

  // Release the previous image's object URL when it is replaced or the page closes.
  useEffect(() => () => { if (generated) URL.revokeObjectURL(generated.url) }, [generated])

  function selectMode(m: Mode) {
    setMode(m)
    setGenerated(null)
  }

  async function generate() {
    if (!data || year === null) return
    setGenerating(true)
    setError(null)
    try {
      const stats = computeWrapupStats(data, year, mode === 'monthly' ? month : null)
      const blob = await renderWrapup(stats, theme)
      const suffix = mode === 'monthly' ? `${year}-${String(month).padStart(2, '0')}` : String(year)
      setGenerated({ url: URL.createObjectURL(blob), filename: `wrapup-${suffix}.png` })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate wrapup')
    } finally {
      setGenerating(false)
    }
  }

  const period = mode === 'monthly' ? `${MONTH_NAMES[month - 1]} ${year}` : String(year)

  return (
    <div className={dashboardStyles.container}>
      <h1 className={dashboardStyles.heading} style={{ marginBottom: 16 }}>Wrapups</h1>

      {loading && <div className={dashboardStyles.loadingMessage}>Loading…</div>}
      {error && <div className={dashboardStyles.errorMessage}>{error}</div>}

      {!loading && data && (
        <section className={dashboardStyles.section}>
          {years.length === 0 ? (
            <div className={dashboardStyles.loadingMessage}>No sessions logged yet.</div>
          ) : (
            <div className={styles.controls}>
              <div className={dashboardStyles.filterGroup}>
                <span className={dashboardStyles.filterLabel}>Type</span>
                <div className={styles.modeToggle} role="group" aria-label="Wrapup type">
                  {(['yearly', 'monthly'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={mode === m}
                      className={`${styles.modeBtn}${mode === m ? ` ${styles.modeBtnActive}` : ''}`}
                      onClick={() => selectMode(m)}
                    >
                      {m === 'yearly' ? 'Yearly' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              <label className={dashboardStyles.filterGroup}>
                <span className={dashboardStyles.filterLabel}>Year</span>
                <select
                  className={dashboardStyles.filterSelect}
                  value={year ?? ''}
                  onChange={(e) => { setYear(Number(e.target.value)); setGenerated(null) }}
                >
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>

              {mode === 'monthly' && (
                <label className={dashboardStyles.filterGroup}>
                  <span className={dashboardStyles.filterLabel}>Month</span>
                  <select
                    className={dashboardStyles.filterSelect}
                    value={month}
                    onChange={(e) => { setMonth(Number(e.target.value)); setGenerated(null) }}
                  >
                    {MONTH_NAMES.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
                  </select>
                </label>
              )}

              <button type="button" className={styles.generateBtn} onClick={generate} disabled={generating || year === null}>
                {generating ? 'Generating…' : 'Generate Wrapup'}
              </button>
            </div>
          )}
        </section>
      )}

      {generated && (
        <section className={dashboardStyles.section}>
          <div className={styles.preview}>
            <img className={styles.previewImage} src={generated.url} alt={`${period} wrapup`} />
            <div className={styles.previewActions}>
              <a className={styles.secondaryBtn} href={generated.url} download={generated.filename}>Download PNG</a>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
