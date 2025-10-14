import React, { useState } from 'react';
// Using Bootstrap utilities; Cases.css removed
import { Link } from 'react-router-dom';

const MOCK = [
  { id: 'case-2025-001', number: '2025/001', title: 'Land Ownership Dispute', judge: 'A. Bekele', year: 2025, type: 'Civil' },
  { id: 'case-2024-022', number: '2024/022', title: 'Freedom of Speech Case', judge: 'S. Alemu', year: 2024, type: 'Constitutional' },
  { id: 'case-2023-110', number: '2023/110', title: 'Tax Appeal Review', judge: 'M. Getachew', year: 2023, type: 'Administrative' }
];

export default function Cases() {
  const [filters, setFilters] = useState({ number: '', q: '', judge: '', year: '', type: '' });
  const [results, setResults] = useState(MOCK);

  function search(e) {
    e.preventDefault();
    // Ideally perform API call with filters; using mock filter here
    const res = MOCK.filter(c => {
      if (filters.number && !c.number.includes(filters.number)) return false;
      if (filters.judge && !c.judge.toLowerCase().includes(filters.judge.toLowerCase())) return false;
      if (filters.year && String(c.year) !== String(filters.year)) return false;
      if (filters.type && c.type !== filters.type) return false;
      if (filters.q) {
        const q = filters.q.toLowerCase();
        if (!c.title.toLowerCase().includes(q) && !c.number.includes(q)) return false;
      }
      return true;
    });
    setResults(res);
  }

  return (
    <div className="container py-4">
      <h2>Case Search</h2>
      <form className="row g-2 mb-3" onSubmit={search}>
        <div className="col-md-2">
          <input className="form-control" placeholder="Case number" value={filters.number} onChange={e => setFilters({...filters, number: e.target.value})} />
        </div>
        <div className="col-md-3">
          <input className="form-control" placeholder="Title or keyword" value={filters.q} onChange={e => setFilters({...filters, q: e.target.value})} />
        </div>
        <div className="col-md-2">
          <input className="form-control" placeholder="Judge" value={filters.judge} onChange={e => setFilters({...filters, judge: e.target.value})} />
        </div>
        <div className="col-md-1">
          <input className="form-control" placeholder="Year" value={filters.year} onChange={e => setFilters({...filters, year: e.target.value})} />
        </div>
        <div className="col-md-2">
          <select className="form-select" value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})}>
            <option value="">All Types</option>
            <option>Criminal</option>
            <option>Civil</option>
            <option>Administrative</option>
            <option>Constitutional</option>
          </select>
        </div>
        <div className="col-md-2">
          <button className="btn btn-primary w-100">Search</button>
        </div>
      </form>

      <div>
        {results.length === 0 ? (
          <div>No results</div>
        ) : (
          results.map(r => (
            <div className="d-flex justify-content-between align-items-center border rounded p-3 mb-2" key={r.id}>
              <div>
                <div className="fw-semibold">{r.number}</div>
                <div className="h6 mb-1">{r.title}</div>
                <div className="text-muted">{r.judge} • {r.year} • {r.type}</div>
              </div>
              <div className="d-flex gap-2">
                <Link to={`/doc/${r.id}`} className="btn btn-outline-primary">View</Link>
                <a href={`/api/cases/${r.id}/download`} className="btn btn-secondary">Download</a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
