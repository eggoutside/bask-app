export type SpotCategory =
  | 'park'
  | 'grass'
  | 'bench'
  | 'outdoor_dining'
  | 'recreation'

export interface LatLng {
  lat: number
  lng: number
}

export interface SunInfo {
  altitude: number
  azimuth: number
  bearingFromNorth: number
  isUp: boolean
  sunrise: Date
  sunset: Date
  minutesUntilSunset: number
}

export interface RawSpot {
  id: string
  name: string
  category: SpotCategory
  lat: number
  lng: number
  tags: Record<string, string>
}

export interface Building {
  id: string
  centroid: LatLng
  footprint: LatLng[]
  heightM: number
  halfWidthM: number
}

export interface NeighborhoodData {
  spots: RawSpot[]
  buildings: Building[]
}

export interface SunnySpot extends RawSpot {
  distanceM: number
  sunScore: number
  relaxScore: number
  totalScore: number
  inSun: boolean
  sunUntilMinutes: number | null
}

export interface BaskData {
  spots: SunnySpot[]
  sun: SunInfo
}

export interface RouteDestination {
  lat: number
  lng: number
  name: string
}

export interface SunnyRoute {
  origin: RouteDestination
  destination: RouteDestination
  points: LatLng[]
  segments: { points: LatLng[]; inSun: boolean }[]
  distanceM: number
  durationMin: number
  sunnyPercent: number
  sunnyDistanceM: number
}
