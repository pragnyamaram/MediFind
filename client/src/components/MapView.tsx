import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { type Pharmacy } from '@shared/schema';
import L from 'leaflet';
import { MapPin, Phone, Clock } from 'lucide-react';
import { Link } from 'wouter';

// Fix for default markers in React-Leaflet
// In a real prod app we might import assets, but this works for generated code
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface MapViewProps {
  pharmacies: Array<Pharmacy & { inStock?: boolean, price?: string }>;
  center: [number, number];
  zoom?: number;
}

export default function MapView({ pharmacies, center, zoom = 13 }: MapViewProps) {
  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-inner border border-border relative z-0">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={false} 
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {pharmacies.map((pharmacy) => (
          <Marker 
            key={pharmacy.id} 
            position={[pharmacy.latitude, pharmacy.longitude]}
            icon={icon}
          >
            <Popup className="font-sans">
              <div className="p-1 min-w-[200px]">
                <h3 className="font-bold text-slate-900 text-sm mb-1">{pharmacy.name}</h3>
                <div className="flex items-start gap-2 text-xs text-slate-500 mb-2">
                  <MapPin className="w-3 h-3 mt-0.5 shrink-0" />
                  <span>{pharmacy.address}</span>
                </div>
                
                {pharmacy.price && (
                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-md mb-2">
                    <span className="text-xs font-medium text-slate-600">Price</span>
                    <span className="font-bold text-primary">${pharmacy.price}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-2 h-2 rounded-full ${pharmacy.inStock === false ? 'bg-red-500' : 'bg-green-500'}`} />
                  <span className={`text-xs font-medium ${pharmacy.inStock === false ? 'text-red-600' : 'text-green-600'}`}>
                    {pharmacy.inStock === false ? 'Out of Stock' : 'Available'}
                  </span>
                </div>

                <Link 
                  href={`/pharmacy/${pharmacy.id}`}
                  className="block w-full text-center bg-slate-900 text-white text-xs py-2 rounded hover:bg-slate-800 transition-colors"
                >
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
