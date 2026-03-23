import React, { useEffect, useState } from 'react';
import './navbar.css';
import appLogo from '../images/sunquestlogo.png';

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/users/me', {
          credentials: 'include',
        });

        if (!res.ok) {
          throw new Error('Not authenticated');
        }

        const data = await res.json();
        setUser(data?.user || null);
      } catch (error) {
        console.error(error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="logo">
          <img src={appLogo} alt="app logo" style={{ width: '55px' }} />
          {' '}Get outside and explore!
        </div>
      </div>

      <div className="navbar-right">
        <span className="greeting">
          {loading ? 'Loading…' : `Hi, ${user?.name || 'User'}`}
        </span>
        <button className="menu-button">☰</button>
      </div>
    </nav>
  );
};

export default Navbar;
