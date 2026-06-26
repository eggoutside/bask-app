import { useLayoutEffect, useMemo } from 'react'
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png'
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'
import { mapSpotIconMarkup, mapSpotPinSize, routeDestinationPinMarkup, routeEndpointPinSize, routeStartPinMarkup, userLocationPinMarkup, userLocationPinSize } from './icons/CategoryIcon'
import { frameMapOnRoute, frameMapOnSpots } from '../lib/geo'
import type { LatLng, SunnyRoute, SunnySpot } from '../types'

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })
  ._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: iconRetina,
  iconUrl: icon,
  shadowUrl: iconShadow,
})

function MapAttributionCleanup() {
  const map = useMap()

  useLayoutEffect(() => {
    if (map.attributionControl) {
      map.removeControl(map.attributionControl)
    }
  }, [map])

  return null
}

function MapDeselectOnClick({ onDeselect }: { onDeselect: () => void }) {
  useMapEvents({
    click: () => onDeselect(),
  })
  return null
}

function MapController({
  location,
  spots,
  selected,
  spotsKey,
  expanded,
  route,
}: {
  location: LatLng
  spots: SunnySpot[]
  selected: SunnySpot | null
  spotsKey: string
  expanded: boolean
  route: SunnyRoute | null
}) {
  const map = useMap()

  useLayoutEffect(() => {
    const spotPoints = spots.map((spot) => ({
      lat: spot.lat,
      lng: spot.lng,
    }))

    const frame = () => {
      if (route) {
        frameMapOnRoute(map, route.origin, route.destination, route.points)
        return
      }

      frameMapOnSpots(
        map,
        location,
        spotPoints,
        selected ? { lat: selected.lat, lng: selected.lng } : null,
      )
    }

    frame()

    const timers = [100, 300].map((delay) =>
      window.setTimeout(() => {
        map.invalidateSize({ pan: false })
        frame()
      }, delay),
    )

    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [
    map,
    location,
    spotsKey,
    selected?.id,
    selected?.lat,
    selected?.lng,
    spots,
    expanded,
    route,
  ])

  return null
}

interface MapViewProps {
  location: LatLng
  spots: SunnySpot[]
  selectedSpot: SunnySpot | null
  onSelectSpot: (spot: SunnySpot | null) => void
  expanded?: boolean
  route?: SunnyRoute | null
}

export function MapView({
  location,
  spots,
  selectedSpot,
  onSelectSpot,
  expanded = false,
  route = null,
}: MapViewProps) {
  const userLocation = route?.origin ?? location
  const mapCenter = useMemo(() => userLocation, [userLocation.lat, userLocation.lng])

  const spotsKey = useMemo(
    () => spots.map((spot) => `${spot.id}:${spot.lat.toFixed(5)},${spot.lng.toFixed(5)}`).join('|'),
    [spots],
  )

  const userPin = useMemo(() => {
    const { width, height } = userLocationPinSize()
    return L.divIcon({
      className: 'sun-ray-marker',
      html: userLocationPinMarkup(),
      iconSize: [width, height],
      iconAnchor: [width / 2, height],
    })
  }, [])

  const routeStartPin = useMemo(() => {
    const { width, height } = routeEndpointPinSize()
    return L.divIcon({
      className: 'sun-ray-marker',
      html: routeStartPinMarkup(),
      iconSize: [width, height],
      iconAnchor: [width / 2, height],
    })
  }, [])

  const routeDestinationPin = useMemo(() => {
    const { width, height } = routeEndpointPinSize()
    return L.divIcon({
      className: 'sun-ray-marker',
      html: routeDestinationPinMarkup(),
      iconSize: [width, height],
      iconAnchor: [width / 2, height],
    })
  }, [])

  return (
    <MapContainer
      center={[mapCenter.lat, mapCenter.lng]}
      zoom={17}
      className="h-full w-full"
      scrollWheelZoom
      attributionControl={false}
    >
      <TileLayer
        attribution=""
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />

      <MapAttributionCleanup />
      <MapDeselectOnClick onDeselect={() => onSelectSpot(null)} />
      <MapController
        location={location}
        spots={spots}
        selected={selectedSpot}
        spotsKey={spotsKey}
        expanded={expanded}
        route={route}
      />

      {route?.segments.map((segment, index) => (
        <Polyline
          key={`route-seg-${index}`}
          positions={segment.points.map((p) => [p.lat, p.lng] as [number, number])}
          pathOptions={{
            color: segment.inSun ? '#e8b898' : '#c4b5ad',
            weight: segment.inSun ? 6 : 5,
            opacity: segment.inSun ? 0.95 : 0.7,
            lineCap: 'round',
            lineJoin: 'round',
          }}
        />
      ))}

      <Marker
        position={[userLocation.lat, userLocation.lng]}
        icon={route ? routeStartPin : userPin}
        zIndexOffset={2000}
      />

      {route && (
        <Marker
          position={[route.destination.lat, route.destination.lng]}
          icon={routeDestinationPin}
          zIndexOffset={1500}
        />
      )}

      {spots.map((spot) => {
        const isSelected = selectedSpot?.id === spot.id
        const { width, height } = mapSpotPinSize(isSelected)

        const spotIcon = L.divIcon({
          className: 'sun-ray-marker',
          html: mapSpotIconMarkup(spot.category, { selected: isSelected }),
          iconSize: [width, height],
          iconAnchor: [width / 2, height],
        })

        return (
          <Marker
            key={spot.id}
            position={[spot.lat, spot.lng]}
            icon={spotIcon}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{
              click: (e) => {
                L.DomEvent.stopPropagation(e)
                onSelectSpot(isSelected ? null : spot)
              },
            }}
          />
        )
      })}
    </MapContainer>
  )
}
