import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, ArrowLeft, AlertTriangle, ShieldAlert, Search, Clock, Cpu } from 'lucide-react';

interface ErrorPageProps {
  errorCode?: number;
  errorMessage?: string;
}

const getErrorDetails = (code: number) => {
  const details: { [key: number]: { title: string; desc: string; icon: React.ReactNode } } = {
    400: {
      title: 'Bad Request',
      desc: 'The request could not be understood by the server due to malformed syntax.',
      icon: <AlertTriangle className="w-12 h-12 text-amber-400" />,
    },
    401: {
      title: 'Unauthorized',
      desc: 'Authentication is required to access this resource. Please log in and try again.',
      icon: <ShieldAlert className="w-12 h-12 text-brand-green" />,
    },
    403: {
      title: 'Forbidden',
      desc: "You don't have the necessary permissions to access this smart home resource.",
      icon: <ShieldAlert className="w-12 h-12 text-red-400" />,
    },
    404: {
      title: 'Page Not Found',
      desc: "The page or device you're looking for doesn't exist or has been moved.",
      icon: <Search className="w-12 h-12 text-brand-green" />,
    },
    408: {
      title: 'Request Timeout',
      desc: 'The server or IoT device timed out waiting for the request. Please try again.',
      icon: <Clock className="w-12 h-12 text-amber-400" />,
    },
    500: {
      title: 'Internal Server Error',
      desc: 'Something went wrong on our end. Please try again later.',
      icon: <Cpu className="w-12 h-12 text-red-400" />,
    },
  };

  return (
    details[code] || {
      title: `Error ${code}`,
      desc: 'An unexpected error occurred. Please try again or contact support.',
      icon: <AlertTriangle className="w-12 h-12 text-brand-green" />,
    }
  );
};

const ErrorPage: React.FC<ErrorPageProps> = ({
  errorCode: propErrorCode,
  errorMessage: propErrorMessage,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as { errorCode?: number; errorMessage?: string } | undefined;
  const code = propErrorCode || state?.errorCode || 404;
  const message = propErrorMessage || state?.errorMessage;
  const errorInfo = getErrorDetails(code);

  return (
    <div className="min-h-screen bg-brand-dark flex items-center justify-center p-4 relative overflow-hidden font-quicksand">
      {/* Background circuit ambient lights */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-green/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-green-light/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full bg-brand-card/90 backdrop-blur-md border border-brand-border-dark rounded-3xl p-8 sm:p-12 text-center shadow-2xl">
        {/* Top Accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-green to-brand-green-light rounded-t-3xl" />

        {/* Error Icon */}
        <div className="relative mx-auto mb-6 w-24 h-24 rounded-full bg-brand-darker border-2 border-brand-border-dark flex items-center justify-center shadow-xl">
          <div className="absolute inset-0 rounded-full border border-brand-green/40 animate-ping" />
          {errorInfo.icon}
        </div>

        {/* Error Code */}
        <div className="text-6xl sm:text-7xl font-extrabold bg-gradient-to-r from-brand-green to-brand-green-light bg-clip-text text-transparent mb-2">
          {code}
        </div>

        {/* Error Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-light uppercase tracking-wider mb-3">
          {errorInfo.title}
        </h1>

        {/* Optional Custom Error Message */}
        {message && message !== errorInfo.title && (
          <p className="text-sm font-semibold text-brand-green mb-2">{message}</p>
        )}

        {/* Description */}
        <p className="text-brand-gray text-sm sm:text-base leading-relaxed mb-8">
          {errorInfo.desc}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-green to-brand-green-light hover:from-brand-green-light hover:to-brand-green text-brand-darker font-bold rounded-xl shadow-lg shadow-brand-green/20 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-border-dark hover:bg-brand-hover text-brand-light font-semibold rounded-xl border border-brand-border transition-all duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
