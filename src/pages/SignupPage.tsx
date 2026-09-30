import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAssetUrl, api } from '../services/api';
import Toast, { ToastMessage } from '../components/Toast';
import LoadingScreen from '../components/LoadingScreen';

export const SignupPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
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

  const validateUsername = () => {
    const trimmed = username.trim();
    const regex = /^[a-zA-Z\s]+$/;
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, username: '*Name is required' }));
      return false;
    } else if (!regex.test(trimmed)) {
      setErrors((prev) => ({ ...prev, username: '*Invalid Name' }));
      return false;
    } else {
      setErrors((prev) => ({ ...prev, username: '' }));
      return true;
    }
  };

  const validateEmail = () => {
    const trimmed = email.trim();
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, email: '*Email is required' }));
      return false;
    } else if (!regex.test(trimmed)) {
      setErrors((prev) => ({ ...prev, email: '*Invalid Email' }));
      return false;
    } else {
      setErrors((prev) => ({ ...prev, email: '' }));
      return true;
    }
  };

  const validatePhone = () => {
    const trimmed = phone.trim();
    const regex = /^[0-9]{10}$/;
    if (!trimmed) {
      setErrors((prev) => ({ ...prev, phone: '*Phone number is required' }));
      return false;
    } else if (!regex.test(trimmed)) {
      setErrors((prev) => ({ ...prev, phone: '*Phone must be 10 digits' }));
      return false;
    } else {
      setErrors((prev) => ({ ...prev, phone: '' }));
      return true;
    }
  };

  const validatePassword = () => {
    const regex = /^(?=.*\d)[^\s]{8,}$/;
    if (!password.trim()) {
      setErrors((prev) => ({ ...prev, password: '*Password is required' }));
      return false;
    } else if (!regex.test(password)) {
      setErrors((prev) => ({
        ...prev,
        password: '*Password must be at least 8 characters, include 1 number, and no spaces',
      }));
      return false;
    } else {
      setErrors((prev) => ({ ...prev, password: '' }));
      return true;
    }
  };

  const validateConfirmPassword = () => {
    if (!confirmPassword.trim()) {
      setErrors((prev) => ({ ...prev, confirmPassword: '*Confirm Password is required' }));
      return false;
    } else if (confirmPassword !== password) {
      setErrors((prev) => ({ ...prev, confirmPassword: '*Passwords do not match' }));
      return false;
    } else {
      setErrors((prev) => ({ ...prev, confirmPassword: '' }));
      return true;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok1 = validateUsername();
    const ok2 = validateEmail();
    const ok3 = validatePhone();
    const ok4 = validatePassword();
    const ok5 = validateConfirmPassword();

    if (!ok1 || !ok2 || !ok3 || !ok4 || !ok5) return;

    setLoading(true);
    try {
      const res = await api.signup({ username, email, phone, password });
      if (res.success) {
        addToast('OTP Sent Successfully!', 'success');
        setTimeout(() => {
          navigate('/otp');
        }, 1200);
      } else {
        addToast(res.message || 'Email already exists!', 'error');
      }
    } catch (err: any) {
      addToast(err.message || 'Registration failed', 'error');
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

      {/* Signup Card */}
      <main className="flex-1 flex items-center justify-center p-4 my-8">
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

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Name</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onBlur={validateUsername}
                className="w-full px-3.5 py-2 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="Full Name"
              />
              {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={validateEmail}
                className="w-full px-3.5 py-2 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="name@example.com"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Phone Number</label>
              <input
                type="text"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={validatePhone}
                className="w-full px-3.5 py-2 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="10 digit number"
              />
              {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-white text-xs font-semibold uppercase mb-1">Create Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={validatePassword}
                className="w-full px-3.5 py-2 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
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
                onBlur={validateConfirmPassword}
                className="w-full px-3.5 py-2 bg-black/40 border border-brand-green/60 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-brand-green text-sm"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-2.5 rounded-lg transition-all shadow-md transform hover:-translate-y-0.5 mt-2 text-sm"
            >
              Request OTP
            </button>
          </form>

          <div className="text-center mt-4 text-sm text-gray-200">
            <span>Already have an account? </span>
            <Link to="/login" className="text-brand-green hover:underline font-semibold">
              Login here
            </Link>
          </div>

          <div className="mt-4">
            <a
              href={getAssetUrl('/auth/google')}
              className="flex items-center justify-center gap-3 w-full bg-white hover:bg-gray-100 text-gray-800 font-bold py-2.5 px-4 rounded-lg transition-all shadow-sm border border-gray-300 text-sm"
            >
              <img src={getAssetUrl('/images/google.png')} alt="Google" className="w-4 h-4" />
              <span>Sign Up with Google</span>
            </a>
          </div>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="bg-brand-green text-white py-3 text-center text-xs font-medium">
        <p>&copy; {new Date().getFullYear()} Copyright Imbedsoftware.</p>
      </footer>
    </div>
  );
};

export default SignupPage;
