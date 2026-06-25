import { useCallback, useEffect, useRef, useState } from 'react'
import { haversineM } from '../lib/geo'
import { fetchNeighborhoodData } from '../lib/overpass'
import { getCurrentLocation } from '../lib/geolocation'
import { dedupeSpots, rankSpots } from '../lib/scoring'
import { getSunInfo } from '../lib/sun'
import type { BaskData, Building, LatLng, RawSpot, SunnySpot } from '../types'

interface UseBaskResult {
  location: LatLng | null
  locationNote: string | null
  data: BaskData | null
  loading: boolean
  error: string | null
  locate: () => void
  setLocation: (loc: LatLng) => void
  refresh: () => void
  resetLocation: () => void
  selectedSpot: SunnySpot | null
  selectSpot: (spot: SunnySpot | null) => void
}

function sameArea(a: LatLng, b: LatLng): boolean {
  return haversineM(a, b) < 80
}

export function useBask(): UseBaskResult {
  const [location, setLocationState] = useState<LatLng | null>(null)
  const [locationNote, setLocationNote] = useState<string | null>(null)
  const [data, setData] = useState<BaskData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedSpot, setSelectedSpot] = useState<SunnySpot | null>(null)
  const rawSpotsRef = useRef<RawSpot[]>([])
  const buildingsRef = useRef<Building[]>([])
  const loadedAreaRef = useRef<LatLng | null>(null)

  const applySunAndRank = useCallback((loc: LatLng, rawSpots: RawSpot[]) => {
    const sun = getSunInfo(loc)
    const deduped = dedupeSpots(rawSpots)
    const ranked = rankSpots(deduped, loc, sun, buildingsRef.current)
    setData({ spots: ranked, sun })
    setSelectedSpot(null)
  }, [])

  const loadSpots = useCallback(
    async (loc: LatLng, { force = false, showLoading = true } = {}) => {
      if (showLoading) {
        setLoading(true)
        setError(null)
      }

      try {
        const needsFetch =
          force ||
          rawSpotsRef.current.length === 0 ||
          !loadedAreaRef.current ||
          !sameArea(loc, loadedAreaRef.current)

        if (needsFetch) {
          const neighborhood = await fetchNeighborhoodData(loc.lat, loc.lng, 1200, {
            force,
          })
          rawSpotsRef.current = neighborhood.spots
          buildingsRef.current = neighborhood.buildings
          loadedAreaRef.current = loc
        }

        applySunAndRank(loc, rawSpotsRef.current)
      } catch (e) {
        if (rawSpotsRef.current.length > 0 && loadedAreaRef.current) {
          applySunAndRank(loc, rawSpotsRef.current)
          setError(
            e instanceof Error
              ? `${e.message} showing cached spots.`
              : "couldn't refresh spots. showing cached spots.",
          )
        } else {
          setError(e instanceof Error ? e.message : "couldn't load spots")
          setData(null)
        }
      } finally {
        if (showLoading) setLoading(false)
      }
    },
    [applySunAndRank],
  )

  const setLocation = useCallback(
    (loc: LatLng) => {
      setLocationState(loc)
      setLocationNote(null)
      void loadSpots(loc)
    },
    [loadSpots],
  )

  const locate = useCallback(() => {
    setLoading(true)
    setError(null)
    void getCurrentLocation()
      .then((result) => {
        setLocationState(result)
        setLocationNote(
          result.source === 'ip' ? 'approximate location from your network' : null,
        )
        void loadSpots(result)
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "couldn't get location")
        setLoading(false)
      })
  }, [loadSpots])

  const refresh = useCallback(() => {
    if (!location) return
    void loadSpots(location, { force: false, showLoading: true })
  }, [location, loadSpots])

  const resetLocation = useCallback(() => {
    setLocationState(null)
    setLocationNote(null)
    setData(null)
    setError(null)
    setSelectedSpot(null)
    setLoading(false)
    rawSpotsRef.current = []
    buildingsRef.current = []
    loadedAreaRef.current = null
  }, [])

  useEffect(() => {
    if (!location) return
    const id = setInterval(() => {
      applySunAndRank(location, rawSpotsRef.current)
    }, 60_000)
    return () => clearInterval(id)
  }, [location, applySunAndRank])

  return {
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
    selectSpot: setSelectedSpot,
  }
}
