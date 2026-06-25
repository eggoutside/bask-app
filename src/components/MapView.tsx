import { useLayoutEffect, useMemo } from 'react'
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png'
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'
import { mapSpotIconMarkup, mapSpotPinSize, userLocationPinMarkup, userLocationPinSize } from './icons/CategoryIcon'
import { frameMapOnSpots } from '../lib/geo'
import type { LatLng, SunnySpot } from '../types'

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
}: {
  location: LatLng
  spots: SunnySpot[]
  selected: SunnySpot | null
  spotsKey: string
  expanded: boolean
}) {
  const map = useMap()

  useLayoutEffect(() => {
    const spotPoints = spots.map((spot) => ({
      lat: spot.lat,
      lng: spot.lng,
    }))

    const frame = () =>
      frameMapOnSpots(
        map,
        location,
        spotPoints,
        selected ? { lat: selected.lat, lng: selected.lng } : null,
      )

    frame()

    const timers = [100, 300].map((delay) =>
      window.setTimeout(() => {
        map.invalidateSize({ pan: false })
        frame()
      }, delay),
    )

    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [map, location, spotsKey, selected?.id, selected?.lat, selected?.lng, spots, expanded])

  return null
}

interface MapViewProps {
  location: LatLng
  spots: SunnySpot[]
  selectedSpot: SunnySpot | null
  onSelectSpot: (spot: SunnySpot | null) => void
  expanded?: boolean
}

export function MapView({
  location,
  spots,
  selectedSpot,
  onSelectSpot,
  expanded = false,
}: MapViewProps) {
  const mapCenter = useMemo(() => location, [location])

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
      />

      <Marker
        position={[location.lat, location.lng]}
        icon={userPin}
        zIndexOffset={2000}
      />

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
