import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../../assets/logo.ico';

export default function NavBar() {
    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-light">
            <div className="container-fluid">
                <Link className="navbar-brand d-flex align-items-center" to="/">
                    <img src={logo} alt="logo" width="32" height="32" className="d-inline-block align-text-top me-2" />
                    <span className="fw-bold">DIGITAL LIBRARY</span>
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="mainNav">
                    <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <NavLink to="/" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/books" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Books</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/cases" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Cases</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/judges" className={({isActive}) => isActive ? 'nav-link active d-none' : 'nav-link d-none'}>Judges</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/about" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>About</NavLink>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}