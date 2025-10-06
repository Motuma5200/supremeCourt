import React from 'react';
import { Link } from 'react-router-dom';
import './NavBar.css';

const NavBar = () => {
    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <Link to="/">Digital Library</Link>
            </div>
            <ul className="navbar-links">
                <li>
                    <Link to="/cases">Cases</Link>
                </li>
                <li>
                    <Link to="/judges">Judges</Link>
                </li>
                <li>
                    <Link to="/about">About</Link>
                </li>
            </ul>
        </nav>
    );
};

export default NavBar;