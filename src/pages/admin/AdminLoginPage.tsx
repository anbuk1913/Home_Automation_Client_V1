import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { api, getAssetUrl } from '../../services/api';

const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email and password are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.adminLogin({ email: email.trim(), password });
      if (res.success) {
        navigate('/admin/users');
      } else {
        setError(res.message || 'Invalid admin credentials');
      }
    } catch (err: any) {
      console.error('Admin login error:', err);
      setError(err.message || 'Server error occurred during admin login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#4e535c] flex items-center justify-center p-4 font-quicksand">
      <div className="w-full max-w-sm bg-white/70 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/40">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <img
            src={getAssetUrl('/images/logo.png')}
            alt="Logo"
            className="w-12 h-12 object-contain"
          />
        </div>

        <h2 className="text-2xl font-bold uppercase tracking-wider text-center text-[#23300d] mb-6">
          Admin Login
        </h2>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-100 border border-red-300 text-red-700 text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                className="w-full pl-9 pr-4 py-2.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-[#8cbf3a] focus:ring-2 focus:ring-[#8cbf3a]/30 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-800 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-9 pr-4 py-2.5 bg-white/80 border border-gray-300 rounded-xl text-gray-900 text-sm focus:outline-none focus:border-[#8cbf3a] focus:ring-2 focus:ring-[#8cbf3a]/30 transition-all"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#8cbf3a] hover:bg-[#75a832] active:scale-95 text-white font-bold rounded-xl shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Login</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
