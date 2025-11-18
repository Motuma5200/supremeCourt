import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';

const BACKEND = 'http://localhost/courtLibrary/casesRetrieve.php';

export default function Cases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const casesRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(BACKEND);
        if (!res.ok) throw new Error(`Server ${res.status}`);
        const data = await res.json();
        let items = [];
        if (Array.isArray(data)) items = data;
        else if (data && Array.isArray(data.data)) items = data.data;
        else if (data && Array.isArray(data.cases)) items = data.cases;

        const normalized = items.map((r, idx) => {
          const caseNumber = r.case_number || r.caseNumber || r.number || '';
          const filePath = r.file_path || r.file || '';
          const thumb = r.thumbnail_path || r.thumbnail || '';
          return {
            id: caseNumber ? String(caseNumber) : `case-${idx}`,
            case_number: String(caseNumber),
            title: r.title || '',
            parties: r.parties_involved || r.parties || '',
            judges: r.judges || '',
            date: r.date_of_judgment || r.date || r.dated_at || '',
            case_type: r.case_type || r.caseType || r.case_type || '',
            description: r.description || '',
            file: filePath,
            fileUrl: resolveUrl(filePath),
            thumbnail: thumb,
            thumbnailUrl: resolveUrl(thumb),
            raw: r
          };
        });

        if (!cancelled) setCases(normalized);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load cases');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const resolveUrl = (raw) => {
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    if (raw.startsWith('/')) return `http://localhost/courtLibrary${raw}`;
    return `http://localhost/courtLibrary/${raw}`.replace(/\/\\/g, '/');
  };

  const filtered = cases.filter(c => {
    if (!query || !query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (c.title && c.title.toLowerCase().includes(q)) ||
      (c.case_number && c.case_number.toLowerCase().includes(q)) ||
      (c.parties && c.parties.toLowerCase().includes(q)) ||
      (c.judges && c.judges.toLowerCase().includes(q)) ||
      (c.case_type && c.case_type.toLowerCase().includes(q));
  });

  useEffect(() => {
    // scroll the cases grid to top when cases list or filter changes
    try {
      if (casesRef.current) casesRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { /* ignore */ }
  }, [cases, query]);

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center mb-3">
        <h2 className="me-3">Cases</h2>
        <div className="flex-grow-1">
          <input className="form-control" placeholder="Search cases by title, number, parties, judges or type..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>

      {loading && <div>Loading cases...</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div
        ref={casesRef}
        id="cases-grid"
        className="row g-3"
        style={{
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          paddingRight: 8
        }}
      >
        {filtered.length === 0 && !loading ? (
          <div className="col-12">No cases found.</div>
        ) : (
          filtered.map(c => (
            <div className="col-sm-6 col-md-4 col-lg-3" key={c.id}>
              <div className="card h-100 shadow-sm">
                <Link to={c.fileUrl ? `/doc/${c.id}?file=${encodeURIComponent(c.fileUrl)}` : `/doc/${c.id}`} className="text-decoration-none text-dark">
                  <img src={c.thumbnailUrl || 'http://localhost/courtLibrary/assets/thumbnail/heatLumb.jpg'} alt="thumb" className="card-img-top" style={{ height: 160, objectFit: 'cover' }} />
                  <div className="card-body">
                    <h5 className="card-title">{c.title || `Case ${c.case_number}`}</h5>
                    <p className="small text-muted mb-1">{c.judges} • {c.date ? (new Date(c.date)).getFullYear() : ''} • {c.case_type}</p>
                    <p className="card-text text-truncate" style={{ maxHeight: 48 }}>{c.description}</p>
                  </div>
                </Link>
                <div className="card-footer d-flex justify-content-between align-items-center">
                  <Link to={c.fileUrl ? `/doc/${c.id}?file=${encodeURIComponent(c.fileUrl)}` : `/doc/${c.id}`} className="btn btn-sm btn-outline-primary">View</Link>
                  <a className="btn btn-sm btn-secondary" href={c.fileUrl || '#'} target="_blank" rel="noreferrer">Download</a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
