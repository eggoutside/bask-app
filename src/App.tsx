import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { LocationPrompt } from './components/LocationPrompt'
import { MapView } from './components/MapView'
import { RoutePlanner } from './components/RoutePlanner'
import { SpotList } from './components/SpotList'
import { useBask } from './hooks/useBask'
import { useSunnyRoute } from './hooks/useSunnyRoute'
import { getCurrentLocation } from './lib/geolocation'
import { getSunInfo } from './lib/sun'
import type { RouteDestination, SunnySpot } from './types'

type AppPage = 'spots' | 'walk'

export default function App() {
  const [page, setPage] = useState<AppPage>('spots')
  const [mapExpanded, setMapExpanded] = useState(false)
  const [walkInitialDestination, setWalkInitialDestination] =
    useState<RouteDestination | null>(null)
  const {
    location,
    locationNote,
    data,
    loading,
    error,
    locate,
    setLocation,
    refresh,
    resetLocation,
    selectedSpot,
    selectSpot,
  } = useBask()
  const {
    route,
    loading: routeLoading,
    error: routeError,
    findRoute,
    clearRoute,
  } = useSunnyRoute()

  const sun = useMemo(
    () => data?.sun ?? (location ? getSunInfo(location) : null),
    [data?.sun, location],
  )

  const walkInitialStart = useMemo(
    () =>
      location
        ? { lat: location.lat, lng: location.lng, name: 'your location' }
        : null,
    [location?.lat, location?.lng],
  )

  const handleWalkBack = () => {
    setMapExpanded(false)
    clearRoute()
    setWalkInitialDestination(null)
    setPage('spots')
  }

  const handleResetLocation = () => {
    setMapExpanded(false)
    setPage('spots')
    clearRoute()
    setWalkInitialDestination(null)
    resetLocation()
  }

  const handleFindRoute = (start: RouteDestination, destination: RouteDestination) => {
    setWalkInitialDestination(null)
    findRoute(start, destination)
  }

  const handleFindRouteToSpot = (spot: SunnySpot) => {
    selectSpot(null)
    const destination = { lat: spot.lat, lng: spot.lng, name: spot.name }

    if (!location) {
      setWalkInitialDestination(destination)
      setPage('walk')
      return
    }

    handleFindRoute(
      { lat: location.lat, lng: location.lng, name: 'your location' },
      destination,
    )
    setPage('walk')
  }

  const handleUseCurrentLocationForRoute = async (): Promise<RouteDestination> => {
    const pos = await getCurrentLocation()
    return { lat: pos.lat, lng: pos.lng, name: 'your location' }
  }

  useEffect(() => {
    if (!mapExpanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mapExpanded])

  const showMap = Boolean(location && (data || route))
  const onWalkPage = page === 'walk'

  if (onWalkPage) {
    return (
      <div className="flex min-h-full flex-col overflow-y-auto">
        <RoutePlanner
          layout="page"
          onBack={handleWalkBack}
          backLabel={location ? '← sunny spots' : '← back'}
          initialStart={walkInitialStart}
          initialDestination={walkInitialDestination}
          onFindRoute={handleFindRoute}
          onUseCurrentLocation={handleUseCurrentLocationForRoute}
          route={route}
          loading={routeLoading}
          error={routeError}
          sunIsUp={sun?.isUp ?? true}
        />

        {route && (
          <section className="relative z-0 mx-4 mb-6 h-72 shrink-0 isolate overflow-hidden rounded-2xl border border-bask-earth/10 sm:h-80 md:mx-8">
            <MapView
              location={route.origin}
              spots={data?.spots ?? []}
              selectedSpot={null}
              onSelectSpot={() => {}}
              route={route}
            />
          </section>
        )}
      </div>
    )
  }

  return (
    <div className="flex min-h-full flex-col">
      {!mapExpanded && (
        <Header
          sun={sun}
          onRefresh={refresh}
          onResetLocation={handleResetLocation}
          onFindSunniestRoute={() => {
            setMapExpanded(false)
            setPage('walk')
          }}
          loading={loading}
          showRefresh={Boolean(location)}
          showRouteButton
        />
      )}

      {!location ? (
        <main className="flex flex-1 flex-col">
          <LocationPrompt
            onLocate={locate}
            onSelectPlace={setLocation}
            loading={loading}
            error={error}
          />
        </main>
      ) : (
        <>
          <section
            className={
              mapExpanded
                ? 'map-expanded fixed inset-0 z-50 flex h-dvh flex-col bg-bask-cream'
                : showMap
                  ? 'relative mx-4 mt-2 h-88 shrink-0 overflow-hidden rounded-2xl border border-bask-earth/10 sm:h-104 md:mx-8'
                  : 'relative mx-4 mt-2 flex h-88 shrink-0 items-center justify-center sm:h-104 md:mx-8'
            }
          >
            {showMap ? (
              <div
                className={
                  mapExpanded ? 'relative h-full min-h-0 flex-1' : 'relative h-full w-full'
                }
              >
                <MapView
                  location={location}
                  spots={data?.spots ?? []}
                  selectedSpot={selectedSpot}
                  onSelectSpot={selectSpot}
                  expanded={mapExpanded}
                  route={route}
                />
                <button
                  type="button"
                  onClick={() => setMapExpanded((open) => !open)}
                  className="absolute right-3 top-3 z-[1000] rounded-lg border border-bask-earth/20 bg-bask-cream/90 px-3 py-1.5 text-xs font-medium text-bask-earth backdrop-blur-sm transition hover:border-bask-earth/40"
                >
                  {mapExpanded ? 'collapse map' : 'expand map'}
                </button>
              </div>
            ) : (
              loading && <p className="text-bask-muted">loading...</p>
            )}
          </section>

          {!mapExpanded && (
            <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-4 md:px-8 md:pb-8 md:pt-4">
              {error && (
                <p className="rounded-lg border border-bask-blush px-4 py-2 text-sm text-bask-earth">
                  {error}
                </p>
              )}

              {locationNote && (
                <p className="text-xs text-bask-muted">{locationNote}</p>
              )}

              {location && loading && !data && (
                <p className="text-sm text-bask-muted">loading sunny spots...</p>
              )}

              {data && (
                <>
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-display text-xl font-semibold text-bask-earth">
                      sunny spots
                    </h2>
                    <span className="text-sm text-bask-muted">
                      {data.spots.length} found
                    </span>
                  </div>
                  <SpotList
                    spots={data.spots}
                    selectedId={selectedSpot?.id ?? null}
                    onSelect={selectSpot}
                    onFindRoute={handleFindRouteToSpot}
                    routeLoading={routeLoading}
                    sunIsUp={sun?.isUp ?? false}
                  />
                </>
              )}
            </main>
          )}
        </>
      )}
    </div>
  )
}
