
import { useEffect, useState } from 'react'
import { useThemeValue } from '../../lib/theme'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Complaint } from '../../types'
import { Link } from 'react-router-dom'

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const statusColor = (s: string) => {
  const dark = document.documentElement.dataset.theme === 'dark'
  return (({
    Submitted: dark ? '#8495AC' : '#646262',
    'Under Review': dark ? '#FBBF24' : '#ff9f0a',
    'In Progress': dark ? '#60A5FA' : '#007aff',
    Resolved: dark ? '#34D399' : '#30d158',
    Rejected: dark ? '#FB7185' : '#ff3b30',
  } as Record<string, string>)[s] || (dark ? '#8495AC' : '#646262'))
}

const icon = (s: string) => {
  const dark = document.documentElement.dataset.theme === 'dark'
  const ring = dark ? '#17243A' : '#201d1d'
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:9999px;background:${statusColor(s)};border:2px solid ${ring};box-shadow:0 1px 4px rgba(0,0,0,.25)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

const locationIcon = () => {
  const dark = document.documentElement.dataset.theme === 'dark'
  const border = dark ? '#17243A' : 'white'
  const bg = dark ? '#60A5FA' : '#1685F8'
  return L.divIcon({
    className: '',
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${bg};border:3px solid ${border};box-shadow:0 1px 8px rgba(0,0,0,.4)"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

const fallbackCenter: [number, number] = [20.5937, 78.9629]

export function IssuesMap({
  complaints,
  height = 360,
}: {
  complaints: Complaint[]
  height?: number
}) {
  const theme = useThemeValue()
  const center: [number, number] = complaints.length
    ? [complaints[0].latitude, complaints[0].longitude]
    : fallbackCenter

  return (
    <div className="map-box" style={{ height }}>
      <MapContainer center={center} zoom={13} scrollWheelZoom={true}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {complaints.map(c => (
          <Marker
            key={`${c.id}-${theme}`}
            position={[c.latitude, c.longitude]}
            icon={icon(c.status)}
          >
            <Popup>
              <div style={{ fontFamily: 'inherit', fontSize: 12, color: 'var(--ink)' }}>
                <strong>{c.title}</strong>
                <br />
                {c.status} · {c.category}
                <br />
                <Link to={`/complaints/${c.id}`}>View details</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

function MapUpdater({ position }: { position: { lat: number; lng: number } }) {
  const map = useMap()

  useEffect(() => {
    map.setView([position.lat, position.lng], map.getZoom())
  }, [map, position.lat, position.lng])

  return null
}

function Clicker({
  onChange,
}: {
  onChange: (v: { lat: number; lng: number }) => void
}) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })

  return null
}

export function LocationPicker({
  value,
  onChange,
}: {
  value: { lat: number; lng: number }
  onChange: (v: { lat: number; lng: number }) => void
}) {
  useThemeValue()
  const [gpsMessage, setGpsMessage] = useState('Finding your current location...')
  const [locating, setLocating] = useState(false)

  const locateMe = () => {
    if (!navigator.geolocation) {
      setGpsMessage('GPS is not supported. You can drag the marker or tap the map.')
      return
    }

    setLocating(true)
    setGpsMessage('Finding your current location...')

    navigator.geolocation.getCurrentPosition(
      position => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }

        onChange(coords)
        setGpsMessage('Showing your current location. Drag the blue marker to move it.')
        setLocating(false)
      },
      () => {
        setGpsMessage('Location unavailable or permission denied. Drag the marker or tap the map to select a location.')
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    )
  }

  useEffect(() => {
    locateMe()
  }, [])

  const handleDragEnd = (event: L.DragEndEvent) => {
    const marker = event.target as L.Marker
    const position = marker.getLatLng()

    onChange({ lat: position.lat, lng: position.lng })
    setGpsMessage('Selected problem location updated.')
  }

  return (
    <div>
      <div className="map-box" style={{ height: 320, position: 'relative' }}>
        <MapContainer
          center={[value.lat, value.lng]}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater position={value} />
          <Clicker onChange={onChange} />

          <Marker
            position={[value.lat, value.lng]}
            icon={locationIcon()}
            draggable={true}
            eventHandlers={{ dragend: handleDragEnd }}
          />
        </MapContainer>

        <button
          type="button"
          className="btn secondary"
          onClick={locateMe}
          disabled={locating}
          style={{
            position: 'absolute',
            zIndex: 1000,
            top: 12,
            right: 12,
            height: 38,
            padding: '0 12px',
          }}
        >
          {locating ? 'Locating...' : 'Locate Me'}
        </button>
      </div>

      <p className="help" style={{ marginTop: 8 }}>
        {gpsMessage}
      </p>
      <p className="help">
        Drag the blue marker to the problem location, or tap anywhere on the map.
        <br />
        Selected: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
      </p>
    </div>
  )
}
