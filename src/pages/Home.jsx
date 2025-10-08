import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Home.css';
import logo from '../assets/logo.png';

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function onSearch(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(q)}`);
  }

  const recent = [
    { id: 'SC-2024-001', title: 'Case: Land Dispute v. State', date: '2025-09-24' },
    { id: 'SC-2025-012', title: 'Judgement on Freedom of Speech', date: '2025-08-12' },
    { id: 'SC-2023-233', title: 'Administrative Review – Taxes', date: '2025-07-03' }
  ];

  return (
    <main className="home-root">
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-brand">
            <img src={logo} alt="Supreme Court logo" className="hero-logo" />
            <div>
              <h1>Oromia Supreme Court Digital Library</h1>
              <p className="tagline">Search judgements, cases, books and court resources.</p>
            </div>
          </div>

          <form className="search-form" onSubmit={onSearch} role="search">
            <input
              aria-label="Search documents"
              className="search-input"
              placeholder="Search by case number, title, judge or keyword..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="search-button" type="submit">Search</button>
          </form>

          <div className="hero-actions">
            <Link to="/upload" className="btn btn-outlined">Upload Document</Link>
            <Link to="/search" className="btn btn-ghost">Advanced Search</Link>
          </div>
        </div>
      </header>

      <section className="features">
        <div className="feature">
          <h3>Powerful Search</h3>
          <p>Full-text search with filters for year, judge, case type and more.</p>
        </div>
        <div className="feature">
          <h3>Secure Access</h3>
          <p>Role-based access control, audit logs and encrypted storage.</p>
        </div>
        <div className="feature">
          <h3>Document Viewer</h3>
          <p>High-fidelity PDF viewer with annotations and redaction workflows.</p>
        </div>
      </section>

      <section className="recent">
        <h2>Recent Documents</h2>
        <ul>
          {recent.map((r) => (
            <li key={r.id} className="recent-item">
              <div>
                <Link to={`/doc/${r.id}`} className="recent-title">{r.title}</Link>
                <div className="muted">{r.id} • {r.date}</div>
              </div>
              <div>
                <Link to={`/doc/${r.id}`} className="btn btn-sm">View</Link>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="home-footer">
        <div>© {new Date().getFullYear()} Supreme Court Digital Library</div>
        <div>
          <Link to="/about">About</Link>
          <span> • </span>
          <Link to="/privacy">Privacy</Link>
        </div>
      </footer>
    </main>
  );
}
