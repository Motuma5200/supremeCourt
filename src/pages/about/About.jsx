import React from 'react';
import './About.css';
import logo from '../../assets/logo.png';

export default function About(){
  return (
    <div className="about-root">
      <div className="about-hero">
        <img src={logo} alt="SCO" className="about-logo" />
        <div>
          <h1>About the Supreme Court Digital Library</h1>
          <p className="muted">A central repository of court decisions, publications, and resources.</p>
        </div>
      </div>

      <section className="about-section">
        <h2>Mission</h2>
        <p>Provide open, secure, and searchable access to the Supreme Court's body of judgments and related legal materials for judges, lawyers, researchers, and the public.</p>
      </section>

      <section className="about-section">
        <h2>Contact & External Links</h2>
        <p>Official website: <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">sco.gov.et</a></p>
        <p>Email: <a href="mailto:info@sco.gov.et">info@sco.gov.et</a></p>
      </section>

      <section className="about-section">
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
