import React from 'react';
import { ArrowRight } from 'lucide-react';

function LandingPage({ onStart }) {
  return (
    <div className="landing-page">
      <div className="landing-content">
        
        <div className="cloud-character">
          <div className="cloud-body">
            <div className="cloud-eyes">
              <div className="eye"></div>
              <div className="eye"></div>
            </div>
            <div className="cloud-smile"></div>
          </div>
        </div>

        
        <h1 className="welcome-title">Welcome to ParadeCast!</h1>
        <p className="welcome-subtitle">Your friendly AI weather companion</p>

        
        <button className="start-button" onClick={onStart}>
          <span>Get Started</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}

export default LandingPage;
