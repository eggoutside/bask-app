import { useCallback, useRef, useState } from 'react'
import { fetchBuildingsInBbox } from '../lib/overpass'
import { pickSunniestRoute, routeBbox } from '../lib/routeSun'
import { fetchWalkingRoutes } from '../lib/routing'
import { getSunInfo } from '../lib/sun'
import type { RouteDestination, SunnyRoute } from '../types'

interface UseSunnyRouteResult {
  route: SunnyRoute | null
  loading: boolean
  error: string | null
  findRoute: (origin: RouteDestination, destination: RouteDestination) => void
  clearRoute: () => void
}

export function useSunnyRoute(): UseSunnyRouteResult {
  const [route, setRoute] = useState<SunnyRoute | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  const clearRoute = useCallback(() => {
    requestIdRef.current += 1
    setRoute(null)
    setError(null)
    setLoading(false)
  }, [])

  const findRoute = useCallback((origin: RouteDestination, destination: RouteDestination) => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    void (async () => {
      try {
        const sun = getSunInfo(origin)
        if (!sun.isUp) {
          throw new Error(
            "the sun's down — sunny routes aren't available right now.",
          )
        }

        const alternatives = await fetchWalkingRoutes(origin, destination)
        if (requestId !== requestIdRef.current) return

        const allPoints = alternatives.flatMap((alt) => alt.points)
        const bbox = routeBbox(allPoints, 80)

        let buildings: Awaited<ReturnType<typeof fetchBuildingsInBbox>> = []
        try {
          buildings = await fetchBuildingsInBbox(
            bbox.south,
            bbox.west,
            bbox.north,
            bbox.east,
          )
        } catch {
          // still return a route without building shade if overpass is slow/busy
        }
        if (requestId !== requestIdRef.current) return

        const best = pickSunniestRoute(alternatives, buildings, sun)

        setRoute({
          origin,
          destination,
          points: best.points,
          segments: best.segments,
          distanceM: best.distanceM,
          durationMin: best.durationMin,
          sunnyPercent: best.sunnyPercent,
          sunnyDistanceM: best.sunnyDistanceM,
        })
      } catch (e) {
        if (requestId !== requestIdRef.current) return
        setRoute(null)
        setError(e instanceof Error ? e.message : "couldn't plan a sunny route")
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false)
        }
      }
    })()
  }, [])

  return { route, loading, error, findRoute, clearRoute }
}
