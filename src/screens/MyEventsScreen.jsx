import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Ticket,
  Calendar,
  QrCode,
  Clock,
  CheckCircle2,
  Trash2,
  ArrowRight,
  Sparkles,
  FileBadge,
} from 'lucide-react';
import { QRCodeModal } from '../components/common/QRCodeModal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';

export const MyEventsScreen = () => {
  const { registrations, events, currentUser, cancelRegistration, navigateTo, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('active');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [regToCancel, setRegToCancel] = useState(null);

  const userRegistrations = registrations.filter(
    (r) => !currentUser || r.userId === currentUser.id || r.userEmail === currentUser.email
  );

  const activeRegistrations = userRegistrations.filter((r) => {
    const parentEvent = events.find((e) => e.id === r.eventId);
    return parentEvent ? parentEvent.status !== 'completed' : true;
  });

  const pastRegistrations = userRegistrations.filter((r) => {
    const parentEvent = events.find((e) => e.id === r.eventId);
    return parentEvent ? parentEvent.status === 'completed' : false;
  });

  const displayedList = activeTab === 'active' ? activeRegistrations : pastRegistrations;

  const handleOpenTicket = (reg) => {
    setSelectedTicket(reg);
    setTicketModalOpen(true);
  };

  const handlePromptCancel = (reg) => {
    setRegToCancel(reg);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = () => {
    if (regToCancel) {
      cancelRegistration(regToCancel.id);
      setRegToCancel(null);
    }
  };

  const handleDownloadCertificate = (reg) => {
    showToast(`Mengunduh E-Sertifikat resmi untuk ${reg.eventTitle}...`, 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#F1EDFF] text-[#7048E8]">
                <Ticket className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                E-Tiket & Riwayat Mahasiswa
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              My Events & Tiket Saya
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Kelola tiket digital kegiatan kampus Anda, akses kode QR presensi, dan klaim e-sertifikat kegiatan.
            </p>
          </div>

          <button
            onClick={() => navigateTo('explore')}
            className="px-4 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center gap-2 shrink-0 self-start sm:self-auto shadow-sm"
          >
            <Sparkles className="w-4 h-4" /> Cari Event Lainnya
          </button>
        </div>

        <div className="flex rounded-2xl bg-white p-1.5 border border-[#7048E8]/10 shadow-xs mb-6 max-w-md">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'active' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Mendatang / Aktif</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                activeTab === 'active' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {activeRegistrations.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'history' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Riwayat Selesai</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                activeTab === 'history' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {pastRegistrations.length}
            </span>
          </button>
        </div>

        {displayedList.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#7048E8]/10 shadow-sm max-w-md mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center mx-auto mb-4">
              <Ticket className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">
              {activeTab === 'active' ? 'Belum Ada Tiket Event Aktif' : 'Belum Ada Riwayat Kegiatan Selesai'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {activeTab === 'active'
                ? 'Anda belum mendaftar di event kampus mana pun saat ini. Mari jelajahi event menarik yang sedang buka!'
                : 'Event yang telah selesai Anda ikuti akan tercatat di sini beserta sertifikat resmi.'}
            </p>
            <button
              onClick={() => navigateTo('explore')}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition inline-flex items-center gap-2 shadow-sm"
            >
              <span>Jelajah Event Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayedList.map((reg) => {
              const eventRef = events.find((e) => e.id === reg.eventId);
              const isPast = eventRef?.status === 'completed';

              return (
                <div
                  key={reg.id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#7048E8]/10 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  style={{
                    boxShadow: '0px 4px 16px -2px rgba(73, 48, 168, 0.04)',
                  }}
                >
                  <div>
                    <div className="relative aspect-video sm:h-44 w-full bg-slate-900 overflow-hidden">
                      <img src={reg.eventPoster} alt={reg.eventTitle} className="w-full h-full object-cover opacity-85" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />

                      <div className="absolute top-3 left-3 flex gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#7048E8] text-white shadow-xs">
                          {reg.eventCategory}
                        </span>
                      </div>

                      <div className="absolute top-3 right-3">
                        {reg.checkedIn ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-white shadow-xs">
                            <CheckCircle2 className="w-3 h-3" /> Hadir Terverifikasi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow-xs">
                            <Clock className="w-3 h-3" /> Menunggu Hari-H
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <h3 className="font-bold text-base sm:text-lg font-display line-clamp-1 drop-shadow-sm">
                          {reg.eventTitle}
                        </h3>
                        <p className="text-[11px] text-slate-200 mt-0.5 line-clamp-1">{reg.eventLocation}</p>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-slate-200">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                            Kode Tiket E-Pass
                          </span>
                          <p className="font-mono font-extrabold text-sm text-[#7048E8] tracking-widest mt-0.5">
                            {reg.ticketCode}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                            Tanggal Kegiatan
                          </span>
                          <p className="text-xs font-semibold text-slate-700 mt-0.5 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#7048E8]" />
                            <span>{reg.eventDate}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-xs text-slate-600 space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Nama:</span>
                          <span className="font-medium text-slate-800">{reg.userName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">NIM Mahasiswa:</span>
                          <span className="font-medium text-slate-800">{reg.userNim || '-'}</span>
                        </div>
                        {reg.checkedInAt && (
                          <div className="flex justify-between text-emerald-700 font-semibold pt-1">
                            <span>Waktu Presensi:</span>
                            <span>{new Date(reg.checkedInAt).toLocaleTimeString('id-ID')} WIB</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center justify-between gap-3">
                    <button
                      onClick={() => handleOpenTicket(reg)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <QrCode className="w-4 h-4" /> Buka Tiket QR
                    </button>

                    {isPast && reg.checkedIn ? (
                      <button
                        onClick={() => handleDownloadCertificate(reg)}
                        className="py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold transition flex items-center gap-1.5"
                        title="Unduh E-Sertifikat"
                      >
                        <FileBadge className="w-4 h-4" /> Sertifikat
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePromptCancel(reg)}
                        className="p-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                        title="Batalkan Pendaftaran"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <QRCodeModal registration={selectedTicket} isOpen={ticketModalOpen} onClose={() => setTicketModalOpen(false)} />

      <ConfirmationModal
        isOpen={cancelModalOpen}
        title="Batalkan Pendaftaran Event?"
        message={`Apakah Anda yakin ingin membatalkan keikutsertaan pada "${regToCancel?.eventTitle}"? Kuota akan otomatis dikembalikan ke pendaftar lain.`}
        confirmLabel="Ya, Batalkan"
        cancelLabel="Kembali"
        confirmVariant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};
