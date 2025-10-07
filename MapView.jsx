import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker as LeafletMarker, Popup } from 'react-leaflet';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { fetchPrediction } from './Api';

function MapView({ location, onBack, onPredict }) {
  const position = [location.lat, location.lng];
  const [isLoading, setIsLoading] = useState(false);
  const [activityInput, setActivityInput] = useState('hike');
  const [dateInput, setDateInput] = useState('2026-01-12');

  const handleGetPrediction = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const predictionData = await fetchPrediction({
      latitude: location.lat,
      longitude: location.lng,
      activity: activityInput,
      date: dateInput,
    });

    predictionData.date = dateInput;
    predictionData.location = location;
    
    onPredict(predictionData);
  };

  return (
    <div className="map-details-container">
      <div className="map-container-wrapper">
        <MapContainer center={position} zoom={13} style={{ width: '100%', height: '100%' }}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <LeafletMarker position={position}><Popup>{location.name}</Popup></LeafletMarker>
        </MapContainer>
      </div>

      <div className="panel-container">
        <div className="panel-content">
          <button onClick={onBack} className="back-button">
            <ArrowLeft size={20} />
            <span style={{ marginLeft: '0.5rem' }}>Back to Globe</span>
          </button>

          <h1 className="title">{location.name}</h1>
          <p className="subtitle">Coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>

          <h3 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Plan a Future Activity</h3>

          <form onSubmit={handleGetPrediction} className="form">
            <input type="text" placeholder="Activity (e.g., hike, run, picnic)" value={activityInput} onChange={(e) => setActivityInput(e.target.value)} />
            <input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)} />
            <button type="submit" disabled={isLoading}>
              {isLoading ? (<><Loader2 className="spinner" size={20} /><span style={{ marginLeft: '0.5rem' }}>Analyzing...</span></>) : ('Get Prediction')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MapView;
