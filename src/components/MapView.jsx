import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { AlertCircle } from 'lucide-react';

// Fix for default marker icons in Leaflet with Vite
if (typeof window !== 'undefined') {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  });
}

// Custom icon for urgent requests
const createUrgentIcon = () => {
  if (typeof window === 'undefined') return null;
  return L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

// Custom icon for normal requests
const createNormalIcon = () => {
  if (typeof window === 'undefined') return null;
  return L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

// Custom icon for users
const createUserIcon = () => {
  if (typeof window === 'undefined') return null;
  return L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [20, 32],
    iconAnchor: [10, 32],
    popupAnchor: [1, -32],
    shadowSize: [32, 32]
  });
};

// Calculate distance between two coordinates (Haversine formula) in km
const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const MapContent = ({ currentUser, users, requests }) => {
  // Get current user's coordinates (default to first user if not set)
  const currentUserObj = users.find(u => u.id === currentUser?.id || u.email === currentUser);
  const centerCoords = currentUserObj?.coordinates || { lat: 40.7128, lng: -74.0060 };

  // Filter requests within 5-6km radius
  const nearbyRequests = requests.filter(request => {
    if (!request.coordinates || !centerCoords) return false;
    const distance = calculateDistance(
      centerCoords.lat,
      centerCoords.lng,
      request.coordinates.lat,
      request.coordinates.lng
    );
    return distance >= 5 && distance <= 6;
  });

  // Get users within radius
  const nearbyUsers = users.filter(user => {
    if (!user.coordinates || user.id === currentUserObj?.id) return false;
    const distance = calculateDistance(
      centerCoords.lat,
      centerCoords.lng,
      user.coordinates.lat,
      user.coordinates.lng
    );
    return distance >= 5 && distance <= 6;
  });

  return (
    <MapContainer
      center={[centerCoords.lat, centerCoords.lng]}
      zoom={12}
      style={{ height: '100%', width: '100%', borderRadius: '0.5rem' }}
      scrollWheelZoom={false}
      key={`map-${centerCoords.lat}-${centerCoords.lng}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Radius circle */}
      <Circle
        center={[centerCoords.lat, centerCoords.lng]}
        radius={5500} // 5.5km in meters
        pathOptions={{ color: '#B0C0BD', fillColor: '#B0C0BD', fillOpacity: 0.1, weight: 2 }}
      />

      {/* Current user marker */}
      <Marker position={[centerCoords.lat, centerCoords.lng]}>
        <Popup>
          <div className="text-sm">
            <strong>You are here</strong>
            <p className="text-xs text-taupe mt-1">{currentUserObj?.name || 'Current Location'}</p>
          </div>
        </Popup>
      </Marker>

      {/* Nearby requests markers */}
      {nearbyRequests.map((request) => {
        const requestUser = users.find(u => u.id === request.userId);
        const icon = request.urgency === 'Urgent' ? createUrgentIcon() : createNormalIcon();
        
        if (!request.coordinates) return null;
        
        return (
          <Marker
            key={request.id}
            position={[request.coordinates.lat, request.coordinates.lng]}
            icon={icon || undefined}
          >
            <Popup>
              <div className="text-sm min-w-[200px]">
                <div className="flex items-center gap-2 mb-2">
                  <strong>{request.title}</strong>
                  {request.urgency === 'Urgent' && (
                    <span className="bg-red-100 text-red-700 text-xs px-2 py-0.5 rounded flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Urgent
                    </span>
                  )}
                </div>
                <p className="text-xs text-taupe mb-2">{request.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-sage/20 px-2 py-1 rounded">{request.category}</span>
                  <span className="text-taupe">
                    by {requestUser?.name || 'Unknown'}
                  </span>
                </div>
                <p className="text-xs text-taupe mt-2">{request.location}</p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Nearby users markers */}
      {nearbyUsers.map((user) => {
        if (!user.coordinates) return null;
        
        const userRequests = requests.filter(r => r.userId === user.id && !r.solved);
        const userIcon = createUserIcon();
        
        return (
          <Marker
            key={user.id}
            position={[user.coordinates.lat, user.coordinates.lng]}
            icon={userIcon || undefined}
          >
            <Popup>
              <div className="text-sm">
                <strong>{user.name}</strong>
                <p className="text-xs text-taupe mt-1">{user.city}</p>
                {userRequests.length > 0 && (
                  <p className="text-xs text-sage mt-1">
                    {userRequests.length} active request{userRequests.length > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export const MapView = ({ currentUser, users, requests }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || typeof window === 'undefined') {
    return (
      <div style={{ height: '100%', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f7f7' }}>
        <p className="text-taupe">Loading map...</p>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <MapContent currentUser={currentUser} users={users} requests={requests} />
    </div>
  );
};
