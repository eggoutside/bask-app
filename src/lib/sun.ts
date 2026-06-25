import * as SunCalc from 'suncalc'
import type { LatLng, SunInfo } from '../types'

/** Sun azimuth in SunCalc is radians from south, positive westward. */
export function getSunInfo(location: LatLng, date = new Date()): SunInfo {
  const pos = SunCalc.getPosition(date, location.lat, location.lng)
  const times = SunCalc.getTimes(date, location.lat, location.lng)

  const bearingFromNorth =
    ((pos.azimuth * (180 / Math.PI) + 180) % 360 + 360) % 360
  const altitudeDeg = pos.altitude * (180 / Math.PI)
  const isUp = altitudeDeg > 0

  const minutesUntilSunset =
    isUp && times.sunset
      ? Math.max(0, (times.sunset.getTime() - date.getTime()) / 60_000)
      : 0

  return {
    altitude: altitudeDeg,
    azimuth: pos.azimuth,
    bearingFromNorth,
    isUp,
    sunrise: times.sunrise ?? date,
    sunset: times.sunset ?? date,
    minutesUntilSunset,
  }
}

/** Intensity factor 0–1 based on sun altitude. */
export function sunIntensity(altitudeDeg: number): number {
  if (altitudeDeg <= 0) return 0
  return Math.min(1, altitudeDeg / 55)
}

/** Estimate minutes of direct sun remaining at a point (simplified). */
export function estimateSunMinutes(
  inSun: boolean,
  sun: SunInfo,
): number | null {
  if (!inSun || !sun.isUp) return null
  return Math.round(sun.minutesUntilSunset)
}

export function formatSunTime(date: Date): string {
  return date
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .toLowerCase()
}

export function compassDirection(bearing: number): string {
  const dirs = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']
  return dirs[Math.round(bearing / 45) % 8]
}
