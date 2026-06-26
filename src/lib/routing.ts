import type { LatLng } from '../types'
import { fetchWithTimeout } from './fetch'

export interface RouteAlternative {
  points: LatLng[]
  distanceM: number
  durationSec: number
}

interface OsrmRouteResponse {
  code: string
  routes?: {
    geometry: { coordinates: [number, number][] }
    distance: number
    duration: number
  }[]
  message?: string
}

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/foot'

function decodeCoordinates(coords: [number, number][]): LatLng[] {
  return coords.map(([lng, lat]) => ({ lat, lng }))
}

/** Fetch walking route alternatives between two points via OSRM. */
export async function fetchWalkingRoutes(
  from: LatLng,
  to: LatLng,
): Promise<RouteAlternative[]> {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`
  const params = new URLSearchParams({
    overview: 'full',
    geometries: 'geojson',
    alternatives: 'true',
    steps: 'false',
  })

  const res = await fetchWithTimeout(`${OSRM_BASE}/${coords}?${params}`, undefined, 20_000)
  if (!res.ok) {
    throw new Error("couldn't find a walking route")
  }

  const data = (await res.json()) as OsrmRouteResponse
  if (data.code !== 'Ok' || !data.routes?.length) {
    throw new Error(data.message ?? 'no walking route found')
  }

  return data.routes.map((route) => ({
    points: decodeCoordinates(route.geometry.coordinates),
    distanceM: route.distance,
    durationSec: route.duration,
  }))
}
