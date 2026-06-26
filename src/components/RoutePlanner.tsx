import { useEffect, useState } from 'react'
import { searchPlaces, type GeocodeResult } from '../lib/geocode'
import { formatDistance, formatDuration } from '../lib/geo'
import { RouteIcon } from './icons/RouteIcon'
import { SunIcon } from './icons/SunIcon'
import type { RouteDestination, SunnyRoute } from '../types'

type SearchField = 'start' | 'destination'

interface RoutePlannerProps {
  id?: string
  layout?: 'dock' | 'page'
  onBack?: () => void
  backLabel?: string
  initialStart?: RouteDestination | null
  initialDestination?: RouteDestination | null
  onFindRoute: (start: RouteDestination, destination: RouteDestination) => void
  onUseCurrentLocation: () => Promise<RouteDestination>
  route: SunnyRoute | null
  loading: boolean
  error: string | null
  sunIsUp: boolean
}

const fieldClass =
  'min-w-0 flex-1 rounded-xl border border-bask-blush bg-transparent px-4 py-3 text-sm text-bask-earth placeholder:text-bask-muted/70 focus:border-bask-apricot focus:outline-none disabled:opacity-60'

const buttonClass =
  'shrink-0 rounded-xl border border-bask-blush bg-transparent px-4 py-3 text-sm font-medium text-bask-earth transition hover:border-bask-apricot disabled:opacity-60'

export function RoutePlanner({
  id,
  layout = 'dock',
  onBack,
  backLabel = '← back',
  initialStart = null,
  initialDestination = null,
  onFindRoute,
  onUseCurrentLocation,
  route,
  loading,
  error,
  sunIsUp,
}: RoutePlannerProps) {
  const [startQuery, setStartQuery] = useState(initialStart?.name ?? '')
  const [destQuery, setDestQuery] = useState(initialDestination?.name ?? '')
  const [start, setStart] = useState<RouteDestination | null>(initialStart)
  const [destination, setDestination] = useState<RouteDestination | null>(
    initialDestination,
  )
  const [searchingFor, setSearchingFor] = useState<SearchField | null>(null)
  const [resultsFor, setResultsFor] = useState<SearchField | null>(null)
  const [locating, setLocating] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [results, setResults] = useState<GeocodeResult[]>([])

  useEffect(() => {
    if (!initialStart) return
    setStart(initialStart)
    setStartQuery(initialStart.name)
  }, [initialStart])

  useEffect(() => {
    if (!initialDestination) return
    setDestination(initialDestination)
    setDestQuery(initialDestination.name)
  }, [initialDestination])

  useEffect(() => {
    if (!route) return
    setStart(route.origin)
    setStartQuery(route.origin.name)
    setDestination(route.destination)
    setDestQuery(route.destination.name)
  }, [route])

  const searching = searchingFor !== null
  const busy = loading || searching || locating

  async function searchField(field: SearchField, query: string) {
    if (!query.trim() || searching) return
    if (!sunIsUp) {
      setSearchError("the sun's down — try again during daylight.")
      return
    }

    setSearchingFor(field)
    setResultsFor(field)
    setSearchError(null)
    setResults([])

    try {
      const searchNear =
        field === 'destination'
          ? (start ?? initialStart ?? undefined)
          : (initialStart ?? start ?? undefined)

      const places = await searchPlaces(query, {
        near: searchNear
          ? { lat: searchNear.lat, lng: searchNear.lng }
          : undefined,
      })
      if (places.length === 0) {
        setSearchError('no places found. try a restaurant, cafe, park, or address.')
      } else {
        setResults(places)
      }
    } catch {
      setSearchError("couldn't search right now. try again.")
    } finally {
      setSearchingFor(null)
    }
  }

  function tryPlanRoute(nextStart: RouteDestination, destination: RouteDestination) {
    setSearchError(null)
    onFindRoute(nextStart, destination)
  }

  function handleSelectStart(place: GeocodeResult) {
    const nextStart = { lat: place.lat, lng: place.lng, name: place.name }
    setStart(nextStart)
    setStartQuery(place.name)
    setResults([])
    setResultsFor(null)

    if (destination) {
      tryPlanRoute(nextStart, destination)
    }
  }

  function handleSelectDestination(place: GeocodeResult) {
    const nextDestination = { lat: place.lat, lng: place.lng, name: place.name }
    setDestination(nextDestination)
    setDestQuery(place.name)
    setResults([])
    setResultsFor(null)

    if (!start) {
      setSearchError('set a starting point first.')
      return
    }

    tryPlanRoute(start, nextDestination)
  }

  async function handleUseCurrentLocation() {
    setLocating(true)
    setSearchError(null)

    try {
      const current = await onUseCurrentLocation()
      setStart(current)
      setStartQuery(current.name)

      if (destination) {
        tryPlanRoute(current, destination)
      }
    } catch (e) {
      setSearchError(e instanceof Error ? e.message : "couldn't get location")
    } finally {
      setLocating(false)
    }
  }

  const isPage = layout === 'page'
  const iconSize = isPage ? 72 : 56

  const content = (
    <>
      <RouteIcon size={iconSize} className="mx-auto text-bask-apricot" />

      <div className={isPage ? 'mt-4' : 'mt-3'}>
        <h2
          className={`font-display font-bold text-bask-earth ${
            isPage ? 'text-2xl md:text-3xl' : 'text-xl md:text-2xl'
          }`}
        >
          walk in the sun
        </h2>
      </div>

      <p className={`text-bask-muted ${isPage ? 'mt-3 text-base' : 'mt-2 text-sm'}`}>
        find the sunniest route from here to anywhere.
      </p>

      {!sunIsUp && (
        <p className={`text-bask-muted ${isPage ? 'mt-4 text-sm' : 'mt-3 text-sm'}`}>
          the sun&apos;s down — try again during daylight.
        </p>
      )}

      <div className={`space-y-4 text-left ${isPage ? 'mt-6' : 'mt-5'}`}>
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <label className="text-sm font-medium text-bask-muted">start</label>
            <button
              type="button"
              onClick={() => void handleUseCurrentLocation()}
              disabled={busy}
              className="inline-flex shrink-0 items-center rounded-md border border-bask-earth/15 bg-transparent px-2 py-0.5 text-xs text-bask-muted transition hover:border-bask-earth/30 hover:text-bask-earth disabled:opacity-60"
            >
              {locating ? 'finding...' : 'use current location'}
            </button>
          </div>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void searchField('start', startQuery)
            }}
          >
            <input
              type="text"
              value={startQuery}
              onChange={(e) => {
                setStartQuery(e.target.value)
                setStart(null)
              }}
              placeholder="neighborhood, city, or place"
              disabled={busy}
              autoFocus={isPage}
              className={fieldClass}
            />
            <button
              type="submit"
              disabled={busy || !startQuery.trim()}
              className={buttonClass}
            >
              {searchingFor === 'start' ? '...' : 'go'}
            </button>
          </form>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-bask-muted">
            destination
          </label>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              void searchField('destination', destQuery)
            }}
          >
            <input
              type="text"
              value={destQuery}
              onChange={(e) => {
                setDestQuery(e.target.value)
                setDestination(null)
              }}
              placeholder="neighborhood, city, or place"
              disabled={busy}
              className={fieldClass}
            />
            <button
              type="submit"
              disabled={busy || !destQuery.trim()}
              className={buttonClass}
            >
              {searchingFor === 'destination' ? '...' : 'go'}
            </button>
          </form>
        </div>
      </div>

      {results.length > 0 && (
        <ul
          className={`flex flex-col gap-1 overflow-y-auto text-left ${
            isPage ? 'mt-3 max-h-48' : 'mt-3 max-h-36'
          }`}
        >
          {results.map((place) => (
            <li key={`${place.lat}-${place.lng}-${place.name}`}>
              <button
                type="button"
                onClick={() =>
                  resultsFor === 'start'
                    ? handleSelectStart(place)
                    : handleSelectDestination(place)
                }
                disabled={busy}
                className="w-full rounded-xl border border-bask-earth/10 bg-transparent px-4 py-3 text-left text-sm text-bask-earth transition hover:border-bask-peach disabled:opacity-60"
              >
                <span className="block">{place.name}</span>
                {place.detail && (
                  <span className="mt-0.5 block text-xs text-bask-muted">
                    {place.detail}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {(error || searchError) && (
        <p className="mt-4 rounded-lg border border-bask-blush bg-transparent px-4 py-2 text-sm text-bask-earth">
          {error || searchError}
        </p>
      )}

      {loading && (
        <p className="mt-4 text-sm text-bask-muted">finding the sunniest path...</p>
      )}

      {route && !loading && (
        <div className="mt-4 rounded-xl border border-bask-peach/50 bg-bask-lemon/20 px-4 py-3 text-left">
          <p className="text-xs text-bask-muted">
            {route.origin.name} → {route.destination.name}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1 font-semibold text-bask-apricot">
              <SunIcon size={14} />
              {route.sunnyPercent}% in sun
            </span>
            <span className="text-bask-muted">
              {formatDistance(route.sunnyDistanceM)} sunny ·{' '}
              {formatDistance(route.distanceM)} total
            </span>
            <span className="text-bask-muted">
              ~{formatDuration(route.durationMin)} walk
            </span>
          </div>
          <p className="mt-2 text-xs text-bask-muted">
            apricot = sunny sidewalk · gray = building shade
          </p>
        </div>
      )}
    </>
  )

  if (isPage) {
    return (
      <div id={id} className="flex flex-col items-center px-2 py-6 text-center md:py-8">
        <div className="w-full max-w-md">
          {onBack && (
            <div className="mb-6 text-left">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-11 items-center bg-transparent py-2 text-sm font-medium text-bask-earth transition hover:text-bask-apricot"
              >
                {backLabel}
              </button>
            </div>
          )}
          {content}
        </div>
      </div>
    )
  }

  return (
    <div
      id={id}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[1100] flex flex-col justify-end px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-8"
    >
      <section className="pointer-events-auto mx-auto w-full max-w-md px-4 py-5 text-center md:py-6">
        {content}
      </section>
    </div>
  )
}
