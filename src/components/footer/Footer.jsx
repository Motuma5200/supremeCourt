import React from 'react';
// Using Bootstrap utilities; Footer.css removed
import logo from '../../assets/logo.png';
import facebook from '../../assets/facebook_icon.png';
import twitter from '../../assets/twitter logo_icon.png';
import linkedin from '../../assets/linkedin_social_icon.png';

export default function Footer() {
  return (
    <footer className="bg-light mt-4">
      <div className="container py-4">
        <div className="row align-items-center">
          <div className="col-md-6 d-flex align-items-center">
            <img src={logo} alt="SCO" style={{ width: 56, height: 56 }} className="me-3" />
            <div>
              <div className="fw-bold">Supreme Court Digital Library</div>
              <div className="text-muted">Official portal — <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">sco.gov.et</a></div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="d-flex gap-3">
              <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">Home</a>
              <a href="https://sco.gov.et/index.php/vision-and-mission/" target="_blank" rel="noreferrer">About</a>
              <a href="https://sco.gov.et/contact/" target="_blank" rel="noreferrer">Contact</a>
            </div>
          </div>
          <div className="col-md-3 d-flex justify-content-end align-items-center gap-2">
            <a href="https://facebook.com" target="_blank" rel="noreferrer"><img src={facebook} alt="facebook" style={{ width: 28 }} /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer"><img src={twitter} alt="twitter" style={{ width: 28 }} /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer"><img src={linkedin} alt="linkedin" style={{ width: 28 }} /></a>
          </div>
        </div>
        <div className="text-center text-muted small mt-3">© {new Date().getFullYear()} Supreme Court Digital Library — All rights reserved</div>
      </div>
    </footer>
  );
}
