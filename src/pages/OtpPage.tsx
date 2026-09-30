import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAssetUrl, api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Toast, { ToastMessage } from '../components/Toast';

export const OtpPage: React.FC = () => {
  const [otp, setOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState(75);
  const [canResend, setCanResend] = useState(false);
  const [email, setEmail] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const addToast = (text: string, type: 'success' | 'error' = 'error') => {
    setToasts((prev) => [...prev, { id: Date.now().toString(), text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Poll status once on load
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.getOtpStatus();
        if (res.inOtpSession) {
          if (res.email) setEmail(res.email);
          if (res.remainingTime !== undefined) {
            setTimeLeft(res.remainingTime);
            if (res.remainingTime < 60) setCanResend(true);
          }
        } else {
          // If not in OTP session, redirect to signup
          navigate('/signup');
        }
      } catch (e) {
        console.error('Failed to get OTP status', e);
      }
    };
    fetchStatus();
  }, [navigate]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        if (prev <= 60) {
          setCanResend(true);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      addToast('Please enter the 6-digit OTP code', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await api.verifyOtp(otp.trim());
      if (res.success) {
        addToast('Verification successful!', 'success');
        await refreshUser();
        setTimeout(() => {
          navigate('/devices');
        }, 1000);
      } else {
        addToast(res.message || 'Incorrect OTP', 'error');
      }
    } catch (err: any) {
      addToast(err.message || 'Incorrect OTP', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    try {
      const res = await api.resendOtp();
      if (res.success) {
        addToast('New OTP sent to email!', 'success');
        setTimeLeft(75);
        setCanResend(false);
      } else {
        addToast(res.message || 'Failed to resend OTP', 'error');
      }
    } catch (e: any) {
      addToast(e.message || 'Error resending OTP', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-brand-dark text-brand-light">
      <Toast toasts={toasts} onClose={removeToast} />

      {/* Navbar */}
      <header className="bg-brand-tertiary border-b border-brand-border py-3 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={getAssetUrl('/images/logo.png')} alt="Logo" className="w-8 h-auto" />
            <span className="font-bold text-lg text-brand-green tracking-wider">IMBED SOFTWARE</span>
          </Link>
          <Link to="/" className="text-sm font-medium hover:text-brand-green">
            Home
          </Link>
        </div>
      </header>

      {/* Form Container */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-brand-card border border-brand-border rounded-2xl p-8 w-full max-w-md shadow-2xl">
          <div className="text-center mb-6">
            <img
              src={getAssetUrl('/images/logo.png')}
              alt="Logo"
              className="w-10 h-auto mx-auto mb-2"
            />
            <img
              src={getAssetUrl('/images/logofont.png')}
              alt="IMBED SOFTWARE"
              className="w-44 h-auto mx-auto mb-4"
            />
            <h2 className="text-xl font-bold bg-brand-green text-brand-dark py-2 px-4 rounded-lg">
              OTP Verification
            </h2>
          </div>

          <div className="text-center mb-4">
            <button
              onClick={() => navigate(-1)}
              className="text-xs text-brand-green hover:underline cursor-pointer font-medium"
            >
              &larr; Change Email ({email || 'Back'})
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-brand-light mb-1">
                Check your email & enter OTP
              </label>
              <input
                type="text"
                id="otp"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="6-digit OTP"
                required
                className="w-full text-center text-2xl tracking-widest px-4 py-3 bg-brand-darker border border-brand-border rounded-lg text-brand-light focus:outline-none focus:border-brand-green font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={loading || timeLeft === 0}
              className={`w-full py-3 rounded-lg font-bold text-sm transition-all shadow-md ${
                timeLeft === 0
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-brand-green hover:bg-brand-green-hover text-brand-dark cursor-pointer'
              }`}
            >
              {loading ? 'Verifying...' : 'Confirm'}
            </button>

            <div className="flex items-center justify-between text-sm pt-2">
              <span className="text-brand-muted">
                Time Left: <span className="text-brand-green font-bold font-mono">{timeLeft}s</span>
              </span>
              <button
                type="button"
                onClick={handleResend}
                disabled={!canResend}
                className={`font-semibold transition-colors ${
                  canResend
                    ? 'text-blue-400 hover:text-blue-300 underline cursor-pointer'
                    : 'text-gray-500 cursor-not-allowed'
                }`}
              >
                Resend OTP
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="bg-brand-green text-brand-dark py-3 text-center text-xs font-semibold">
        <p>&copy; {new Date().getFullYear()} Copyright Imbedsoftware.</p>
      </footer>
    </div>
  );
};

export default OtpPage;
