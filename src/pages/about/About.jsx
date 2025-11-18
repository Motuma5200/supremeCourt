import React from 'react';
import { Link } from 'react-router-dom';
// Using Bootstrap utilities; About.css removed
import logo from '../../assets/logo.png';

export default function About() {
  return (
    <div className="container py-5">
      <div className="row align-items-center mb-4">
        <div className="col-auto">
          <img src={logo} alt="Supreme Court" width={88} height={88} className="rounded-3 shadow-sm" />
        </div>
        <div className="col">
          <h1 className="h3 mb-1">Supreme Court Digital Library</h1>
          <p className="text-muted mb-0">Authoritative access to judgments, publications, and court resources — searchable, secure, and designed for judges, lawyers, researchers and the public.</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">Our mission</h5>
              <p className="card-text">To preserve and provide easy, dependable access to the Court's body of law. We enable efficient legal research, transparency, and informed decision-making.</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">Who it's for</h5>
              <p className="card-text">Judges, court staff, lawyers, academics, students and citizens seeking reliable legal documents and case law.</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">What you'll find</h5>
              <p className="card-text">Judgments, case summaries, law books, judge profiles, and supporting materials — all indexed and full‑text searchable.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-8">
          <h4 className="h5">Key features</h4>
          <ul>
            <li><strong>Powerful search:</strong> Filter by title, judge, year, keywords or case number.</li>
            <li><strong>Document viewer:</strong> Read PDFs and downloadable resources with a lightweight viewer.</li>
            <li><strong>Role-based access:</strong> Upload and administrative tools are available to authorized staff.</li>
            <li><strong>Reliable preservation:</strong> Documents are stored and indexed for long-term access.</li>
          </ul>

          <h4 className="h6 mt-3">How to use</h4>
          <ol>
            <li>Start from the search box on the homepage for fast results.</li>
            <li>Use the <Link to="/books">Books</Link> and <Link to="/">Home</Link> pages to browse curated collections.</li>
            <li>Registered users with appropriate roles can upload and manage documents.</li>
          </ol>
        </div>

        <div className="col-md-4">
          <div className="border rounded-3 p-3 bg-light">
            <h6 className="mb-2">Cite our materials</h6>
            <p className="small text-muted mb-2">When citing an item from this library, include the case name, year, citation (if available) and the library URL or document id.</p>
            <h6 className="mb-2">Privacy & security</h6>
            <p className="small text-muted">Access is logged for auditing. Sensitive data follows court policies. For production, always use HTTPS.</p>
            <h6 className="mb-2 mt-3">Contact</h6>
            <p className="small mb-0">Email: <a href="mailto:info@sco.gov.et">info@sco.gov.et</a></p>
            <p className="small mb-0">Website: <a href="https://sco.gov.et" target="_blank" rel="noreferrer">sco.gov.et</a></p>
          </div>
        </div>
      </div>

      <section className="mt-3">
        <h5>Contributing</h5>
        <p className="text-muted">If you are a court administrator or authorized contributor and need to add documents, contact the library administrators to request an account with upload privileges.</p>
      </section>

      <footer className="mt-4 text-muted small">© Supreme Court Digital Library — For official use and public access where permitted.</footer>
    </div>
  );
}
