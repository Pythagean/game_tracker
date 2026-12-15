export const CHART_COLORS = ['#6366f1', '#8b7cf0', '#ec4899', '#f2a541', '#10b981', '#06b6d4', '#3b82f6', '#ef4444']

// Brand-inspired colours per platform; first matching pattern wins (order matters).
const PLATFORM_COLORS: [RegExp, string][] = [
  [/switch\s*2/i, '#9a1b1b'],
  [/switch/i, '#ed2233'],
  [/nintendo\s*64|^n64$/i, '#2e9e44'],
  [/vita/i, '#5aa9e6'],
  [/(ps|playstation)\s*3/i, '#1d4ed8'],
  [/(ps|playstation)\s*5/i, '#7dd3fc'],
  [/\b(ps|playstation)\s*\d?\b/i, '#0070d1'],
  [/xbox/i, '#107c10'],
  [/oculus|rift|quest/i, '#9ca3af'],
  [/retro\s*pi|raspberry/i, '#c51a4a'],
  [/^pc$|steam|windows/i, '#64748b'],
]

export const platformColor = (name: string): string | undefined =>
  PLATFORM_COLORS.find(([pattern]) => pattern.test(name))?.[1]

export const shortPlatformName = (name: string): string =>
  name
    .trim()
    .replace(/^playstation\s*/i, 'PS')
    .replace(/^nintendo\s*64$/i, 'N64')
    .replace(/^nintendo\s+/i, '')
    .replace(/^oculus\s+rift$/i, 'Oculus')
