import React, { useState } from 'react';
import './Judges.css';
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
    <div className="judges-root">
      <h2>Judges</h2>
      <p className="muted">Search judges by name or chamber</p>
      <div className="judges-controls">
        <input placeholder="Search judges" value={q} onChange={e=>setQ(e.target.value)} />
      </div>

      <div className="judges-list">
        {results.map(j=> (
          <div className="judge-card" key={j.id}>
            <div>
              <div className="judge-name">{j.name}</div>
              <div className="muted">{j.chamber}</div>
              <div className="judge-bio">{j.bio}</div>
            </div>
            <div>
              <Link to={`/doc/${j.id}`} className="btn btn-ghost">Profile</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
