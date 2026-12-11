import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  Calendar,
  Ticket,
  LayoutDashboard,
  QrCode,
  ShieldCheck,
  FileText,
  User as UserIcon,
  Building2,
} from 'lucide-react';

export const BottomNav = () => {
  const { currentUser, activeScreen, navigateTo } = useApp();
  const role = currentUser?.role || 'mahasiswa';

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#7048E8]/10 shadow-[0_-4px_16px_rgba(73,48,168,0.06)] px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
      {role === 'mahasiswa' && (
        <div className="grid grid-cols-4 gap-0.5">
          <button
            onClick={() => navigateTo('explore')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'explore' || activeScreen === 'detail'
                ? 'text-[#7048E8] font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Jelajah</span>
          </button>
          <button
            onClick={() => navigateTo('calendar')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'calendar' ? 'text-[#7048E8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Kalender</span>
          </button>
          <button
            onClick={() => navigateTo('my-events')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'my-events' ? 'text-[#7048E8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Ticket className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Tiket</span>
          </button>
          <button
            onClick={() => navigateTo('documentation')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'documentation' ? 'text-[#7048E8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserIcon className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Galeri</span>
          </button>
        </div>
      )}

      {role === 'panitia' && (
        <div className="grid grid-cols-5 gap-0.5 items-end">
          <button
            onClick={() => navigateTo('panitia-dashboard')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'panitia-dashboard' ? 'text-[#4169E1] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Dashboard</span>
          </button>
          <button
            onClick={() => navigateTo('participants')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'participants' ? 'text-[#4169E1] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <QrCode className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Scanner</span>
          </button>
          <button
            onClick={() => navigateTo('manage-event')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'manage-event' ? 'text-[#4169E1] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#4169E1] text-white flex items-center justify-center -mt-3 shadow-md shadow-[#4169E1]/30 shrink-0">
              <span className="text-lg font-bold leading-none">+</span>
            </div>
            <span className="text-[10px] mt-0.5 truncate max-w-full">Buat</span>
          </button>
          <button
            onClick={() => navigateTo('proposals')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'proposals' ? 'text-[#4169E1] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Proposal</span>
          </button>
          <button
            onClick={() => navigateTo('reports')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'reports' ? 'text-[#4169E1] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">LPJ</span>
          </button>
        </div>
      )}

      {role === 'admin' && (
        <div className="grid grid-cols-4 gap-0.5">
          <button
            onClick={() => navigateTo('admin-dashboard')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'admin-dashboard' ? 'text-[#4930A8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Verifikasi</span>
          </button>
          <button
            onClick={() => navigateTo('proposals')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'proposals' ? 'text-[#4930A8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Proposal</span>
          </button>
          <button
            onClick={() => navigateTo('reports')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'reports' ? 'text-[#4930A8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Laporan</span>
          </button>
          <button
            onClick={() => navigateTo('explore')}
            className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition min-w-0 ${
              activeScreen === 'explore' ? 'text-[#4930A8] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-5 h-5 mb-0.5 shrink-0" />
            <span className="text-[10px] truncate max-w-full">Publik</span>
          </button>
        </div>
      )}
    </nav>
  );
};
