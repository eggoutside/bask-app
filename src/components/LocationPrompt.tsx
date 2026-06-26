import { useState } from 'react'
import { searchPlaces, type GeocodeResult } from '../lib/geocode'
import { isEmbeddedBrowser } from '../lib/geolocation'
import { SunIcon } from './icons/SunIcon'
import type { LatLng } from '../types'

interface LocationPromptProps {
  onLocate: () => void
  onSelectPlace: (loc: LatLng) => void
  loading: boolean
  error: string | null
}

export function LocationPrompt({
  onLocate,
  onSelectPlace,
  loading,
  error,
}: LocationPromptProps) {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [results, setResults] = useState<GeocodeResult[]>([])

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return

    setSearching(true)
    setSearchError(null)
    setResults([])

    try {
      const places = await searchPlaces(query)
      if (places.length === 0) {
        setSearchError('no places found. try a neighborhood or city name.')
      } else {
        setResults(places)
      }
    } catch {
      setSearchError("couldn't search right now. try again.")
    } finally {
      setSearching(false)
    }
  }

  const busy = loading || searching

  return (
    <div className="flex flex-col items-center px-2 py-8 text-center md:py-10">
      <div className="max-w-md w-full">
        <SunIcon size={72} className="mx-auto text-bask-apricot" />
        <h2 className="mt-4 font-display text-2xl font-bold text-bask-earth md:text-3xl">
          find the sun
        </h2>
        <p className="mt-3 text-bask-muted">
          parks, benches, and patios in the sun near you.
        </p>

        <button
          type="button"
          onClick={onLocate}
          disabled={busy}
          className="mt-8 w-full rounded-2xl bg-bask-blush/60 px-8 py-3.5 text-base font-semibold text-bask-earth transition hover:bg-bask-blush disabled:opacity-60"
        >
          {loading ? 'loading...' : 'use my location'}
        </button>

        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-bask-blush/60" />
          <span className="text-xs text-bask-muted">or</span>
          <div className="h-px flex-1 bg-bask-blush/60" />
        </div>

        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="neighborhood, city, or place"
            disabled={busy}
            className="min-w-0 flex-1 rounded-xl border border-bask-blush bg-transparent px-4 py-3 text-sm text-bask-earth placeholder:text-bask-muted/70 focus:border-bask-apricot focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={busy || !query.trim()}
            className="shrink-0 rounded-xl border border-bask-blush bg-transparent px-4 py-3 text-sm font-medium text-bask-earth transition hover:border-bask-apricot disabled:opacity-60"
          >
            {searching ? '...' : 'go'}
          </button>
        </form>

        {results.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1 text-left">
            {results.map((place) => (
              <li key={`${place.lat}-${place.lng}-${place.name}`}>
                <button
                  type="button"
                  onClick={() => onSelectPlace({ lat: place.lat, lng: place.lng })}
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

        <p className="mt-6 text-xs text-bask-muted">
          location stays on your device.
          {isEmbeddedBrowser() && (
            <>
              <br />
              we may use approximate location or search instead of gps.
            </>
          )}
        </p>
      </div>
    </div>
  )
}
