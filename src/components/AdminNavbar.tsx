import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getAssetUrl, api } from '../services/api';
import { Users, FileQuestion, LogOut, Menu, X } from 'lucide-react';

export const AdminNavbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.adminLogout();
    } catch (e) {
      console.error('Admin logout error:', e);
    } finally {
      navigate('/admin');
    }
  };

  return (
    <nav className="bg-gradient-to-r from-brand-darker to-brand-dark border-b border-brand-border sticky top-0 z-50 px-6 py-4 shadow-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/admin/users" className="flex items-center gap-3">
          <img src={getAssetUrl('/images/logo.png')} alt="Logo" className="w-9 h-auto" />
          <span className="font-bold text-lg text-brand-light">
            IMBED <span className="text-brand-green">ADMIN</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/admin/users"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              location.pathname === '/admin/users'
                ? 'bg-brand-green/20 text-brand-green border border-brand-green/40'
                : 'text-brand-light hover:bg-brand-border hover:text-brand-green'
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </Link>
          <Link
            to="/admin/requests"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              location.pathname === '/admin/requests'
                ? 'bg-brand-green/20 text-brand-green border border-brand-green/40'
                : 'text-brand-light hover:bg-brand-border hover:text-brand-green'
            }`}
          >
            <FileQuestion className="w-4 h-4" /> Requests
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-brand-light hover:text-brand-green"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-brand-border flex flex-col gap-2">
          <Link
            to="/admin/users"
            className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
              location.pathname === '/admin/users'
                ? 'bg-brand-green text-brand-dark font-bold'
                : 'text-brand-light hover:bg-brand-border'
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </Link>
          <Link
            to="/admin/requests"
            className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
              location.pathname === '/admin/requests'
                ? 'bg-brand-green text-brand-dark font-bold'
                : 'text-brand-light hover:bg-brand-border'
            }`}
          >
            <FileQuestion className="w-4 h-4" /> Requests
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-left bg-red-600 text-white px-3 py-2 rounded text-sm font-semibold"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default AdminNavbar;
