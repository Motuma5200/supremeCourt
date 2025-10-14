import React from 'react';
// Using Bootstrap utilities; About.css removed
import logo from '../../assets/logo.png';

export default function About(){
  return (
    <div className="container py-4">
      <div className="d-flex align-items-center mb-4">
        <img src={logo} alt="SCO" style={{ width: 72, height: 72 }} className="me-3" />
        <div>
          <h1 className="h5 mb-0">About the Supreme Court Digital Library</h1>
          <p className="text-muted mb-0">A central repository of court decisions, publications, and resources.</p>
        </div>
      </div>

      <section className="mb-3">
        <h2>Mission</h2>
        <p>Provide open, secure, and searchable access to the Supreme Court's body of judgments and related legal materials for judges, lawyers, researchers, and the public.</p>
      </section>

      <section className="mb-3">
        <h2>Contact & External Links</h2>
        <p>Official website: <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">sco.gov.et</a></p>
        <p>Email: <a href="mailto:info@sco.gov.et">info@sco.gov.et</a></p>
      </section>

      <section>
        <h2>How to use</h2>
        <ul>
          <li>Use the search box on the homepage to find cases by number, title, judge, or keywords.</li>
          <li>Browse books, judges, and cases using the nav links.</li>
          <li>Registered users can upload documents and manage annotations.</li>
        </ul>
      </section>
    </div>
  );
}
