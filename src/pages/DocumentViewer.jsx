import React from 'react';
import { useParams } from 'react-router-dom';

export default function DocumentViewer() {
  const { id } = useParams();
  return (
    <div style={{ padding: 20 }}>
      <h2>Document Viewer</h2>
      <p>Document ID: {id}</p>
      <p>PDF viewer will be integrated here (react-pdf or PDF.js).</p>
    </div>
  );
}
