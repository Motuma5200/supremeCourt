import React, { useState } from 'react';
// Using Bootstrap utilities; Judges.css removed
import { Link } from 'react-router-dom';

const MOCK = [
  { id: 'j1', name: 'A. Bekele', chamber: 'Civil', bio: 'Senior Judge with 15 years of service.' },
  { id: 'j2', name: 'S. Alemu', chamber: 'Constitutional', bio: 'Expert in constitutional law.' },
  { id: 'j3', name: 'M. Getachew', chamber: 'Administrative', bio: 'Specialist in administrative appeals.' }
];

export default function Judges(){
  const [q, setQ] = useState('');
  const results = MOCK.filter(j => j.name.toLowerCase().includes(q.toLowerCase()) || j.chamber.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="container py-4">
      <h2>Judges</h2>
      <p className="text-muted">Search judges by name or chamber</p>
      <div className="mb-3">
        <input className="form-control" placeholder="Search judges" value={q} onChange={e=>setQ(e.target.value)} />
      </div>

      <div className="row g-3">
        {results.map(j=> (
          <div className="col-12" key={j.id}>
            <div className="card">
              <div className="card-body d-flex justify-content-between align-items-start">
                <div>
                  <div className="fw-semibold">{j.name}</div>
                  <div className="text-muted">{j.chamber}</div>
                  <div className="mt-2">{j.bio}</div>
                </div>
                <div>
                  <Link to={`/doc/${j.id}`} className="btn btn-outline-primary">Profile</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
