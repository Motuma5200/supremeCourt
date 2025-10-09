import React from 'react';
import './Footer.css';
import logo from '../../assets/logo.png';
import facebook from '../../assets/facebook_icon.png';
import twitter from '../../assets/twitter logo_icon.png';
import linkedin from '../../assets/linkedin_social_icon.png';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src={logo} alt="SCO" className="footer-logo" />
          <div>
            <div className="footer-title">Supreme Court Digital Library</div>
            <div className="footer-sub">Official portal — <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">sco.gov.et</a></div>
          </div>
        </div>

        <div className="footer-links">
          <a href="https://sco.gov.et/" target="_blank" rel="noreferrer">Home</a>
          <a href="https://sco.gov.et/index.php/vision-and-mission/" target="_blank" rel="noreferrer">About</a>
          <a href="https://sco.gov.et/contact/" target="_blank" rel="noreferrer">Contact</a>
          <a href="/privacy">Privacy</a>
        </div>

        <div className="footer-social">
          <a href="https://facebook.com" target="_blank" rel="noreferrer"><img src={facebook} alt="facebook"/></a>
          <a href="https://twitter.com" target="_blank" rel="noreferrer"><img src={twitter} alt="twitter"/></a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer"><img src={linkedin} alt="linkedin"/></a>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Supreme Court Digital Library — All rights reserved</div>
    </footer>
  );
}
