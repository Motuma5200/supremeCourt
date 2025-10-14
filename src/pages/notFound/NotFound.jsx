import React from 'react';
// Using Bootstrap utilities; NotFound.css removed

export default function NotFound() {
  const goHome = () => {
    // use a full page navigation so the SPA router (if present) will handle it
    window.location.href = '/';
  };

  return (
    <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '50vh' }}>
      <div className="text-center p-4">
        <h1 className="display-1">404</h1>
        <h2 className="h4">Page Not Found</h2>
        <p className="text-muted">We can't find the page you're looking for. It may have been moved or deleted.</p>
        <button className="btn btn-primary" onClick={goHome}>Go to Home</button>
      </div>
    </div>
  );
}
