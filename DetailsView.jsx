import React from 'react';
import { MapContainer, TileLayer, Marker as LeafletMarker, Popup } from 'react-leaflet';
import { ArrowLeft } from 'lucide-react';

function DetailsView({ location, onBack }) {
  const position = [location.lat, location.lng];

  return (
    <div className="map-view-container">
      <button onClick={onBack} className="back-button-map">
        <ArrowLeft size={20} /> Back to Globe
      </button>
      <div className="map-info-box">
        <h3>{location.name}</h3>
        <p>Coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
      </div>
      <MapContainer center={position} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LeafletMarker position={position}>
          <Popup>{location.name}</Popup>
        </LeafletMarker>
      </MapContainer>
    </div>
  );
}

export default DetailsView;