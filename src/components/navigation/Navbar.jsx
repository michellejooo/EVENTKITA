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
  Sparkles,
  Menu,
  X,
  Bell,
  Building2,
} from 'lucide-react';

export const Navbar = () => {
  const {
    currentUser,
    activeScreen,
    navigateTo,
    logout,
    events,
    proposals,
    registrations,
  } = useApp();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const pendingCount = events.filter((e) => e.status === 'pending').length;
  const pendingProposalCount = proposals.filter((p) => p.status === 'submitted').length;
  const currentRole = currentUser?.role || 'mahasiswa';

  const sortedRegistrations = [...registrations].sort(
    (a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()
  );

  const notificationCount =
    currentRole === 'panitia'
      ? sortedRegistrations.length
      : currentRole === 'admin'
      ? pendingCount + pendingProposalCount
      : sortedRegistrations.length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#7048E8]/10 shadow-[0_2px_12px_rgba(73,48,168,0.03)]">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16 sm:h-20">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3 2xl:gap-5 min-w-0 flex-1 overflow-hidden">
            <button
              onClick={() => {
                if (currentRole === 'admin') navigateTo('admin-dashboard');
                else if (currentRole === 'panitia') navigateTo('panitia-dashboard');
                else navigateTo('explore');
              }}
              className="flex items-center gap-2.5 text-left group shrink-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#7048E8] via-[#5728cf] to-[#4169e1] flex items-center justify-center text-white shadow-md shadow-[#7048E8]/20 group-hover:scale-105 transition duration-200 shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 font-display whitespace-nowrap">
                    EVENT<span className="text-[#7048E8]">.KITA</span>
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase -mt-0.5 hidden 2xl:block whitespace-nowrap">
                  Discover. Join. Experience.
                </p>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1 ml-1 2xl:ml-2 min-w-0">
              {currentRole === 'mahasiswa' && (
                <>
                  <button
                    onClick={() => navigateTo('explore')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'explore' || activeScreen === 'detail'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-4 h-4 shrink-0" /> Jelajah Event
                  </button>
                  <button
                    onClick={() => navigateTo('calendar')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'calendar'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-4 h-4 shrink-0" /> Kalender
                  </button>
                  <button
                    onClick={() => navigateTo('my-events')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'my-events'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Ticket className="w-4 h-4 shrink-0" /> My Events
                  </button>
                  <button
                    onClick={() => navigateTo('documentation')}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'documentation'
                        ? 'bg-[#F1EDFF] text-[#7048E8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" /> Dokumentasi
                  </button>
                </>
              )}

              {currentRole === 'panitia' && (
                <>
                  <button
                    onClick={() => navigateTo('panitia-dashboard')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'panitia-dashboard'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" /> Dashboard
                  </button>
                  <button
                    onClick={() => navigateTo('manage-event')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'manage-event'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0" /> Kelola Event
                  </button>
                  <button
                    onClick={() => navigateTo('proposals')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'proposals'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0" /> Proposal &amp; Sarpras
                  </button>
                  <button
                    onClick={() => navigateTo('participants')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'participants'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-4 h-4 shrink-0" /> Presensi QR
                  </button>
                  <button
                    onClick={() => navigateTo('documentation')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'documentation'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" /> Dokumentasi
                  </button>
                  <button
                    onClick={() => navigateTo('reports')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'reports'
                        ? 'bg-[#EBF1FF] text-[#4169E1]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" /> Laporan LPJ
                  </button>
                </>
              )}

              {currentRole === 'admin' && (
                <>
                  <button
                    onClick={() => navigateTo('admin-dashboard')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'admin-dashboard'
                        ? 'bg-[#EDE9FE] text-[#4930A8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" /> Ringkasan
                  </button>
                  <button
                    onClick={() => navigateTo('admin-dashboard')}
                    className="flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" /> Verifikasi Event
                    {pendingCount > 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                        {pendingCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => navigateTo('proposals')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'proposals'
                        ? 'bg-[#EDE9FE] text-[#4930A8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 shrink-0" /> Proposal &amp; Gedung
                    {pendingProposalCount > 0 && (
                      <span className="bg-[#7048E8] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {pendingProposalCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => navigateTo('reports')}
                    className={`flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold transition whitespace-nowrap shrink-0 ${
                      activeScreen === 'reports'
                        ? 'bg-[#EDE9FE] text-[#4930A8]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" /> Review LPJ
                  </button>
                  <button
                    onClick={() => navigateTo('explore')}
                    className="flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 rounded-xl text-[12.5px] 2xl:text-[13px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition whitespace-nowrap shrink-0"
                  >
                    <Compass className="w-4 h-4 shrink-0" /> Publik
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 pl-1">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-xl text-slate-600 hover:text-[#7048E8] hover:bg-slate-50 transition relative"
                aria-label="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {notificationCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#7048E8] text-white text-[9px] font-bold flex items-center justify-center">
                    {notificationCount > 99 ? '99+' : notificationCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-xs sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900 font-display">
                      {currentRole === 'panitia'
                        ? 'Pendaftaran Mahasiswa'
                        : currentRole === 'admin'
                        ? 'Antrian Persetujuan'
                        : 'Pemberitahuan'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNotificationsOpen(false);
                        if (currentRole === 'panitia') navigateTo('participants');
                        else if (currentRole === 'admin') navigateTo('admin-dashboard');
                        else if (currentUser) navigateTo('my-events');
                      }}
                      className="text-[10px] text-[#7048E8] font-semibold hover:underline"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  <div className="space-y-2 text-xs max-h-72 overflow-y-auto">
                    {currentRole === 'panitia' ? (
                      sortedRegistrations.length === 0 ? (
                        <p className="text-slate-500 text-center py-4">Belum ada mahasiswa yang mendaftar.</p>
                      ) : (
                        sortedRegistrations.slice(0, 5).map((reg) => (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() => {
                              navigateTo('participants', reg.eventId);
                              setIsNotificationsOpen(false);
                            }}
                            className="w-full text-left p-2.5 rounded-xl bg-[#F8F9FF] hover:bg-[#EBF1FF] border border-[#7048E8]/10 transition"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900 truncate">{reg.userName}</span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                  reg.checkedIn
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700'
                                }`}
                              >
                                {reg.checkedIn ? 'Hadir' : 'Terdaftar'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
                              Event: <strong>{reg.eventTitle}</strong>
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              Tiket {reg.ticketCode} • {reg.userNim || reg.userEmail}
                            </span>
                          </button>
                        ))
                      )
                    ) : currentRole === 'admin' ? (
                      pendingCount + pendingProposalCount === 0 ? (
                        <p className="text-slate-500 text-center py-4">Semua pengajuan sudah ditinjau.</p>
                      ) : (
                        <>
                          {events
                            .filter((e) => e.status === 'pending')
                            .slice(0, 3)
                            .map((ev) => (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => {
                                  navigateTo('admin-dashboard');
                                  setIsNotificationsOpen(false);
                                }}
                                className="w-full text-left p-2.5 rounded-xl bg-amber-50/70 hover:bg-amber-50 border border-amber-200/70 transition"
                              >
                                <p className="font-semibold text-slate-900">Event Menunggu: {ev.title}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">{ev.organizerName}</p>
                              </button>
                            ))}
                          {proposals
                            .filter((p) => p.status === 'submitted')
                            .slice(0, 3)
                            .map((prop) => (
                              <button
                                key={prop.id}
                                type="button"
                                onClick={() => {
                                  navigateTo('proposals');
                                  setIsNotificationsOpen(false);
                                }}
                                className="w-full text-left p-2.5 rounded-xl bg-[#F8F9FF] hover:bg-[#F1EDFF] border border-[#7048E8]/10 transition"
                              >
                                <p className="font-semibold text-slate-900">Proposal: {prop.eventTitle}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">Gedung: {prop.venueName}</p>
                              </button>
                            ))}
                        </>
                      )
                    ) : sortedRegistrations.length > 0 ? (
                      sortedRegistrations.slice(0, 4).map((reg) => (
                        <button
                          key={reg.id}
                          type="button"
                          onClick={() => {
                            navigateTo('my-events');
                            setIsNotificationsOpen(false);
                          }}
                          className="w-full text-left p-2.5 rounded-xl bg-[#F8F9FF] hover:bg-[#F1EDFF] border border-[#7048E8]/10 transition"
                        >
                          <p className="font-semibold text-slate-900 line-clamp-1">Tiket Aktif: {reg.eventTitle}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Kode {reg.ticketCode} • {reg.checkedIn ? 'Sudah Check-in' : 'Siap Scan di Lokasi'}
                          </p>
                        </button>
                      ))
                    ) : (
                      <div className="p-2.5 rounded-xl bg-[#F8F9FF] border border-[#7048E8]/10">
                        <p className="font-semibold text-slate-900">Jelajahi Event Kampus Aktif</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {events.length} event kampus tersedia untuk didaftar.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar / Login Button */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1 sm:pl-1.5 rounded-full hover:bg-slate-100 transition border border-slate-200"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#7048E8]/20 shrink-0"
                  />
                  <span className="text-xs font-semibold text-slate-800 max-w-[120px] xl:max-w-[160px] truncate hidden md:block">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pr-1 hidden md:block shrink-0" />
                </button>

                {isProfileOpen && (
                  <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] max-w-[270px] sm:w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center gap-3 pb-3 mb-2 border-b border-slate-100">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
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
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition shadow-sm whitespace-nowrap"
              >
                Masuk / Daftar
              </button>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition shrink-0"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-200">
          {currentUser && (
            <div className="py-2 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Peran Aktif:</span>
              <RoleBadge role={currentRole} size="md" />
            </div>
          )}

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
                    navigateTo('proposals');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EBF1FF] hover:text-[#4169E1]"
                >
                  <Building2 className="w-4 h-4" /> Proposal, Gedung &amp; Logistik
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
                    navigateTo('proposals');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-[#EDE9FE] hover:text-[#4930A8]"
                >
                  <Building2 className="w-4 h-4" /> Proposal, Gedung &amp; Logistik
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
