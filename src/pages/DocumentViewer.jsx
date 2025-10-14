import React, { useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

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

// Base URL for backend-hosted book files. Recommend putting files at:
// XAMPP htdocs/courtLibrary/assets/books/
const BACKEND_ASSETS_BASE = 'http://localhost/courtLibrary/assets/books/';

export default function DocumentViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const iframeRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);

  const params = new URLSearchParams(location.search);
  const fileParamRaw = params.get('file');
  const fileParam = fileParamRaw ? fileParamRaw.trim() : null;

  const doc = BOOK_MAP[id] || null;
  const source = fileParam || (doc && doc.file) || '';
  // If we already have a source (either file param or local map), use it.
  // Otherwise try to fetch metadata from the backend to obtain a file URL for this id.
  const [remoteSource, setRemoteSource] = useState('');
  const [remoteTitle, setRemoteTitle] = useState('');
  const [remoteAuthor, setRemoteAuthor] = useState('');
  const [remotePublisher, setRemotePublisher] = useState('');
  const [remoteYear, setRemoteYear] = useState('');
  const [remoteDescription, setRemoteDescription] = useState('');
  const [remoteTags, setRemoteTags] = useState('');
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState('');

  React.useEffect(() => {
    let cancelled = false;
    async function fetchMeta() {
      if (fileParam || doc) return; // already have a source
      if (!id) return;
      setRemoteLoading(true);
      setRemoteError('');
      try {
        const res = await fetch(`http://localhost/courtLibrary/booksRetrieve.php?id=${encodeURIComponent(id)}`);
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = await res.json();
        // Try to extract a file/url/path and title/authors
        let entry = null;
        if (Array.isArray(data) && data.length) entry = data[0];
        else if (data && data.data && Array.isArray(data.data) && data.data.length) entry = data.data[0];
        else if (data && data.book) entry = data.book;
        else if (data && data[0]) entry = data[0];
        else entry = data;

        if (!entry) throw new Error('No metadata found');
        // prefer backend's file_path field (already absolute in your example)
        const fileUrl = entry.file_path || entry.file || entry.url || entry.path || '';
        const resolved = fileUrl && !/^https?:\/\//i.test(fileUrl)
          ? (fileUrl.startsWith('/') ? `http://localhost/courtLibrary${fileUrl}` : `${BACKEND_ASSETS_BASE}${fileUrl}`)
          : fileUrl;
        if (!cancelled) {
          setRemoteSource(resolved || '');
          setRemoteTitle(entry.title || entry.name || 'Document');
          setRemoteAuthor(entry.author || entry.authors || '');
          setRemotePublisher(entry.publisher || '');
          setRemoteYear(entry.published_year || entry.year || '');
          setRemoteDescription(entry.description || '');
          setRemoteTags(entry.tags || '');
        }
      } catch (err) {
        console.warn('Failed to fetch document metadata', err);
        if (!cancelled) setRemoteError('Could not load document metadata from server.');
      } finally {
        if (!cancelled) setRemoteLoading(false);
      }
    }
    fetchMeta();
    return () => { cancelled = true; };
  }, [id, doc, fileParam]);

  const effectiveSource = source || remoteSource;
  const effectiveTitle = (doc && doc.title) || remoteTitle || 'Document';
  const effectiveAuthor = (doc && (doc.authors || '')) || remoteAuthor || '';
  // --- Diagnostic check: verify the file URL is reachable ---
  const [fileCheckLoading, setFileCheckLoading] = useState(false);
  const [fileExists, setFileExists] = useState(null);
  const [fileStatus, setFileStatus] = useState(null);
  const [fileCheckError, setFileCheckError] = useState('');

  React.useEffect(() => {
    let cancelled = false;
    async function check() {
      if (!effectiveSource) return;
      setFileCheckLoading(true);
      setFileExists(null);
      setFileStatus(null);
      setFileCheckError('');
      try {
        // Try HEAD first
        let res = await fetch(effectiveSource, { method: 'HEAD' });
        if (!res.ok) {
          // Some servers don't support HEAD; try a small GET with Range
          res = await fetch(effectiveSource, { method: 'GET', headers: { Range: 'bytes=0-0' } });
        }
        if (!cancelled) {
          setFileStatus(res.status);
          setFileExists(res.ok || res.status === 206);
        }
      } catch (err) {
        if (!cancelled) {
          setFileCheckError(String(err));
          setFileExists(false);
        }
      } finally {
        if (!cancelled) setFileCheckLoading(false);
      }
    }
    check();
    return () => { cancelled = true; };
  }, [effectiveSource]);

  if (!effectiveSource && remoteLoading) {
    return <div style={{ padding: 20 }}>Loading document...</div>;
  }

  if (!effectiveSource && !remoteLoading) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Document not found</h2>
        <p>No document file could be located for id: {id}</p>
        {remoteError && <div style={{ color: 'crimson' }}>{remoteError}</div>}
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
    <div className="container py-2">
      <div className="row align-items-center mb-2">
        <div className="col-auto d-flex gap-2">
          <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate(-1)} aria-label="Go back">Back</button>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => navigate('/')} aria-label="Go home">Home</button>
          <a className="btn btn-sm btn-light" href={effectiveSource} download>Download</a>
          <button className="btn btn-sm btn-outline-secondary" onClick={onPrint} disabled={!loaded}>Print</button>
        </div>

        <div className="col d-flex justify-content-end align-items-center gap-2">
          <div className="text-end">
            <div className="fw-semibold">{effectiveTitle}</div>
            {effectiveAuthor ? <small className="text-muted">{effectiveAuthor}</small> : null}
          </div>
          <div className="btn-group btn-group-sm" role="group" aria-label="zoom controls">
            <button className="btn btn-outline-secondary" onClick={() => changeZoom(-0.1)}>-</button>
            <button className="btn btn-outline-secondary" onClick={resetZoom}>{Math.round(zoom * 100)}%</button>
            <button className="btn btn-outline-secondary" onClick={() => changeZoom(0.1)}>+</button>
          </div>
        </div>
      </div>

        {/* Diagnostics removed as requested */}

      <div className="ratio ratio-4x3" style={{ border: '1px solid #ddd' }}>
        <iframe
          ref={iframeRef}
          title={(doc && doc.title) || 'Document'}
          src={effectiveSource}
          onLoad={() => setLoaded(true)}
          style={{ border: 0 }}
        />
      </div>
    </div>
  );
}
