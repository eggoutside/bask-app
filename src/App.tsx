import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { LocationPrompt } from './components/LocationPrompt'
import { MapView } from './components/MapView'
import { SpotList } from './components/SpotList'
import { useBask } from './hooks/useBask'

export default function App() {
  const [mapExpanded, setMapExpanded] = useState(false)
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

  const handleResetLocation = () => {
    setMapExpanded(false)
    resetLocation()
  }

  useEffect(() => {
    if (!mapExpanded) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mapExpanded])

  return (
    <div className="flex min-h-full flex-col">
      {!mapExpanded && (
        <Header
          sun={data?.sun ?? null}
          onRefresh={refresh}
          onResetLocation={handleResetLocation}
          loading={loading}
          showRefresh={Boolean(location)}
        />
      )}

      {!location ? (
        <LocationPrompt
          onLocate={locate}
          onSelectPlace={setLocation}
          loading={loading}
          error={error}
        />
      ) : (
        <>
          <section
            className={
              mapExpanded
                ? 'map-expanded fixed inset-0 z-50 flex h-dvh flex-col bg-bask-cream'
                : data || !loading
                  ? 'relative mx-4 mt-2 h-88 shrink-0 overflow-hidden rounded-2xl border border-bask-earth/10 sm:h-104 md:mx-8'
                  : 'relative mx-4 mt-2 flex h-88 shrink-0 items-center justify-center sm:h-104 md:mx-8'
            }
          >
            {data ? (
              <div
                className={
                  mapExpanded ? 'relative h-full min-h-0 flex-1' : 'relative h-full w-full'
                }
              >
                <MapView
                  location={location}
                  spots={data.spots}
                  selectedSpot={selectedSpot}
                  onSelectSpot={selectSpot}
                  expanded={mapExpanded}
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
            <main className="flex flex-1 flex-col gap-4 px-4 pb-6 pt-4 md:px-8 md:pb-8">
              {error && (
                <p className="rounded-lg border border-bask-blush px-4 py-2 text-sm text-bask-earth">
                  {error}
                </p>
              )}

              {locationNote && (
                <p className="text-xs text-bask-muted">{locationNote}</p>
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
