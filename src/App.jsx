/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/navigation/Navbar';
import { BottomNav } from './components/navigation/BottomNav';
import { Toast } from './components/common/Toast';
import { AuthScreen } from './screens/AuthScreen';
import { ExploreEventsScreen } from './screens/ExploreEventsScreen';
import { EventDetailScreen } from './screens/EventDetailScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { MyEventsScreen } from './screens/MyEventsScreen';
import { PanitiaDashboardScreen } from './screens/PanitiaDashboardScreen';
import { ManageEventScreen } from './screens/ManageEventScreen';
import { ParticipantsScreen } from './screens/ParticipantsScreen';
import { DocumentationScreen } from './screens/DocumentationScreen';
import { ActivityReportsScreen } from './screens/ActivityReportsScreen';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { ProposalSarprasScreen } from './screens/ProposalSarprasScreen';
import { ShieldAlert, RotateCcw } from 'lucide-react';

const MainRouter = () => {
  const {
    activeScreen,
    currentUser,
    isLoading,
    switchRole,
    resetAllData,
  } = useApp();

  const role = currentUser?.role || 'guest';

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FF]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#7048E8]/20 border-t-[#7048E8] rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Memuat data dari server EVENT.KITA...</p>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'login':
        return <AuthScreen />;

      case 'explore':
        return <ExploreEventsScreen />;

      case 'detail':
        return <EventDetailScreen />;

      case 'calendar':
        return <CalendarScreen />;

      case 'my-events':
        if (!currentUser) {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-[#7048E8]/20 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Masuk untuk Melihat Tiket</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Silakan masuk ke akun Mahasiswa Anda untuk melihat riwayat pendaftaran dan E-Tiket QR.
                </p>
                <button
                  onClick={() => switchRole('mahasiswa')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk Akun Mahasiswa &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <MyEventsScreen />;

      case 'panitia-dashboard':
        if (role !== 'panitia' && role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Khusus Panitia</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Halaman Dashboard Panitia hanya dapat diakses oleh akun panitia/organizer kegiatan.
                </p>
                <button
                  onClick={() => switchRole('panitia')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4169E1] hover:bg-[#0f45be] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Panitia &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <PanitiaDashboardScreen />;

      case 'manage-event':
        if (role !== 'panitia' && role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Pembuatan Event</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Pengajuan kegiatan baru memerlukan izin peran Panitia atau Admin Kampus.
                </p>
                <button
                  onClick={() => switchRole('panitia')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4169E1] hover:bg-[#0f45be] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Panitia &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <ManageEventScreen />;

      case 'participants':
        if (role !== 'panitia' && role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Khusus Panitia</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Presensi dan daftar peserta hanya dapat diakses oleh Panitia penyelenggara atau Admin.
                </p>
                <button
                  onClick={() => switchRole('panitia')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4169E1] hover:bg-[#0f45be] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Panitia &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <ParticipantsScreen />;

      case 'documentation':
        return <DocumentationScreen />;

      case 'reports':
        if (role !== 'panitia' && role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Laporan LPJ</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Laporan pertanggungjawaban kegiatan hanya dapat diakses oleh Panitia atau Admin Kampus.
                </p>
                <button
                  onClick={() => switchRole('panitia')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4169E1] hover:bg-[#0f45be] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Panitia &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <ActivityReportsScreen />;

      case 'proposals':
        if (role !== 'panitia' && role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Proposal &amp; Sarpras</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Pengajuan proposal event, booking gedung, dan permintaan logistik hanya dapat diakses oleh Panitia atau Admin Kampus.
                </p>
                <button
                  onClick={() => switchRole('panitia')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4169E1] hover:bg-[#0f45be] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Panitia &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <ProposalSarprasScreen />;

      case 'admin-dashboard':
        if (role !== 'admin') {
          return (
            <div className="min-h-[70vh] flex items-center justify-center p-6 bg-[#F8F9FF]">
              <div className="bg-white rounded-3xl p-8 border border-[#4930A8]/20 shadow-xl max-w-md text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#4930A8] flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">Akses Khusus Admin Kampus</h3>
                <p className="text-xs text-slate-500 mt-2 mb-6">
                  Panel verifikasi dan tata kelola akun dikhususkan bagi Biro Kemahasiswaan.
                </p>
                <button
                  onClick={() => switchRole('admin')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#4930A8] hover:bg-[#382487] text-white text-xs font-bold transition shadow-sm"
                >
                  Masuk sebagai Akun Admin &rarr;
                </button>
              </div>
            </div>
          );
        }
        return <AdminDashboardScreen />;

      default:
        return <ExploreEventsScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FF] overflow-x-clip">
      <Navbar />

      <div className="flex-1">{renderScreen()}</div>

      <BottomNav />

      <Toast />

      <footer className="bg-white border-t border-slate-200/80 py-8 px-4 sm:px-6 lg:px-8 mt-auto hidden sm:block">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#7048E8] text-white flex items-center justify-center font-bold text-[11px]">
              EK
            </div>
            <span className="font-bold text-slate-900">EVENT.KITA</span>
            <span>—</span>
            <span className="italic">Discover. Join. Experience.</span>
          </div>

          {role === 'admin' && (
            <div className="flex items-center gap-6">
              <button
                onClick={resetAllData}
                className="flex items-center gap-1 text-[#7048E8] hover:underline font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Data Demo
              </button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
