import React from 'react';

import './WeatherFx.css'; 


const WetAnimation = () => {
  const drops = Array.from({ length: 150 }).map((_, i) => {
    const style = { left: `${Math.random() * 100}%`, animationDuration: `${0.5 + Math.random() * 0.5}s`, animationDelay: `${Math.random() * 5}s` };
    return <div key={i} className="raindrop" style={style}></div>;
  });
  return <div className="fx-container">{drops}</div>;
};

const HotAnimation = () => (
  <div className="fx-container heat-container">
    <div className="heat-wave"></div>
    <div className="heat-wave"></div>
    <div className="heat-wave"></div>
  </div>
);

const ColdAnimation = () => {
    const flakes = Array.from({ length: 100 }).map((_, i) => {
    const style = { left: `${Math.random() * 100}%`, animationDuration: `${5 + Math.random() * 5}s`, animationDelay: `${Math.random() * 10}s`, transform: `scale(${0.2 + Math.random() * 0.8})` };
    return <div key={i} className="snowflake" style={style}>❅</div>;
  });
  return <div className="fx-container">{flakes}</div>;
};

const WindyAnimation = () => {
    const lines = Array.from({ length: 50 }).map((_, i) => {
    const style = { top: `${Math.random() * 100}%`, animationDuration: `${1 + Math.random() * 2}s`, animationDelay: `${Math.random() * 3}s` };
    return <div key={i} className="wind-line" style={style}></div>;
  });
  return <div className="fx-container">{lines}</div>;
};

const UncomfortableAnimation = () => (
    <div className="fx-container clouds-container">
        <div className="cloud x1"></div><div className="cloud x2"></div><div className="cloud x3"></div><div className="cloud x4"></div><div className="cloud x5"></div>
    </div>
);


// --- THE MAIN COMPONENT ---
function WeatherFx({ result }) {
  if (!result || !result.state) return null;

  
  switch (result.state) {
    case 'veryWet':
      return <WetAnimation />;
    case 'veryHot':
      return <HotAnimation />;
    case 'veryCold':
      return <ColdAnimation />;
    case 'veryWindy':
      return <WindyAnimation />;
    case 'veryUncomfortable':
      return <UncomfortableAnimation />;
    default:
      return null;
  }
}

export default WeatherFx;

