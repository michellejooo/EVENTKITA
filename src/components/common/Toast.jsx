import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const Toast = () => {
  const { toast, hideToast } = useApp();

  if (!toast.show) return null;

  const getStyle = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
        };
      case 'error':
        return {
          bg: 'bg-rose-50 border-rose-200 text-rose-900',
          icon: <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-[#F1EDFF] border-[#7048E8]/30 text-[#4930A8]',
          icon: <Info className="w-5 h-5 text-[#7048E8] flex-shrink-0" />,
        };
    }
  };

  const style = getStyle();

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-sm ${style.bg}`}
        style={{
          boxShadow: '0px 10px 24px -4px rgba(73, 48, 168, 0.12)',
        }}
      >
        {style.icon}
        <div className="flex-1 text-sm font-medium leading-snug">{toast.message}</div>
        <button
          onClick={hideToast}
          className="text-slate-400 hover:text-slate-700 transition p-0.5 rounded-lg hover:bg-black/5"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
