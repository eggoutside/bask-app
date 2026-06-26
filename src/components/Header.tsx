import { SunIcon, MoonIcon } from './icons/SunIcon'
import { SunCompass } from './SunCompass'
import { formatSunTime, compassDirection } from '../lib/sun'
import type { SunInfo } from '../types'

interface HeaderProps {
  sun: SunInfo | null
  onRefresh: () => void
  onResetLocation: () => void
  onFindSunniestRoute?: () => void
  loading: boolean
  showRefresh?: boolean
  showRouteButton?: boolean
}

export function Header({
  sun,
  onRefresh,
  onResetLocation,
  onFindSunniestRoute,
  loading,
  showRefresh = false,
  showRouteButton = false,
}: HeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 px-5 py-4 md:px-8 md:py-5">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-bask-earth md:text-4xl">
          bask
        </h1>
        <p className="mt-0.5 text-sm text-bask-muted md:text-base">
          sunny spots and walks near you
        </p>
        {showRouteButton && onFindSunniestRoute && (
          <button
            type="button"
            onClick={onFindSunniestRoute}
            className="mt-3 rounded-xl border border-bask-earth/20 bg-transparent px-4 py-2.5 text-sm font-semibold text-bask-earth transition hover:border-bask-earth/40"
          >
            plan a sunny walk
          </button>
        )}
      </div>

      <div className="flex items-start gap-4">
        {sun?.isUp && <SunCompass sun={sun} compact />}

        <div className="flex flex-col items-end gap-2">
          {sun && (
            <div className="rounded-xl px-3 py-2 text-right text-sm">
              {sun.isUp ? (
                <>
                  <span className="inline-flex items-center gap-1.5 font-medium text-bask-apricot">
                    <SunIcon size={16} />
                    sun {Math.round(Math.min(90, Math.max(0, sun.altitude)))}° high
                  </span>
                  <span className="block text-xs text-bask-muted">
                    {compassDirection(sun.bearingFromNorth)} · sets{' '}
                    {formatSunTime(sun.sunset)}
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-bask-muted">
                  <MoonIcon size={16} />
                  sun's down. try again tomorrow.
                </span>
              )}
            </div>
          )}
          {showRefresh && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium text-bask-earth transition disabled:opacity-50 ${
                  loading
                    ? 'text-bask-muted'
                    : 'border border-bask-earth/20 bg-transparent hover:border-bask-earth/40'
                }`}
              >
                {loading ? 'loading...' : 'refresh'}
              </button>
              <button
                type="button"
                onClick={onResetLocation}
                className="rounded-lg border border-bask-earth/20 bg-transparent px-3 py-1.5 text-xs font-medium text-bask-earth transition hover:border-bask-earth/40"
              >
                reset location
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
