import React, { useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext.jsx';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export const Toast = () => {
  const { toast, closeToast } = useContext(AuthContext);

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        closeToast();
      }, 4000); // Auto-dismiss after 4 seconds
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  if (!toast.show) return null;

  // Icon selector based on type
  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const borderStyles = {
    success: 'border-l-4 border-l-emerald-500 dark:border-l-emerald-500',
    error: 'border-l-4 border-l-rose-500 dark:border-l-rose-500',
    warning: 'border-l-4 border-l-amber-500 dark:border-l-amber-500',
    info: 'border-l-4 border-l-blue-500 dark:border-l-blue-500',
  };

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 p-4 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 max-w-sm w-full animate-bounce-in ${borderStyles[toast.type] || borderStyles.success}`}>
      <div className="flex-shrink-0">{getIcon()}</div>
      <div className="flex-grow">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
          {toast.message}
        </p>
      </div>
      <button
        onClick={closeToast}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
