import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div style={{ padding: 20 }}>
      <h1>Welcome to the Supreme Court Digital Library</h1>
      <p>This is a minimal home page. Try <Link to="/search">Search</Link> or <Link to="/upload">Upload</Link>.</p>
    </div>
  );
}
