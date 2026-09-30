import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAssetUrl, api } from '../services/api';
import Toast, { ToastMessage } from '../components/Toast';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const navigate = useNavigate();

  const addToast = (text: string, type: 'success' | 'error' = 'error') => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passRegex = /^(?=.*\d)[^\s]{8,}$/;

    if (!email.trim()) {
      newErrors.email = '*Email is required';
    } else if (!emailRegex.test(email)) {
      newErrors.email = '*Invalid Email';
    }

    if (!password.trim()) {
      newErrors.password = '*Password is required';
    } else if (!passRegex.test(password)) {
      newErrors.password = '*Password must be at least 8 characters with 1 number';
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = '*Confirm password is required';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = '*Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.forgotPasswordCheck({ email, password });
      if (res.success) {
        addToast('OTP Sent Successfully!', 'success');
        setTimeout(() => {
          navigate('/forget-password-opt');
        }, 1200);
      } else {
        addToast(res.message || 'Email not registered!', 'error');
      }
    } catch (err: any) {
      addToast(err.message || 'Error processing request', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url(${getAssetUrl('/images/lo.jpg')})` }}
    >
      <Toast toasts={toasts} onClose={removeToast} />

      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-sm shadow-md py-3 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={getAssetUrl('/images/logo.png')} alt="Logo" className="w-8 h-auto" />
            <img src={getAssetUrl('/images/logofont.png')} alt="Imbed Software" className="w-40 h-auto" />
          </Link>
          <Link to="/" className="text-gray-700 hover:text-brand-green font-medium text-sm">
            Home
          </Link>
        </div>
      </header>

      {/* Form Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-black/65 backdrop-blur-md border border-brand-green/30 rounded-2xl p-8 w-full max-w-md shadow-2xl">
          <div className="text-center mb-6">
            <img src={getAssetUrl('/images/logo.png')} alt="Logo" className="w-10 h-auto mx-auto mb-2" />
            <img
              src={getAssetUrl('/images/logofont.png')}
              alt="IMBED SOFTWARE"
              className="w-44 h-auto mx-auto mb-2"
            />
            <h4 className="text-white font-semibold text-lg">Reset Password</h4>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="registered@example.com"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-2.5 rounded-lg transition-all shadow-md transform hover:-translate-y-0.5 text-sm"
            >
              {loading ? 'Requesting...' : 'Request OTP'}
            </button>
          </form>

          <div className="text-center mt-5 text-sm text-gray-200">
            <span>Already have an account? </span>
            <Link to="/login" className="text-brand-green hover:underline font-semibold">
              Login here
            </Link>
          </div>
        </div>
      </main>

      <footer className="bg-brand-green text-white py-3 text-center text-xs font-medium">
        <p>&copy; {new Date().getFullYear()} Copyright Imbedsoftware.</p>
      </footer>
    </div>
  );
};

export default ForgotPasswordPage;
