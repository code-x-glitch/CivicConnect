import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Complaint } from '../../types'
import { Link } from 'react-router-dom'

// fix default marker icons in Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({ iconRetinaUrl: markerIcon2x, iconUrl: markerIcon, shadowUrl: markerShadow })

const colorFor = (s: string) => ({ Submitted:'#646262','Under Review':'#ff9f0a','In Progress':'#007aff',Resolved:'#30d158',Rejected:'#ff3b30' } as Record<string,string>)[s] || '#646262'
const icon = (s: string) => L.divIcon({ className:'', html:`<div style="width:14px;height:14px;border-radius:9999px;background:${colorFor(s)};border:2px solid #201d1d"></div>`, iconSize:[14,14], iconAnchor:[7,7] })

export function IssuesMap({ complaints, height=360 }: { complaints: Complaint[]; height?: number }) {
  const center: [number, number] = complaints.length ? [complaints[0].latitude, complaints[0].longitude] : [40.7128, -74.006]
  return (
    <div className="map-box" style={{height}}>
      <MapContainer center={center} zoom={13} scrollWheelZoom={true}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {complaints.map(c => (
          <Marker key={c.id} position={[c.latitude, c.longitude]} icon={icon(c.status)}>
            <Popup>
              <div style={{fontFamily:'monospace', fontSize:12}}>
                <strong>{c.title}</strong><br/>
                {c.status} · {c.category}<br/>
                <Link to={`/complaints/${c.id}`}>View details</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

function Clicker({ onChange }: { onChange: (v:{lat:number;lng:number})=>void }) {
  useMapEvents({ click(e) { onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) } })
  return null
}

export function LocationPicker({ value, onChange }: { value: {lat:number; lng:number}; onChange: (v:{lat:number;lng:number})=>void }) {
  return (
    <div className="map-box" style={{height:320}}>
      <MapContainer center={[value.lat, value.lng]} zoom={13} scrollWheelZoom={true}>
        <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Clicker onChange={onChange} />
        <Marker position={[value.lat, value.lng]} />
      </MapContainer>
    </div>
  )
}
