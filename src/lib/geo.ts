import L from 'leaflet'
import type { LatLng } from '../types'

const EARTH_RADIUS_M = 6_371_000

export function haversineM(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2

  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h))
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export function centroid(points: LatLng[]): LatLng {
  const lat = points.reduce((sum, p) => sum + p.lat, 0) / points.length
  const lng = points.reduce((sum, p) => sum + p.lng, 0) / points.length
  return { lat, lng }
}

export function frameMapOnSpots(
  map: L.Map,
  location: LatLng,
  _spots: LatLng[],
  selected: LatLng | null,
): void {
  if (selected) {
    map.setView([selected.lat, selected.lng], 17, { animate: false })
    return
  }

  map.setView([location.lat, location.lng], 17, { animate: false })
}

export function frameMapOnRoute(
  map: L.Map,
  origin: LatLng,
  destination: LatLng,
  routePoints: LatLng[],
): void {
  const bounds = L.latLngBounds([
    [origin.lat, origin.lng],
    [destination.lat, destination.lng],
    ...routePoints.map((p) => [p.lat, p.lng] as [number, number]),
  ])
  map.fitBounds(bounds, { padding: [48, 48], animate: false })
}
