import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { RoleBadge } from '../common/RoleBadge';
import {
  Calendar,
  Compass,
  Ticket,
  LayoutDashboard,
  CalendarPlus,
  QrCode,
  Image as ImageIcon,
  FileText,
  ShieldCheck,
  ChevronDown,
  LogOut,
  RotateCcw,
  Sparkles,
  Menu,
  X,
  Bell,
} from 'lucide-react';

export const Navbar = () => {
  const {
    currentUser,
    activeScreen,
    navigateTo,
    switchRole,
    logout,
    resetAllData,
    events,
  } = useApp();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const pendingCount = events.filter((e) => e.status === 'pending').length;
  const currentRole = currentUser?.role || 'mahasiswa';

  const handleRoleSelect = (role) => {
    switchRole(role);
    setIsRoleDropdownOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#7048E8]/10 shadow-[0_2px_12px_rgba(73,48,168,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => {
                if (currentRole === 'admin') navigateTo('admin-dashboard');
                else if (currentRole === 'panitia') navigateTo('panitia-dashboard');
                else navigateTo('explore');
              }}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7048E8] via-[#5728cf] to-[#4169e1] flex items-center justify-center text-white shadow-md shadow-[#7048E8]/20 group-hover:scale-105 transition duration-200">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl tracking-tight text-slate-900 font-display">
                    EVENT<span className="text-[#7048E8]">.KITA</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase -mt-0.5 hidden sm:block">
                  Discover. Join. Experience.
                </p>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 ml-4">
              {currentRole === 'mahasiswa' && (
                <>
                  <button
                    onClick={() => navigateTo('explore')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'explore' || activeScreen === 'detail'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-4 h-4" /> Jelajah Event
                  </button>
                  <button
                    onClick={() => navigateTo('calendar')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'calendar'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-4 h-4" /> Kalender
                  </button>
                  <button
                    onClick={() => navigateTo('my-events')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'my-events'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Ticket className="w-4 h-4" /> My Events
                  </button>
                  <button
                    onClick={() => navigateTo('documentation')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'documentation'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" /> Dokumentasi
                  </button>
                </>
              )}

              {currentRole === 'panitia' && (
                <>
                  <button
                    onClick={() => navigateTo('panitia-dashboard')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'panitia-dashboard'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard Panitia
                  </button>
                  <button
                    onClick={() => navigateTo('manage-event')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'manage-event'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <CalendarPlus className="w-4 h-4" /> Buat / Kelola Event
                  </button>
                  <button
                    onClick={() => navigateTo('participants')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'participants'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-4 h-4" /> Presensi & Peserta
                  </button>
                  <button
                    onClick={() => navigateTo('documentation')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'documentation'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" /> Dokumentasi
                  </button>
                  <button
                    onClick={() => navigateTo('reports')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'reports'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4" /> Laporan LPJ
                  </button>
                </>
              )}

              {currentRole === 'admin' && (
                <>
                  <button
                    onClick={() => navigateTo('admin-dashboard')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'admin-dashboard'
                        ? 'bg-[#EDE9FE] text-[#4930A8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Ringkasan Kampus
                  </button>
                  <button
                    onClick={() => navigateTo('admin-dashboard')}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition relative"
                  >
                    <ShieldCheck className="w-4 h-4" /> Verifikasi Event
                    {pendingCount > 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1 animate-pulse">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => navigateTo('reports')}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                      activeScreen === 'reports'
                        ? 'bg-[#EDE9FE] text-[#4930A8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4" /> Review LPJ
                  </button>
                  <button
                    onClick={() => navigateTo('explore')}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
                  >
                    <Compass className="w-4 h-4" /> Lihat Publik
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Role Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold shadow-xs transition"
                title="Ganti Peran Pengguna"
              >
                <RoleBadge role={currentRole} size="sm" showIcon={false} />
                <span className="hidden md:inline text-slate-600 font-medium">Ubah Role</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900 font-display">Masuk / Ganti Akun Role</p>
                    <p className="text-[11px] text-slate-500">Pilih peran untuk autentikasi ke akun terkait:</p>
                  </div>

                  <button
                    onClick={() => handleRoleSelect('mahasiswa')}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition ${
                      currentRole === 'mahasiswa' ? 'bg-[#F1EDFF] text-[#7048E8] font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">Mahasiswa</div>
                      <div className="text-[11px] opacity-75">Jelajah, pendaftaran, e-tiket, kalender</div>
                    </div>
                    {currentRole === 'mahasiswa' && <span className="w-2 h-2 rounded-full bg-[#7048E8]" />}
                  </button>

                  <button
                    onClick={() => handleRoleSelect('panitia')}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition ${
                      currentRole === 'panitia' ? 'bg-[#EBF1FF] text-[#4169E1] font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">Panitia (Organizer)</div>
                      <div className="text-[11px] opacity-75">Kelola event, QR scanner, peserta, LPJ</div>
                    </div>
                    {currentRole === 'panitia' && <span className="w-2 h-2 rounded-full bg-[#4169E1]" />}
                  </button>

                  <button
                    onClick={() => handleRoleSelect('admin')}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition ${
                      currentRole === 'admin' ? 'bg-[#EDE9FE] text-[#4930A8] font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold">Admin Kampus</div>
                      <div className="text-[11px] opacity-75">Verifikasi event, kelola user, kategori, audit</div>
                    </div>
                    {currentRole === 'admin' && <span className="w-2 h-2 rounded-full bg-[#4930A8]" />}
                  </button>

                  {currentRole === 'admin' && (
                    <div className="pt-2 mt-1 border-t border-slate-100 px-2 flex justify-between">
                      <button
                        onClick={() => {
                          resetAllData();
                          setIsRoleDropdownOpen(false);
                        }}
                        className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium py-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset Data Demo
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-xl text-slate-600 hover:text-[#7048E8] hover:bg-slate-50 transition relative"
                aria-label="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#7048E8]" />
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900 font-display">Pemberitahuan</span>
                    <span className="text-[10px] text-[#7048E8] font-semibold">Tandai Dibaca</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F8F9FF] border border-[#7048E8]/10">
                      <p className="font-semibold text-slate-900">Event Disetujui: Nusantara AI Summit</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Pendaftaran telah dibuka untuk seluruh mahasiswa.</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">10 menit yang lalu</span>
                    </div>
                    <div className="p-2.5 rounded-xl hover:bg-slate-50 transition">
                      <p className="font-semibold text-slate-800">Tiket E-Pass Siap Digunakan</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">Tunjukkan QR Code saat presensi di aula.</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">1 jam yang lalu</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar / Login Button */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1 pl-1.5 rounded-full hover:bg-slate-100 transition border border-slate-200"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#7048E8]/20"
                  />
                  <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate hidden md:block">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pr-1 hidden md:block" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center gap-3 pb-3 mb-2 border-b border-slate-100">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                        <div className="mt-1">
                          <RoleBadge role={currentUser.role} size="sm" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-slate-700">
                      {currentUser.role === 'mahasiswa' && (
                        <button
                          onClick={() => {
                            navigateTo('my-events');
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#F1EDFF] hover:text-[#7048E8] transition text-left"
                        >
                          <Ticket className="w-4 h-4" /> Tiket & Event Saya
                        </button>
                      )}
                      {currentUser.role === 'panitia' && (
                        <button
                          onClick={() => {
                            navigateTo('panitia-dashboard');
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#EBF1FF] hover:text-[#4169E1] transition text-left"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Kelola Event Saya
                        </button>
                      )}
                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            navigateTo('admin-dashboard');
                            setIsProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-[#EDE9FE] hover:text-[#4930A8] transition text-left"
                        >
                          <ShieldCheck className="w-4 h-4" /> Panel Admin Kampus
                        </button>
                      )}
                      <button
                        onClick={() => {
                          logout();
                          setIsProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition text-left font-semibold"
                      >
                        <LogOut className="w-4 h-4" /> Keluar Akun
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => navigateTo('login')}
                className="px-4 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition shadow-sm"
              >
                Masuk / Daftar
              </button>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2 duration-200">
          <div className="py-2 border-b border-slate-100">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Peran Aktif:</span>
            <div className="mt-1 flex items-center justify-between">
              <RoleBadge role={currentRole} size="md" />
              <div className="flex gap-1">
                {['mahasiswa', 'panitia', 'admin'].map((r) => (
                  <button
                    key={r}
                    onClick={() => handleRoleSelect(r)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                      currentRole === r ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <button
              onClick={() => {
                navigateTo('explore');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#F1EDFF] hover:text-[#7048E8]"
            >
              <Compass className="w-4 h-4" /> Jelajah Event
            </button>
            <button
              onClick={() => {
                navigateTo('calendar');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#F1EDFF] hover:text-[#7048E8]"
            >
              <Calendar className="w-4 h-4" /> Kalender Event
            </button>
            <button
              onClick={() => {
                navigateTo('my-events');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#F1EDFF] hover:text-[#7048E8]"
            >
              <Ticket className="w-4 h-4" /> Tiket & Event Saya
            </button>

            {currentRole === 'panitia' && (
              <>
                <button
                  onClick={() => {
                    navigateTo('panitia-dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EBF1FF] hover:text-[#4169E1]"
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard Panitia
                </button>
                <button
                  onClick={() => {
                    navigateTo('manage-event');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EBF1FF] hover:text-[#4169E1]"
                >
                  <CalendarPlus className="w-4 h-4" /> Buat / Kelola Event
                </button>
                <button
                  onClick={() => {
                    navigateTo('participants');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EBF1FF] hover:text-[#4169E1]"
                >
                  <QrCode className="w-4 h-4" /> Scanner Presensi
                </button>
                <button
                  onClick={() => {
                    navigateTo('reports');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EBF1FF] hover:text-[#4169E1]"
                >
                  <FileText className="w-4 h-4" /> Laporan LPJ
                </button>
              </>
            )}

            {currentRole === 'admin' && (
              <>
                <button
                  onClick={() => {
                    navigateTo('admin-dashboard');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EDE9FE] hover:text-[#4930A8]"
                >
                  <ShieldCheck className="w-4 h-4" /> Dashboard Admin Kampus
                </button>
                <button
                  onClick={() => {
                    navigateTo('reports');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EDE9FE] hover:text-[#4930A8]"
                >
                  <FileText className="w-4 h-4" /> Review Laporan LPJ
                </button>
              </>
            )}

            <button
              onClick={() => {
                navigateTo('documentation');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ImageIcon className="w-4 h-4" /> Dokumentasi Galeri
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
