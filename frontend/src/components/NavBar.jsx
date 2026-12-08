// frontend/src/components/NavBar.jsx
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Sun, Moon, LogOut, Menu, X, PackagePlus, Boxes, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// Derives 1-2 uppercase initials for the user avatar circle
function getInitials(name) {
  if (!name) return 'SP';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <header className="navbar-header">
      <nav className="navbar container" aria-label="Main navigation">
        {/* Brand Logo (SVG parcel box + speed lines) */}
        <Link
          to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}
          className="brand-link"
          onClick={closeDrawer}
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="36" height="36" rx="10" fill="#4F46E5" />
            <path
              d="M10 13.5L18 9L26 13.5V22.5L18 27L10 22.5V13.5Z"
              stroke="white"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M10 13.5L18 18L26 13.5M18 18V27"
              stroke="white"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M4 16H8M3 20H7"
              stroke="#F97316"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="brand-text">
            Swift<span>Parcel</span>
          </span>
        </Link>

        {/* Desktop navigation links rendered conditionally by login state and role */}
        <div className="nav-links-desktop">
          {!token && (
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Sign In
            </NavLink>
          )}

          {token && role !== 'agent' && (
            <>
              <NavLink
                to="/book"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <PackagePlus size={16} aria-hidden="true" />
                <span>Book Parcel</span>
              </NavLink>
              <NavLink
                to="/my-parcels"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Boxes size={16} aria-hidden="true" />
                <span>My Parcels</span>
              </NavLink>
            </>
          )}

          {/* Show Agent Panel link ONLY when logged in with role 'agent' */}
          {token && role === 'agent' && (
            <NavLink
              to="/agent"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Agent Panel</span>
            </NavLink>
          )}
        </div>

        {/* Right Controls: Theme toggle + User Avatar/Badge + Logout */}
        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {token && customer && (
            <div className="nav-user-desktop">
              <div className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {getInitials(customer.name)}
                </span>
                <div className="user-meta">
                  <span className="user-name">{customer.name}</span>
                  <span className={`role-badge role-${role}`}>{role}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setDrawerOpen((o) => !o)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Slide-in Navigation Drawer */}
      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={closeDrawer}
          role="presentation"
        >
          <div
            className="mobile-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Mobile menu"
          >
            {token && customer && (
              <div className="mobile-user-header">
                <span className="user-avatar" aria-hidden="true">
                  {getInitials(customer.name)}
                </span>
                <div>
                  <div className="user-name">{customer.name}</div>
                  <span className={`role-badge role-${role}`}>{role}</span>
                </div>
              </div>
            )}

            <div className="mobile-drawer-links">
              {!token && (
                <NavLink to="/" className="mobile-nav-link" onClick={closeDrawer}>
                  Sign In / Register
                </NavLink>
              )}

              {token && role !== 'agent' && (
                <>
                  <NavLink to="/book" className="mobile-nav-link" onClick={closeDrawer}>
                    <PackagePlus size={18} aria-hidden="true" />
                    <span>Book Parcel</span>
                  </NavLink>
                  <NavLink to="/my-parcels" className="mobile-nav-link" onClick={closeDrawer}>
                    <Boxes size={18} aria-hidden="true" />
                    <span>My Parcels</span>
                  </NavLink>
                </>
              )}

              {token && role === 'agent' && (
                <NavLink to="/agent" className="mobile-nav-link" onClick={closeDrawer}>
                  <ShieldCheck size={18} aria-hidden="true" />
                  <span>Agent Panel</span>
                </NavLink>
              )}
            </div>

            {token && (
              <button
                type="button"
                className="btn btn-danger mobile-logout-btn"
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
