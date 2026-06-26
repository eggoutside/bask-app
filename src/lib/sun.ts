import * as SunCalc from 'suncalc'
import type { LatLng, SunInfo } from '../types'

/** Anchor to local calendar day so SunCalc returns today's sunrise/sunset, not UTC's. */
function localDayAnchor(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0)
}

/** SunCalc v1 used radians; v2 uses degrees. Also undo accidental radian conversion on v2 values. */
function normalizeAltitude(altitude: number): number {
  const abs = Math.abs(altitude)
  if (abs <= 1.5) return (altitude * 180) / Math.PI
  if (abs <= 90) return altitude
  return (altitude * Math.PI) / 180
}

function normalizeAzimuthFromNorth(azimuth: number): number {
  const abs = Math.abs(azimuth)
  if (abs <= Math.PI * 2 + 0.01) {
    return (((azimuth * 180) / Math.PI + 180) % 360 + 360) % 360
  }
  return ((azimuth % 360) + 360) % 360
}

/** SunCalc v2: altitude and azimuth are in degrees; azimuth is clockwise from north. */
export function getSunInfo(location: LatLng, date = new Date()): SunInfo {
  const pos = SunCalc.getPosition(date, location.lat, location.lng)
  const times = SunCalc.getTimes(localDayAnchor(date), location.lat, location.lng)

  const altitudeDeg = normalizeAltitude(pos.altitude)
  const bearingFromNorth = normalizeAzimuthFromNorth(pos.azimuth)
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
