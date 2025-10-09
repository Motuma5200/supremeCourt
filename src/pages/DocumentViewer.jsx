import React, { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// Local PDF imports (must match the IDs used in the books list)
import book1 from '../assets/book1.pdf';
import book2 from '../assets/book2.pdf';
import book3 from '../assets/book3.pdf';
import book4 from '../assets/book4.pdf';
import book5 from '../assets/book5.pdf';

const BOOK_MAP = {
  b1: { title: 'Court Administration 101', file: book1 },
  b2: { title: 'Public Accounting Principles', file: book2 },
  b3: { title: 'Fundamentals of Law', file: book3 },
  b4: { title: 'Policy & Governance', file: book4 },
  b5: { title: 'Research Methods', file: book5 }
};

export default function DocumentViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);

  const doc = BOOK_MAP[id];

  if (!doc) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Document not found</h2>
        <p>No document matched the id: {id}</p>
        <div style={{ marginTop: 12 }}>
          <button onClick={() => navigate(-1)} style={{ marginRight: 8 }}>Back</button>
          <button onClick={() => navigate('/')} >Home</button>
        </div>
      </div>
    );
  }

  const onPrint = () => {
    try {
      const win = iframeRef.current && iframeRef.current.contentWindow;
      if (win) {
        win.focus();
        win.print();
      } else {
        // Fallback: open print for the file URL in a new window
        const w = window.open(doc.file, '_blank');
        if (w) w.print();
      }
    } catch (e) {
      console.error('Print failed', e);
    }
  };

  const changeZoom = (delta) => {
    setZoom(prev => {
      const next = Math.min(2, Math.max(0.5, +(prev + delta).toFixed(2)));
      return next;
    });
  };

  const resetZoom = () => setZoom(1);

  return (
    <div style={{ padding: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => navigate(-1)} aria-label="Go back">Back</button>
          <button onClick={() => navigate('/')} aria-label="Go home">Home</button>
          <a href={doc.file} download style={{ display: 'inline-block', padding: '6px 10px', background: '#eee', borderRadius: 6, textDecoration: 'none', color: '#000' }}>Download</a>
          <button onClick={onPrint} disabled={!loaded} title="Print document">Print</button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 600 }}>{doc.title}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button onClick={() => changeZoom(-0.1)} aria-label="Zoom out">-</button>
            <button onClick={resetZoom} aria-label="Reset zoom">{Math.round(zoom * 100)}%</button>
            <button onClick={() => changeZoom(0.1)} aria-label="Zoom in">+</button>
          </div>
        </div>
      </div>

      <div style={{ border: '1px solid #ddd', height: 'calc(100vh - 210px)', overflow: 'auto' }}>
        <div style={{ width: `${100 / zoom}%`, height: '100%' }}>
          <iframe
            ref={iframeRef}
            title={doc.title}
            src={doc.file}
            onLoad={() => setLoaded(true)}
            style={{ width: '100%', height: '100%', border: 0, transform: `scale(${zoom})`, transformOrigin: '0 0' }}
          />
        </div>
      </div>
    </div>
  );
}
