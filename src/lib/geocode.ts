import type { LatLng } from '../types'
import { lowercaseText } from './text'

export interface GeocodeResult {
  name: string
  lat: number
  lng: number
}

export async function searchPlaces(query: string): Promise<GeocodeResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const params = new URLSearchParams({
    q: trimmed,
    format: 'json',
    limit: '5',
    addressdetails: '0',
  })

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    { headers: { Accept: 'application/json' } },
  )

  if (!res.ok) {
    throw new Error("couldn't search for that place")
  }

  const data = (await res.json()) as {
    display_name: string
    lat: string
    lon: string
  }[]

  return data.map((item) => ({
    name: lowercaseText(item.display_name),
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
  }))
}

export function resultToLocation(result: GeocodeResult): LatLng {
  return { lat: result.lat, lng: result.lng }
}
