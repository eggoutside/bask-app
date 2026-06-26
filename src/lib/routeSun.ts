import * as turf from '@turf/turf'
import { haversineM } from './geo'
import { spotInSun } from './shade'
import type { Building, LatLng, SunInfo } from '../types'

export interface RouteSegment {
  points: LatLng[]
  inSun: boolean
}

export interface ScoredRoute {
  points: LatLng[]
  segments: RouteSegment[]
  distanceM: number
  durationMin: number
  sunnyPercent: number
  sunnyDistanceM: number
}

const SAMPLE_STEP_M = 15
const MAX_SAMPLES = 180
const MAX_BUILDINGS = 400

function sampleStepM(lengthM: number): number {
  return Math.max(SAMPLE_STEP_M, lengthM / MAX_SAMPLES)
}

function downsamplePoints(points: LatLng[], maxPoints: number): LatLng[] {
  if (points.length <= maxPoints) return points
  const step = Math.ceil(points.length / maxPoints)
  const sampled: LatLng[] = []
  for (let i = 0; i < points.length; i += step) sampled.push(points[i])
  const last = points[points.length - 1]
  if (sampled[sampled.length - 1] !== last) sampled.push(last)
  return sampled
}

/** Keep scoring fast by ignoring distant buildings along long routes. */
export function buildingsNearRoute(
  buildings: Building[],
  points: LatLng[],
  maxDistM = 150,
): Building[] {
  if (buildings.length <= MAX_BUILDINGS) return buildings
  const anchors = downsamplePoints(points, 48)
  const near = buildings.filter((building) =>
    anchors.some((point) => haversineM(building.centroid, point) <= maxDistM),
  )
  return near.slice(0, MAX_BUILDINGS)
}

function buildRouteSegments(
  points: LatLng[],
  buildings: Building[],
  sun: SunInfo,
  stepM: number,
): RouteSegment[] {
  if (points.length < 2) return []

  const line = turf.lineString(points.map((p) => [p.lng, p.lat]))
  const lengthM = turf.length(line, { units: 'meters' })
  const segments: RouteSegment[] = []

  let currentInSun: boolean | null = null
  let currentPoints: LatLng[] = []

  const addSegment = (inSun: boolean) => {
    if (currentPoints.length >= 2) {
      segments.push({ points: [...currentPoints], inSun })
    }
    currentPoints = currentPoints.length > 0 ? [currentPoints[currentPoints.length - 1]] : []
    currentInSun = inSun
  }

  for (let d = 0; d <= lengthM; d += stepM) {
    const along = turf.along(line, d, { units: 'meters' })
    const [lng, lat] = along.geometry.coordinates
    const loc = { lat, lng }
    const inSun = spotInSun(loc, buildings, sun)

    if (currentInSun === null) {
      currentInSun = inSun
      currentPoints = [loc]
      continue
    }

    if (inSun !== currentInSun) {
      currentPoints.push(loc)
      addSegment(currentInSun)
      currentPoints.push(loc)
      currentInSun = inSun
    } else {
      currentPoints.push(loc)
    }
  }

  const end = points[points.length - 1]
  if (
    currentPoints.length === 0 ||
    turf.distance(
      turf.point([currentPoints[currentPoints.length - 1].lng, currentPoints[currentPoints.length - 1].lat]),
      turf.point([end.lng, end.lat]),
      { units: 'meters' },
    ) > 1
  ) {
    currentPoints.push(end)
  }

  if (currentPoints.length >= 2 && currentInSun !== null) {
    segments.push({ points: currentPoints, inSun: currentInSun })
  }

  return segments
}

/** Score a walking route by sampling sun exposure along the path. */
export function scoreRoute(
  points: LatLng[],
  buildings: Building[],
  sun: SunInfo,
  distanceM: number,
  durationSec: number,
): ScoredRoute {
  const line = turf.lineString(points.map((p) => [p.lng, p.lat]))
  const lengthM = turf.length(line, { units: 'meters' })
  const stepM = sampleStepM(lengthM)
  let sunnySamples = 0
  let totalSamples = 0

  for (let d = 0; d <= lengthM; d += stepM) {
    const along = turf.along(line, d, { units: 'meters' })
    const [lng, lat] = along.geometry.coordinates
    if (spotInSun({ lat, lng }, buildings, sun)) sunnySamples++
    totalSamples++
  }

  const sunnyPercent =
    totalSamples > 0 ? Math.round((sunnySamples / totalSamples) * 100) : 0
  const sunnyDistanceM = (sunnyPercent / 100) * distanceM

  return {
    points,
    segments: buildRouteSegments(points, buildings, sun, stepM),
    distanceM,
    durationMin: Math.max(1, Math.round(durationSec / 60)),
    sunnyPercent,
    sunnyDistanceM,
  }
}

/** Pick the route with the highest sunny percentage. */
export function pickSunniestRoute(
  alternatives: {
    points: LatLng[]
    distanceM: number
    durationSec: number
  }[],
  buildings: Building[],
  sun: SunInfo,
): ScoredRoute {
  if (alternatives.length === 0) {
    throw new Error('no walking route found')
  }

  const allPoints = alternatives.flatMap((alt) => alt.points)
  const relevantBuildings = buildingsNearRoute(buildings, allPoints)

  const scored = alternatives.map((alt) =>
    scoreRoute(alt.points, relevantBuildings, sun, alt.distanceM, alt.durationSec),
  )

  return scored.reduce((best, route) =>
    route.sunnyPercent > best.sunnyPercent ? route : best,
  )
}

/** Bounding box padded around a route for building queries. */
export function routeBbox(
  points: LatLng[],
  paddingM: number,
): { south: number; west: number; north: number; east: number } {
  const line = turf.lineString(points.map((p) => [p.lng, p.lat]))
  const buffered = turf.buffer(line, paddingM, { units: 'meters' })
  if (!buffered) {
    const [west, south, east, north] = turf.bbox(line)
    return { south, west, north, east }
  }
  const [west, south, east, north] = turf.bbox(buffered)
  return { south, west, north, east }
}
