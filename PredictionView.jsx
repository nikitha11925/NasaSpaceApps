import React, { useState } from 'react';
import { ArrowLeft, CloudRain, Sun, Snowflake, Wind, Droplets, Eye, CheckCircle, XCircle, ChevronDown, FileText } from 'lucide-react';
import WeatherFx from './WeatherFX';

const DetailRow = ({ label, value }) => (
  <div className="detail-row">
    <span>{label}:</span>
    <span>{value || 'N/A'}</span>
  </div>
);

function RadialMetricCard({ icon, title, data, isExpanded, onClick }) {
  const Icon = icon;
  const chance = data?.chance || 0;
  const style = {
    '--percentage': (chance * 100).toFixed(0),
    '--color': title === 'Rain' ? '#38bdf8' : title === 'Heat' ? '#f59e0b' : title === 'Cold' ? '#67e8f9' : '#a78bfa'
  };

  let details = null;
  if (data) {
    if (title === 'Rain') details = <> <DetailRow label="Type" value={data.type} /> <DetailRow label="Precipitation" value={data.precipitation} /> <DetailRow label="Humidity" value={data.humidity} /> </>;
    if (title === 'Heat') details = <> <DetailRow label="Max Temp" value={data.maxTemp} /> <DetailRow label="Feels Like" value={data.feelsLike} /> <DetailRow label="UV Index" value={data.uvIndex} /> </>;
    if (title === 'Cold') details = <> <DetailRow label="Min Temp" value={data.minTemp} /> <DetailRow label="Feels Like" value={data.feelsLike} /> <DetailRow label="Frost Risk" value={data.frostRisk} /> </>;
    if (title === 'Wind') details = <> <DetailRow label="Speed" value={data.speed} /> <DetailRow label="Direction" value={data.direction} /> <DetailRow label="Gusts" value={data.gusts} /> </>;
  }

  return (
    <div className={`glass-card radial-card ${isExpanded ? 'expanded' : ''}`} style={style}>
      <div className="card-header clickable" onClick={onClick}>
        <Icon size={16} />
        <span>{title}</span>
        <ChevronDown size={16} className="chevron" />
      </div>
      <div className="radial-progress">
        <div className="radial-progress-inner"><span>{(chance * 100).toFixed(0)}%</span></div>
      </div>
      <div className="details-container">{details}</div>
    </div>
  );
}

function SimpleMetricCard({ icon, title, value }) {
  const Icon = icon;
  return (
    <div className="glass-card simple-card">
      <div className="card-header">
        <Icon size={16} />
        <span>{title}</span>
      </div>
      <span className="simple-value">{value || 'N/A'}</span>
    </div>
  );
}

function PredictionView({ location, result, onBack, onExport }) {
  const [expandedCard, setExpandedCard] = useState(null);

  const handleCardClick = (card) => {
    setExpandedCard(prev => (prev === card ? null : card));
  };

  if (!result || !result.metrics) {
    return (
      <div className="prediction-view-dark" style={{ backgroundColor: '#161439', color: 'white', padding: '2rem' }}>
        <p>Loading prediction data...</p>
      </div>
    );
  }

  const isSuitable = result.recommendation && result.recommendation.toLowerCase().includes("favour");

  return (
    <div className="prediction-view-dark">
      <WeatherFx result={result} />

      <button onClick={onBack} className="back-button-dark">
        <ArrowLeft size={16} /> Back to Map
      </button>

      <div className="dashboard-content">
        <header className="dashboard-header">
          <h1>Weather Forecast</h1>
          <p>📍 {location?.name || 'Unknown'} &nbsp;&nbsp;&nbsp; 🗓️ {result.date ? new Date(result.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown Date'}</p>
        </header>

        <div className="dashboard-grid">
          <RadialMetricCard icon={CloudRain} title="Rain" data={result.metrics.rain} isExpanded={expandedCard === 'rain'} onClick={() => handleCardClick('rain')} />
          <RadialMetricCard icon={Sun} title="Heat" data={result.metrics.heat} isExpanded={expandedCard === 'heat'} onClick={() => handleCardClick('heat')} />
          <RadialMetricCard icon={Snowflake} title="Cold" data={result.metrics.cold} isExpanded={expandedCard === 'cold'} onClick={() => handleCardClick('cold')} />
          <RadialMetricCard icon={Wind} title="Wind" data={result.metrics.wind} isExpanded={expandedCard === 'wind'} onClick={() => handleCardClick('wind')} />
          <SimpleMetricCard icon={Droplets} title="Humidity" value={result.metrics.humidity} />
          <SimpleMetricCard icon={Eye} title="Visibility" value={result.metrics.visibility} />
        </div>

        <div className={`recommendation-bar ${isSuitable ? 'good' : 'bad'}`}>
          {isSuitable ? <CheckCircle /> : <XCircle />}
          <div className="recommendation-text">
            <h3>{result.recommendation || 'No recommendation'}</h3>
            <p>{result.summary || 'No summary available'}</p>
          </div>
        </div>

        <button className="export-button" onClick={onExport}>
          <FileText size={20} />
          <span>More Details & Download</span>
          <ArrowLeft size={20} style={{ transform: 'rotate(180deg)' }} />
        </button>
      </div>
    </div>
  );
}

export default PredictionView;
