import React, { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../../assets/logo.ico';
import { FaHome, FaUserPlus, FaBook } from 'react-icons/fa';
import { IoBriefcaseSharp } from "react-icons/io5";
import { IoMdLogIn } from "react-icons/io";
import useAuth from '../../hooks/useAuth.jsx';

export default function NavBar() {
    const collapseRef = useRef(null);
    const { user, logout } = useAuth();

    // Try to programmatically hide the bootstrap collapse. Use Bootstrap's Collapse API if available,
    // otherwise toggle the 'show' class as a fallback.
    function closeCollapse() {
        const el = document.getElementById('mainNav');
        if (!el) return;
        // Bootstrap 5 exposes Collapse on the element via getInstance / new Collapse
        try {
            // eslint-disable-next-line no-undef
            const bs = window.bootstrap && window.bootstrap.Collapse ? window.bootstrap.Collapse.getInstance(el) : null;
            if (bs) {
                bs.hide();
                return;
            }
        } catch (e) {
            // ignore
        }
        // fallback: remove 'show' class
        el.classList.remove('show');
    }

    // close collapse on nav link click
    function onNavClick() {
        // close after a tick so React Router can navigate first
        setTimeout(closeCollapse, 50);
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-light">
            <div className="container-fluid">
                <Link className="navbar-brand d-flex align-items-center fs-6 fs-md-3 fs-lg-1" to="/" onClick={onNavClick}>
                    <img src={logo} alt="logo" width="32" height="32" className="d-inline-block align-text-top me-2 rounded-3" />
                    <span className="fw-bold">DIGITAL LIBRARY</span>
                </Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="mainNav" ref={collapseRef}>
                    <ul className="navbar-nav ms-auto mb-2 mb-lg-0 gap-2">
                        <li className="nav-item">
                            <NavLink to="/" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}> <FaHome/> Home</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/books" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}> <FaBook/> Books</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/cases" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}> <IoBriefcaseSharp/> Cases</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/judges" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active d-none' : 'nav-link d-none'}>Judges</NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink to="/about" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>About</NavLink>
                        </li>
                        {user && user.role === 'admin' && (
                            <li className="nav-item">
                                <NavLink to="/admin" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Admin</NavLink>
                            </li>
                        )}
                        {user ? (
                            <li className="nav-item dropdown">
                                <a className="nav-link dropdown-toggle" href="#" id="userMenu" role="button" data-bs-toggle="dropdown" aria-expanded="false">Logout</a>
                                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userMenu">
                                    <li><div className="dropdown-item-text"><strong>{user.name}</strong></div></li>
                                    <li><div className="dropdown-item-text small text-muted">{user.role || ''}</div></li>
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><button className="dropdown-item text-danger" onClick={() => { logout(); setTimeout(onNavClick, 50); }}>Logout</button></li>
                                </ul>
                            </li>
                        ) : (
                            <li className="nav-item">
                                <NavLink to="/Login" onClick={onNavClick} className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}  > <IoMdLogIn/> Login</NavLink>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
}