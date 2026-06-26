import type { Building, LatLng, RawSpot, SpotCategory, SunInfo } from '../types'
import { haversineM } from './geo'
import { spotInSun, minutesRemainingInSun } from './shade'
import { sunIntensity } from './sun'

const RELAX_WEIGHTS: Record<SpotCategory, number> = {
  park: 100,
  recreation: 92,
  grass: 88,
  outdoor_dining: 85,
  bench: 72,
}

const CATEGORY_LABELS: Record<SpotCategory, string> = {
  park: 'park',
  recreation: 'recreation area',
  grass: 'grassy area',
  outdoor_dining: 'outdoor seating',
  bench: 'bench',
}

export function categoryLabel(category: SpotCategory): string {
  return CATEGORY_LABELS[category]
}

function relaxScore(category: SpotCategory, tags: Record<string, string>): number {
  let score = RELAX_WEIGHTS[category]

  if (tags.leisure === 'garden') score += 5
  if (tags.bench === 'yes') score += 8
  if (tags['drinking_water'] === 'yes') score += 3
  if (tags.shade === 'no') score += 4
  if (tags.cuisine) score += 2

  return Math.min(100, score)
}

function sunScoreForSpot(
  inSun: boolean,
  sun: SunInfo,
  distanceM: number,
): number {
  if (!inSun) return 0

  const intensity = sunIntensity(sun.altitude)
  const sunsetBonus = Math.min(15, sun.minutesUntilSunset / 4)
  const distancePenalty = Math.min(20, distanceM / 100)

  return Math.round(intensity * 70 + sunsetBonus + 15 - distancePenalty)
}

export function rankSpots(
  rawSpots: RawSpot[],
  userLocation: LatLng,
  sun: SunInfo,
  buildings: Building[] = [],
): import('../types').SunnySpot[] {
  const scored = rawSpots.map((spot) => {
    const distanceM = haversineM(userLocation, spot)
    const inSun = spotInSun(spot, buildings, sun)
    const sunScore = sunScoreForSpot(inSun, sun, distanceM)
    const relax = relaxScore(spot.category, spot.tags)
    const totalScore = inSun
      ? Math.round(sunScore * 0.55 + relax * 0.45)
      : 0

    return {
      ...spot,
      distanceM,
      sunScore,
      relaxScore: relax,
      totalScore,
      inSun,
      sunUntilMinutes: inSun ? minutesRemainingInSun(spot, buildings) : null,
    }
  })

  return scored
    .filter((s) => s.inSun && s.totalScore > 0)
    .sort((a, b) => b.totalScore - a.totalScore)
}

export function dedupeSpots(spots: RawSpot[], minDistanceM = 30): RawSpot[] {
  const kept: RawSpot[] = []

  for (const spot of spots) {
    const tooClose = kept.some(
      (k) =>
        haversineM(k, spot) < minDistanceM &&
        k.category === spot.category,
    )
    if (!tooClose) kept.push(spot)
  }

  return kept
}
