import React, { useEffect } from 'react';

export interface ToastMessage {
  id: string;
  text: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}

export interface ToastProps {
  message?: string;
  text?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  onClose?: ((id: string) => void) | (() => void);
  toasts?: ToastMessage[];
  onRemoveToast?: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  text,
  type = 'success',
  onClose,
  toasts,
  onRemoveToast,
}) => {
  // If array of toasts passed
  if (toasts && toasts.length > 0) {
    return (
      <div className="fixed top-5 right-5 z-[99999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            toast={t}
            onClose={() => {
              if (onRemoveToast) {
                onRemoveToast(t.id);
              } else if (onClose) {
                (onClose as (id: string) => void)(t.id);
              }
            }}
          />
        ))}
      </div>
    );
  }

  // Single toast mode
  const toastText = message || text;
  if (!toastText) return null;

  return (
    <div className="fixed top-5 right-5 z-[99999] flex flex-col gap-3 pointer-events-none">
      <ToastItem
        toast={{ id: 'single', text: toastText, type }}
        onClose={() => {
          if (onClose) {
            (onClose as () => void)();
          }
        }}
      />
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgClass =
    toast.type === 'error'
      ? 'bg-red-600'
      : toast.type === 'warning'
      ? 'bg-amber-600'
      : toast.type === 'info'
      ? 'bg-blue-600'
      : 'bg-brand-green';

  return (
    <div
      className={`pointer-events-auto ${bgClass} text-white px-6 py-3.5 rounded-xl shadow-2xl font-semibold text-sm animate-slide-in flex items-center justify-between gap-4 max-w-sm`}
    >
      <span>{toast.text}</span>
      <button
        onClick={onClose}
        className="text-white/80 hover:text-white font-bold text-lg leading-none"
      >
        &times;
      </button>
    </div>
  );
};

export default Toast;
