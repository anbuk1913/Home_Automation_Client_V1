import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAssetUrl, api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Toast, { ToastMessage } from '../components/Toast';
import LoadingScreen from '../components/LoadingScreen';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const addToast = (text: string, type: 'success' | 'error' = 'error') => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const validateEmail = () => {
    const trimmed = email.trim();
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) {
      setEmailError('*Email is required');
      return false;
    } else if (!regex.test(trimmed)) {
      setEmailError('*Please enter a valid email address');
      return false;
    } else {
      setEmailError('');
      return true;
    }
  };

  const validatePassword = () => {
    const trimmed = password.trim();
    if (!trimmed) {
      setPasswordError('*Password is required');
      return false;
    } else {
      setPasswordError('');
      return true;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEmailOk = validateEmail();
    const isPassOk = validatePassword();
    if (!isEmailOk || !isPassOk) return;

    setLoading(true);
    try {
      const res = await api.login({ email, password });
      if (res.success) {
        addToast('Login successful!', 'success');
        await refreshUser();
        setTimeout(() => {
          navigate('/devices');
        }, 500);
      } else {
        addToast(res.message || 'Incorrect Email or Password!', 'error');
      }
    } catch (err: any) {
      addToast(err.message || 'Failed to connect to server', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between bg-cover bg-center bg-no-repeat relative"
      style={{ backgroundImage: `url(${getAssetUrl('/images/lo.jpg')})` }}
    >
      <LoadingScreen show={loading} />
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

      {/* Login Card */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-black/65 backdrop-blur-md border border-brand-green/30 rounded-2xl p-8 w-full max-w-md shadow-2xl shadow-black/60">
          <div className="text-center mb-6">
            <img
              src={getAssetUrl('/images/logo.png')}
              alt="Logo"
              className="w-10 h-auto mx-auto mb-2"
            />
            <img
              src={getAssetUrl('/images/logofont.png')}
              alt="Imbed Software"
              className="w-48 h-auto mx-auto"
            />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={validateEmail}
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                placeholder="name@example.com"
              />
              {emailError && <p className="text-red-400 text-xs mt-1">{emailError}</p>}
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={validatePassword}
                className="w-full px-4 py-2.5 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
                placeholder="••••••••"
              />
              {passwordError && <p className="text-red-400 text-xs mt-1">{passwordError}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-2.5 rounded-lg transition-all shadow-md transform hover:-translate-y-0.5"
            >
              Log In
            </button>
          </form>

          <div className="text-center mt-5 text-sm text-gray-200 space-y-2">
            <div>
              <span>Don't have an account? </span>
              <Link to="/signup" className="text-brand-green hover:underline font-semibold">
                Create one
              </Link>
            </div>
            <div>
              <Link to="/forget-password" className="text-brand-green hover:underline text-xs">
                Forgot password?
              </Link>
            </div>
          </div>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-600/60" />
            </div>
            <span className="relative bg-transparent px-3 text-xs uppercase tracking-wider text-gray-300">
              Or
            </span>
          </div>

          <a
            href={getAssetUrl('/auth/google')}
            className="flex items-center justify-center gap-3 w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-2.5 px-4 rounded-lg transition-all shadow-sm border border-gray-300"
          >
            <img src={getAssetUrl('/images/google.png')} alt="Google" className="w-5 h-5" />
            <span>Login with Google</span>
          </a>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="bg-brand-green text-white py-3 text-center text-xs font-medium">
        <p>&copy; {new Date().getFullYear()} Copyright Imbedsoftware.</p>
      </footer>
    </div>
  );
};

export default LoginPage;
