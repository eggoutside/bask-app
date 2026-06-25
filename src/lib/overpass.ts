import type { RawSpot, SpotCategory } from '../types'
import { lowercaseText } from './text'

interface OverpassElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  tags?: Record<string, string>
  geometry?: { lat: number; lon: number }[]
  center?: { lat: number; lon: number }
}

interface OverpassResponse {
  elements: OverpassElement[]
}

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

const CACHE_TTL_MS = 20 * 60 * 1000
const CACHE_PREFIX = 'bask-spots-'

const inflight = new Map<string, Promise<RawSpot[]>>()

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function cacheKey(lat: number, lng: number): string {
  return `${CACHE_PREFIX}${lat.toFixed(3)}:${lng.toFixed(3)}`
}

function readCache(key: string): RawSpot[] | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { at: number; spots: RawSpot[] }
    if (Date.now() - parsed.at > CACHE_TTL_MS) {
      sessionStorage.removeItem(key)
      return null
    }
    return parsed.spots
  } catch {
    return null
  }
}

function writeCache(key: string, spots: RawSpot[]): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), spots }))
  } catch {
    // ignore quota errors
  }
}

function centroidOf(el: OverpassElement): { lat: number; lng: number } | null {
  if (el.lat != null && el.lon != null) {
    return { lat: el.lat, lng: el.lon }
  }
  if (el.center) return { lat: el.center.lat, lng: el.center.lon }
  if (el.geometry?.length) {
    const n = el.geometry.length
    const lat = el.geometry.reduce((s, g) => s + g.lat, 0) / n
    const lng = el.geometry.reduce((s, g) => s + g.lon, 0) / n
    return { lat, lng }
  }
  return null
}

function nameFromTags(tags: Record<string, string>, fallback: string): string {
  return lowercaseText(tags.name || tags['addr:street'] || fallback)
}

function classifySpot(tags: Record<string, string>): SpotCategory | null {
  if (tags.leisure === 'park' || tags.leisure === 'garden') return 'park'
  if (tags.landuse === 'recreation_ground') return 'recreation'
  if (
    tags.landuse === 'grass' ||
    tags.natural === 'grassland' ||
    tags.leisure === 'picnic_table'
  ) {
    return 'grass'
  }
  if (tags.amenity === 'bench') return 'bench'
  if (
    ['cafe', 'restaurant', 'bar', 'biergarten', 'food_court'].includes(
      tags.amenity ?? '',
    ) &&
    (tags.outdoor_seating === 'yes' ||
      tags.outdoor_seating === 'seasonal' ||
      tags.terrace === 'yes' ||
      tags.amenity === 'biergarten')
  ) {
    return 'outdoor_dining'
  }
  return null
}

function elementToSpot(el: OverpassElement): RawSpot | null {
  const tags = el.tags ?? {}
  const category = classifySpot(tags)
  if (!category) return null

  const coords = centroidOf(el)
  if (!coords) return null

  const fallbackNames: Record<SpotCategory, string> = {
    park: 'park',
    grass: 'grassy spot',
    bench: 'bench',
    outdoor_dining: tags.amenity ?? 'outdoor seating',
    recreation: 'recreation area',
  }

  return {
    id: `${el.type}/${el.id}`,
    name: nameFromTags(tags, fallbackNames[category]),
    category,
    lat: coords.lat,
    lng: coords.lng,
    tags,
  }
}

function buildQuery(lat: number, lng: number, radiusM: number): string {
  return `
[out:json][timeout:25];
(
  node["leisure"="park"](around:${radiusM},${lat},${lng});
  way["leisure"="park"](around:${radiusM},${lat},${lng});
  relation["leisure"="park"](around:${radiusM},${lat},${lng});
  way["leisure"="garden"](around:${radiusM},${lat},${lng});
  way["landuse"="grass"](around:${radiusM},${lat},${lng});
  way["landuse"="recreation_ground"](around:${radiusM},${lat},${lng});
  way["natural"="grassland"](around:${radiusM},${lat},${lng});
  node["leisure"="picnic_table"](around:${radiusM},${lat},${lng});
  node["amenity"="bench"](around:${radiusM},${lat},${lng});
  node["amenity"~"cafe|restaurant|bar|biergarten"]["outdoor_seating"~"yes|seasonal"](around:${radiusM},${lat},${lng});
  way["amenity"~"cafe|restaurant|bar"]["outdoor_seating"~"yes|seasonal"](around:${radiusM},${lat},${lng});
  node["amenity"~"cafe|restaurant|bar"]["terrace"="yes"](around:${radiusM},${lat},${lng});
  node["amenity"="biergarten"](around:${radiusM},${lat},${lng});
);
out body geom;
`.trim()
}

async function requestOverpass(query: string): Promise<RawSpot[]> {
  let lastError = 'overpass api error'

  for (const endpoint of ENDPOINTS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (attempt > 0) await sleep(1500 * attempt)

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
      })

      if (res.status === 429 || res.status === 503) {
        lastError =
          'openstreetmap is busy (too many requests). wait a minute and try again.'
        continue
      }

      if (!res.ok) {
        lastError = `overpass api error (${res.status})`
        break
      }

      const data = (await res.json()) as OverpassResponse
      return data.elements
        .map(elementToSpot)
        .filter((s): s is RawSpot => s !== null)
    }
  }

  throw new Error(lastError)
}

async function fetchFromNetwork(
  lat: number,
  lng: number,
  radiusM: number,
): Promise<RawSpot[]> {
  const query = buildQuery(lat, lng, radiusM)
  return requestOverpass(query)
}

export async function fetchNeighborhoodData(
  lat: number,
  lng: number,
  radiusM = 1200,
  { force = false }: { force?: boolean } = {},
): Promise<RawSpot[]> {
  const key = cacheKey(lat, lng)

  if (!force) {
    const cached = readCache(key)
    if (cached) return cached
  }

  const pending = inflight.get(key)
  if (pending && !force) return pending

  const request = fetchFromNetwork(lat, lng, radiusM)
    .then((spots) => {
      writeCache(key, spots)
      return spots
    })
    .finally(() => {
      inflight.delete(key)
    })

  inflight.set(key, request)
  return request
}
