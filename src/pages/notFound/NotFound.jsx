import React from 'react';
import './NotFound.css';

export default function NotFound() {
  const goHome = () => {
    // use a full page navigation so the SPA router (if present) will handle it
    window.location.href = '/';
  };

  return (
    <div className="notfound-container">
      <div className="notfound-card" role="main" aria-labelledby="notfound-title">
        <h1 className="notfound-code">404</h1>
        <h2 id="notfound-title" className="notfound-title">Page Not Found</h2>
        <p className="notfound-message">We can't find the page you're looking for. It may have been moved or deleted.</p>
        <button className="notfound-button" onClick={goHome}>Go to Home</button>
      </div>
    </div>
  );
}
