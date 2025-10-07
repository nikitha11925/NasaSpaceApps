import './App.css';
import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Globe3D from './Globe3D';
import MapView from './MapView';
import PredictionView from './PredictionView';
import ExportView from './ExportView';
import LandingPage from './LandingPage'; 

function App() {
  const GEOAPIFY_API_KEY = 'dff85e5aa67244b582d84cb1e247eae7';
  const [view, setView] = useState('LANDING'); 
  const [targetLocation, setTargetLocation] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [placeInput, setPlaceInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [zoomToLocation, setZoomToLocation] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!placeInput) return;
    setIsLoading(true);
    setError('');
    setZoomToLocation(null);

    try {
      const geoResponse = await fetch(
        `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(placeInput)}&apiKey=${GEOAPIFY_API_KEY}`
      );
      const geoData = await geoResponse.json();

      if (!geoData.features || geoData.features.length === 0) {
        throw new Error(`Could not find location: "${placeInput}"`);
      }

      const props = geoData.features[0].properties;
      const newLocation = {
        lat: props.lat,
        lng: props.lon,
        name: props.formatted,
      };
      setTargetLocation(newLocation);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkerClick = (location) => {
    setZoomToLocation(location);
  };

  const handleZoomComplete = () => {
    setView('MAP');
  };

  const handlePredict = (result) => {
    setPredictionResult(result);
    setView('PREDICTION');
  };

  const handleBackToMap = () => {
    setView('MAP');
  };

  const handleBackToGlobe = () => {
    setZoomToLocation(null);
    setView('GLOBE');
  };

  const handleExport = () => {
    setView('EXPORT');
  };

  const handleBackToPrediction = () => {
    setView('PREDICTION');
  };


  const handleStartApp = () => {
    setView('GLOBE');
  };

  return (
    <>
      
      {view === 'LANDING' && (
        <LandingPage onStart={handleStartApp} />
      )}

      {view === 'GLOBE' && (
        <div className="app-container">
          <div className="globe-container">
            <Globe3D
              targetLocation={targetLocation}
              onMarkerClick={handleMarkerClick}
              zoomToLocation={zoomToLocation}
              onZoomComplete={handleZoomComplete}
            />
          </div>

          <div className="panel-container">
            <div className="panel-content">
              <h1 className="title">ParadeCast</h1>
              <p className="subtitle">Enter any location in the world to explore.</p>

              <form onSubmit={handleSearch} className="form">
                <input
                  type="text"
                  placeholder="e.g., Paris, Tokyo, New York..."
                  value={placeInput}
                  onChange={(e) => setPlaceInput(e.target.value)}
                  disabled={isLoading}
                />
                <button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="spinner" size={20} />
                      <span style={{ marginLeft: '0.5rem' }}>Searching...</span>
                    </>
                  ) : (
                    'Search Location'
                  )}
                </button>
              </form>

              {error && <p className="error-message">{error}</p>}
              {targetLocation && <p className="instruction-text">Click the marker for a detailed map!</p>}
            </div>
          </div>
        </div>
      )}

      {view === 'MAP' && (
        <MapView location={targetLocation} onBack={handleBackToGlobe} onPredict={handlePredict} />
      )}

      {view === 'PREDICTION' && (
        <PredictionView 
          location={targetLocation} 
          result={predictionResult} 
          onBack={handleBackToMap}
          onExport={handleExport}
        />
      )}

      {view === 'EXPORT' && (
        <ExportView 
          location={targetLocation} 
          result={predictionResult} 
          onBack={handleBackToPrediction} 
        />
      )}
    </>
  );
}

export default App;
