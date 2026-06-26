import type { LatLng } from '../types'
import { fetchWithTimeout } from './fetch'
import { lowercaseText } from './text'

export interface GeocodeResult {
  name: string
  detail?: string
  lat: number
  lng: number
}

export interface SearchPlacesOptions {
  near?: LatLng
  limit?: number
}

function resultKey(result: GeocodeResult): string {
  return `${result.lat.toFixed(4)}:${result.lng.toFixed(4)}`
}

function formatPhotonProperties(
  props: Record<string, string | undefined>,
): { name: string; detail?: string } {
  const locationParts = [props.street, props.district, props.city].filter(
    Boolean,
  ) as string[]

  let name = props.name?.trim()
  if (!name) {
    if (props.street) {
      name = props.housenumber
        ? `${props.housenumber} ${props.street}`
        : props.street
    } else if (props.city) {
      name = props.city
    } else if (props.osm_value) {
      name = props.osm_value.replace(/_/g, ' ')
    } else {
      name = 'place'
    }
  }

  const detail =
    locationParts.length > 0
      ? lowercaseText(locationParts.join(', '))
      : undefined

  return { name: lowercaseText(name), detail }
}

async function searchPhoton(
  query: string,
  near?: LatLng,
  limit = 8,
): Promise<GeocodeResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    lang: 'en',
  })

  if (near) {
    params.set('lat', String(near.lat))
    params.set('lon', String(near.lng))
    params.set('zoom', '14')
    params.set('location_bias_scale', '0.35')
  }

  const res = await fetchWithTimeout(
    `https://photon.komoot.io/api/?${params}`,
    { headers: { Accept: 'application/json' } },
    12_000,
  )

  if (!res.ok) {
    throw new Error("couldn't search for that place")
  }

  const data = (await res.json()) as {
    features: {
      geometry: { coordinates: [number, number] }
      properties: Record<string, string | undefined>
    }[]
  }

  return data.features.map((feature) => {
    const [lng, lat] = feature.geometry.coordinates
    const formatted = formatPhotonProperties(feature.properties)
    return { ...formatted, lat, lng }
  })
}

function formatNominatimName(displayName: string): { name: string; detail?: string } {
  const parts = displayName.split(',').map((part) => part.trim())
  if (parts.length <= 1) {
    return { name: lowercaseText(displayName) }
  }

  return {
    name: lowercaseText(parts[0]),
    detail: lowercaseText(parts.slice(1).join(', ')),
  }
}

async function searchNominatim(query: string, limit = 5): Promise<GeocodeResult[]> {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: String(limit),
    addressdetails: '0',
  })

  const res = await fetchWithTimeout(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BaskApp/1.0 (sunny spot finder)',
      },
    },
    12_000,
  )

  if (!res.ok) {
    throw new Error("couldn't search for that place")
  }

  const data = (await res.json()) as {
    display_name: string
    lat: string
    lon: string
  }[]

  return data.map((item) => {
    const formatted = formatNominatimName(item.display_name)
    return {
      ...formatted,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }
  })
}

export async function searchPlaces(
  query: string,
  options: SearchPlacesOptions = {},
): Promise<GeocodeResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 2) return []

  const limit = options.limit ?? 8
  const near = options.near

  const [photonResult, nominatimResult] = await Promise.allSettled([
    searchPhoton(trimmed, near, limit),
    searchNominatim(trimmed, 5),
  ])

  const merged: GeocodeResult[] = []
  const seen = new Set<string>()

  for (const batch of [photonResult, nominatimResult]) {
    if (batch.status !== 'fulfilled') continue

    for (const item of batch.value) {
      const key = resultKey(item)
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(item)
      if (merged.length >= limit) return merged
    }
  }

  if (merged.length === 0 && photonResult.status === 'rejected' && nominatimResult.status === 'rejected') {
    throw photonResult.reason
  }

  return merged
}

export function resultToLocation(result: GeocodeResult): LatLng {
  return { lat: result.lat, lng: result.lng }
}
