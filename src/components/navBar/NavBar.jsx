import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './NavBar.css';
import logo from '../../assets/logo.ico'

const NavBar = () => {
    return (
        <nav className="navbar">
            <div className="navbar-logo">

                <Link to="/" className='links'><img src= {logo} alt="Logo" />
                <span>DIGITAL LIBRARY</span>
                </Link>
                
            </div>
            <ul className="navbar-links">
                <li>
                    <NavLink to="/" className={({isActive}) => isActive ? 'links active' : 'links'}>HOME</NavLink>
                </li>

                 <li>
                    <NavLink to="/books" className={({isActive}) => isActive ? 'links active' : 'links'}>BOOKS</NavLink>
                </li>
                
                <li>
                    <NavLink to="/cases" className={({isActive}) => isActive ? 'links active' : 'links'}>CASES</NavLink>
                </li>

                <li>
                    <NavLink to="/judges" className={({isActive}) => isActive ? 'links active' : 'links'}>JUDGES</NavLink>
                </li>
             
                <li>
                    <NavLink to="/about" className={({isActive}) => isActive ? 'links active' : 'links'}>ABOUT</NavLink>
                </li>
            </ul>
        </nav>
    );
};

export default NavBar;