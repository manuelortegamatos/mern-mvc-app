// client/src/components/Navbar.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import {useAuth} from '../hooks/useAuth.js';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout,loading } = useAuth();

  if(loading) return <div className='navbar'>Loading...</div>; // Show loading state while auth is initializing
  
  const isAuthenticated =!!user; // Show nothing while loading, then true/false based on user
  return (
      <nav>
        {/* Principal link */}
        <Link to="/">Menu</Link> 

        {/* Admin link */}
          {user?.role === 'admin' && (
            <Link to="/admin/users" className='admin-link'>
              User Management (Admin)
            </Link>
          )}
        
       {/* Auth Toggle */}
        { isAuthenticated? 
          (<button 
            onClick={logout}
            className='logout-button'>
            Log out
          </button>): (
            <>
              <Link to="/login">Sign in</Link> 
              <Link to="/register">Register</Link>
            </>
        ) } {/* <--- Aquí está la integración */
          
          }
        {/* ... login/ lougt buttons... */}
      </nav>
  );
};

// add this line to make it availabe 

export default Navbar;
