import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../services/api';
import { Menu, X, User as UserIcon, LogOut, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleNavClick = (hash: string) => {
    if (location.pathname !== '/') {
      navigate('/' + hash);
    } else {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav className="bg-brand-tertiary text-brand-light sticky top-0 z-50 border-b border-brand-border px-6 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <img
            src={getAssetUrl('/images/logo.png')}
            alt="Logo"
            className="w-10 h-auto object-contain transition-transform group-hover:scale-105"
          />
          <span className="font-bold text-xl tracking-wider text-brand-green hidden sm:inline-block">
            IMBED SOFTWARE
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-6 text-sm font-medium">
          <li>
            <Link
              to="/"
              className={`hover:text-brand-green transition-colors ${
                location.pathname === '/' ? 'text-brand-green font-semibold' : 'text-brand-light'
              }`}
            >
              Home
            </Link>
          </li>
          <li>
            <button
              onClick={() => handleNavClick('#about')}
              className="hover:text-brand-green transition-colors text-brand-light"
            >
              About
            </button>
          </li>
          <li>
            <Link
              to="/devices"
              className={`hover:text-brand-green transition-colors ${
                location.pathname.startsWith('/devices')
                  ? 'text-brand-green font-semibold'
                  : 'text-brand-light'
              }`}
            >
              Devices
            </Link>
          </li>
          <li>
            <Link
              to="/temperature"
              className={`hover:text-brand-green transition-colors ${
                location.pathname === '/temperature'
                  ? 'text-brand-green font-semibold'
                  : 'text-brand-light'
              }`}
            >
              Temperature
            </Link>
          </li>
          <li>
            <button
              onClick={() => handleNavClick('#services')}
              className="hover:text-brand-green transition-colors text-brand-light"
            >
              Services
            </button>
          </li>
          <li>
            <button
              onClick={() => handleNavClick('#contact')}
              className="hover:text-brand-green transition-colors text-brand-light"
            >
              Contact
            </button>
          </li>
        </ul>

        {/* Right side buttons / profile */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 py-1.5 px-3 rounded-lg hover:bg-brand-border/50 transition-all text-sm font-medium"
              >
                <span>
                  Welcome, <span className="text-brand-green font-bold">{user.name}</span>
                </span>
                {user.picture ? (
                  <img
                    src={getAssetUrl(user.picture)}
                    alt={user.name}
                    className="w-8 h-8 rounded-full border-2 border-brand-green object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full border-2 border-brand-green bg-brand-dark flex items-center justify-center text-brand-green font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <ChevronDown className="w-4 h-4 text-brand-muted" />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-brand-tertiary border border-brand-border rounded-xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-brand-border text-xs text-brand-muted truncate">
                    Signed in as <b className="text-brand-light">{user.email}</b>
                  </div>
                  <Link
                    to="/devices"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-brand-border hover:text-brand-green transition-colors"
                  >
                    <UserIcon className="w-4 h-4" /> My Devices
                  </Link>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full text-left flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-brand-border hover:text-red-300 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="bg-brand-green hover:bg-brand-green-hover text-brand-dark px-4 py-1.5 rounded-md font-semibold text-sm transition-all shadow-md"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-brand-green hover:bg-brand-green-hover text-brand-dark px-4 py-1.5 rounded-md font-semibold text-sm transition-all shadow-md"
              >
                Signup
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-brand-light hover:text-brand-green transition-colors focus:outline-none"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-brand-border flex flex-col gap-3">
          <Link
            to="/"
            className="py-2 px-3 rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            Home
          </Link>
          <button
            onClick={() => handleNavClick('#about')}
            className="py-2 px-3 text-left rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            About
          </button>
          <Link
            to="/devices"
            className="py-2 px-3 rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            Devices
          </Link>
          <Link
            to="/temperature"
            className="py-2 px-3 rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            Temperature
          </Link>
          <button
            onClick={() => handleNavClick('#services')}
            className="py-2 px-3 text-left rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            Services
          </button>
          <button
            onClick={() => handleNavClick('#contact')}
            className="py-2 px-3 text-left rounded hover:bg-brand-border hover:text-brand-green text-sm"
          >
            Contact
          </button>

          <div className="pt-2 border-t border-brand-border flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <div className="px-3 py-1 text-xs text-brand-muted">
                  Signed in as: <span className="text-brand-green font-bold">{user.name}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 py-2 px-3 text-left text-red-400 hover:bg-brand-border rounded text-sm"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center bg-brand-green text-brand-dark py-2 rounded-md font-semibold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center bg-brand-green text-brand-dark py-2 rounded-md font-semibold text-sm"
                >
                  Signup
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
