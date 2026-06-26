import * as turf from '@turf/turf'
import type { Building, LatLng, SunInfo } from '../types'
import { getSunInfo } from './sun'

const DEFAULT_HEIGHT_M = 10
const METERS_PER_LEVEL = 3
const MIN_SUN_ALTITUDE_DEG = 2
const MAX_SHADOW_DISTANCE_M = 800

function angleDifferenceDeg(a: number, b: number): number {
  let diff = Math.abs(a - b) % 360
  if (diff > 180) diff = 360 - diff
  return diff
}

/** Parse building height from common OpenStreetMap tags (meters). */
export function parseBuildingHeight(tags: Record<string, string>): number {
  if (tags.height) {
    const match = tags.height.match(/([\d.]+)/)
    if (match) {
      let h = parseFloat(match[1])
      if (/ft|feet|'/i.test(tags.height)) h *= 0.3048
      return h
    }
  }

  if (tags['building:levels']) {
    const levels = parseFloat(tags['building:levels'])
    if (!Number.isNaN(levels)) return levels * METERS_PER_LEVEL
  }

  if (tags['roof:height']) {
    const match = tags['roof:height'].match(/([\d.]+)/)
    if (match) return parseFloat(match[1])
  }

  const type = tags.building
  if (type === 'skyscraper' || type === 'tower') return 50
  if (type === 'apartments' || type === 'commercial' || type === 'office') {
    return 15
  }
  if (type === 'residential' || type === 'house' || type === 'detached') {
    return 8
  }

  return DEFAULT_HEIGHT_M
}

function footprintHalfWidthM(footprint: LatLng[]): number {
  if (footprint.length < 2) return 5

  const ring = footprint.map((p) => [p.lng, p.lat] as [number, number])
  ring.push(ring[0])
  const poly = turf.polygon([ring])
  const [minLng, minLat, maxLng, maxLat] = turf.bbox(poly)
  const corner = turf.point([minLng, minLat])
  const opposite = turf.point([maxLng, maxLat])
  const diagonalM = turf.distance(corner, opposite, { units: 'meters' })
  return Math.max(3, diagonalM / 2)
}

export function buildingFromFootprint(
  id: string,
  footprint: LatLng[],
  tags: Record<string, string>,
): Building | null {
  if (footprint.length < 3) return null

  const ring = footprint.map((p) => [p.lng, p.lat] as [number, number])
  ring.push(ring[0])
  const poly = turf.polygon([ring])
  const center = turf.centroid(poly)
  const [lng, lat] = center.geometry.coordinates

  return {
    id,
    centroid: { lat, lng },
    footprint,
    heightM: parseBuildingHeight(tags),
    halfWidthM: footprintHalfWidthM(footprint),
  }
}

function distanceToFootprintM(spot: LatLng, footprint: LatLng[]): number {
  const spotPt = turf.point([spot.lng, spot.lat])
  const ring = footprint.map((p) => [p.lng, p.lat] as [number, number])
  ring.push(ring[0])
  const poly = turf.polygon([ring])

  if (turf.booleanPointInPolygon(spotPt, poly)) return 0

  return turf.pointToPolygonDistance(spotPt, poly, { units: 'meters' })
}

function buildingBlocksSun(
  spot: LatLng,
  building: Building,
  sun: SunInfo,
): boolean {
  const distM = distanceToFootprintM(spot, building.footprint)
  if (distM > MAX_SHADOW_DISTANCE_M) return false

  const spotPt = turf.point([spot.lng, spot.lat])
  const buildingPt = turf.point([building.centroid.lng, building.centroid.lat])
  const bearing = turf.bearing(spotPt, buildingPt)
  const angleDiff = angleDifferenceDeg(bearing, sun.bearingFromNorth)

  const angularHalfWidth =
    (Math.atan(building.halfWidthM / Math.max(distM, 1)) * 180) / Math.PI
  if (angleDiff > angularHalfWidth + 8) return false

  const sunAltRad =
    (Math.max(sun.altitude, MIN_SUN_ALTITUDE_DEG) * Math.PI) / 180
  const maxShadowReach = building.heightM / Math.tan(sunAltRad)
  if (distM > maxShadowReach + building.halfWidthM) return false

  const topAngle = Math.atan(building.heightM / Math.max(distM, 1))
  return topAngle >= sunAltRad
}

/** True when a building blocks direct sunlight at this spot. */
export function isSpotShadedByBuildings(
  spot: LatLng,
  buildings: Building[],
  sun: SunInfo,
): boolean {
  if (!sun.isUp) return true

  for (const building of buildings) {
    if (buildingBlocksSun(spot, building, sun)) return true
  }

  return false
}

export function spotInSun(
  spot: LatLng,
  buildings: Building[],
  sun: SunInfo,
): boolean {
  return sun.isUp && !isSpotShadedByBuildings(spot, buildings, sun)
}

/** Minutes until a spot loses direct sun (building shade or sunset), sampled every 15 min. */
export function minutesRemainingInSun(
  spot: LatLng,
  buildings: Building[],
  date = new Date(),
): number | null {
  const sun = getSunInfo(spot, date)
  if (!spotInSun(spot, buildings, sun)) return null

  const maxMin = Math.ceil(sun.minutesUntilSunset)
  if (maxMin <= 0) return null

  for (let m = 15; m < maxMin; m += 15) {
    const future = new Date(date.getTime() + m * 60_000)
    if (!spotInSun(spot, buildings, getSunInfo(spot, future))) {
      return m
    }
  }

  return maxMin
}
