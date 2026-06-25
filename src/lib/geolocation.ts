import type { LatLng } from '../types'

export interface LocatedPosition extends LatLng {
  source: 'gps' | 'ip'
}

function messageForError(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return 'location blocked in this browser.'
    case err.POSITION_UNAVAILABLE:
      return "couldn't find your position."
    case err.TIMEOUT:
      return 'location timed out.'
    default:
      return "couldn't get location."
  }
}

async function isGeolocationDenied(): Promise<boolean> {
  if (!navigator.permissions) return false
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' })
    return result.state === 'denied'
  } catch {
    return false
  }
}

function requestGps(options: PositionOptions): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      reject,
      options,
    )
  })
}

async function tryGps(): Promise<LatLng> {
  if (!navigator.geolocation) {
    throw new Error('unsupported')
  }

  if (!window.isSecureContext) {
    throw new Error('insecure')
  }

  if (await isGeolocationDenied()) {
    throw new Error('denied')
  }

  try {
    return await requestGps({
      enableHighAccuracy: false,
      timeout: 8_000,
      maximumAge: 300_000,
    })
  } catch (first) {
    if (!(first instanceof GeolocationPositionError)) throw first
    if (first.code === first.PERMISSION_DENIED) throw first

    return requestGps({
      enableHighAccuracy: true,
      timeout: 12_000,
      maximumAge: 60_000,
    })
  }
}

async function fetchApproximateLocation(): Promise<LatLng> {
  const res = await fetch('https://ipwho.is/')
  if (!res.ok) {
    throw new Error("couldn't get approximate location")
  }

  const data = (await res.json()) as {
    success?: boolean
    latitude?: number
    longitude?: number
  }

  if (
    !data.success ||
    data.latitude == null ||
    data.longitude == null ||
    Number.isNaN(data.latitude) ||
    Number.isNaN(data.longitude)
  ) {
    throw new Error("couldn't get approximate location")
  }

  return { lat: data.latitude, lng: data.longitude }
}

export function isEmbeddedBrowser(): boolean {
  return /Electron|Cursor/i.test(navigator.userAgent)
}

export async function getCurrentLocation(): Promise<LocatedPosition> {
  try {
    const coords = await tryGps()
    return { ...coords, source: 'gps' }
  } catch {
    try {
      const coords = await fetchApproximateLocation()
      return { ...coords, source: 'ip' }
    } catch {
      throw new Error(
        isEmbeddedBrowser()
          ? "gps isn't available in cursor's browser. search for your neighborhood below, or open this page in chrome or safari."
          : "couldn't get location. search for your neighborhood below.",
      )
    }
  }
}

export function locateErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (err instanceof GeolocationPositionError) return messageForError(err)
  return "couldn't get location"
}
