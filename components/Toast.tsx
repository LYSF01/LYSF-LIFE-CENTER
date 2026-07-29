import React, { useEffect } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';

export type ToastType = 'SUCCESS' | 'ERROR' | 'WARNING' | 'INFO';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    SUCCESS: <CheckCircle2 className="text-emerald-500" size={24} />,
    ERROR: <XCircle className="text-rose-500" size={24} />,
    WARNING: <AlertTriangle className="text-amber-500" size={24} />,
    INFO: <Info className="text-blue-500" size={24} />
  };

  const bgColors = {
    SUCCESS: 'bg-emerald-50 border-emerald-200',
    ERROR: 'bg-rose-50 border-rose-200',
    WARNING: 'bg-amber-50 border-amber-200',
    INFO: 'bg-blue-50 border-blue-200'
  };

  return (
    <div className={`fixed top-4 right-4 z-[9999] flex items-center gap-4 p-4 rounded-2xl border shadow-2xl animate-in slide-in-from-top-2 fade-in duration-300 ${bgColors[type]}`}>
      {icons[type]}
      <p className="font-bold text-slate-700 text-sm">{message}</p>
    </div>
  );
};
